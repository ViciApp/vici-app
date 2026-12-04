// A media element reads its file in byte ranges, and a browser's HTTP cache
// may not keep a partial (206) response: WebKit's does not, so Safari
// downloads every clip again on every visit. The service worker keeps the
// whole file instead and answers each range from it; these helpers are the
// pure part of that.

/** Inclusive on both ends, as in a `Range` header. */
export interface ByteRange {
	start: number;
	end: number;
}

export type ByteRangeRequest =
	{ kind: 'whole' } | ({ kind: 'range' } & ByteRange) | { kind: 'unsatisfiable' };

const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;

/**
 * Reads a `Range` header against a body of `size` bytes. Anything this does
 * not answer with one slice (no header, several ranges, another unit, a
 * malformed value) asks for the whole body, which RFC 9110 lets a server send
 * in place of a range.
 */
export const parseByteRange = ({
	header,
	size
}: {
	header: string | null;
	size: number;
}): ByteRangeRequest => {
	const match = SINGLE_RANGE.exec(header?.trim() ?? '');

	if (!match) {
		return { kind: 'whole' };
	}

	const [, first, last] = match;

	if (first === '' && last === '') {
		return { kind: 'whole' };
	}

	// `bytes=-n`: the last n bytes.
	if (first === '') {
		const suffix = Number(last);

		return suffix === 0
			? { kind: 'unsatisfiable' }
			: { kind: 'range', start: Math.max(0, size - suffix), end: size - 1 };
	}

	const start = Number(first);
	const end = last === '' ? size - 1 : Math.min(Number(last), size - 1);

	if (start >= size) {
		return { kind: 'unsatisfiable' };
	}

	if (end < start) {
		return { kind: 'whole' };
	}

	return { kind: 'range', start, end };
};

/** The bytes to send for `request`; none for an unsatisfiable range. */
export const byteRangeSlice = ({
	request,
	size
}: {
	request: ByteRangeRequest;
	size: number;
}): ByteRange | undefined => {
	if (request.kind === 'unsatisfiable') {
		return;
	}

	return request.kind === 'whole'
		? { start: 0, end: size - 1 }
		: { start: request.start, end: request.end };
};

/** Status and headers of the answer to `request` from a body of `size` bytes. */
export const byteRangeResponseInit = ({
	request,
	size,
	contentType
}: {
	request: ByteRangeRequest;
	size: number;
	contentType: string;
}): ResponseInit => {
	const common = { 'Accept-Ranges': 'bytes', 'Content-Type': contentType };

	if (request.kind === 'unsatisfiable') {
		return { status: 416, headers: { ...common, 'Content-Range': `bytes */${size}` } };
	}

	if (request.kind === 'whole') {
		return { status: 200, headers: { ...common, 'Content-Length': `${size}` } };
	}

	const { start, end } = request;

	return {
		status: 206,
		headers: {
			...common,
			'Content-Length': `${end - start + 1}`,
			'Content-Range': `bytes ${start}-${end}/${size}`
		}
	};
};

export interface SharedDownload {
	/** The bytes of `range`, as they arrive. */
	read: (range: ByteRange) => ReadableStream<Uint8Array>;
	/** The whole body once all `size` bytes have arrived; rejects otherwise. */
	complete: Promise<Blob>;
}

/**
 * One download of a body of `size` bytes that any number of readers share,
 * each from its own offset. WebKit asks for a clip in several overlapping
 * ranges (two bytes first, then the rest, then again from a seek point) while
 * the first is still arriving; serving them all from one download keeps a
 * first visit at one copy of the file.
 */
export const createSharedDownload = ({
	body,
	size,
	contentType
}: {
	body: ReadableStream<Uint8Array>;
	size: number;
	contentType: string;
}): SharedDownload => {
	const chunks: Uint8Array[] = [];
	let received = 0;
	let finished = false;
	let failure: unknown;
	let wake: Array<() => void> = [];

	const cutShort = (): unknown =>
		failure ?? new Error(`Download ended at ${received} of ${size} bytes`);

	const notify = () => {
		const waiting = wake;
		wake = [];
		waiting.forEach((resolve) => resolve());
	};

	const pump = async (): Promise<Blob> => {
		const reader = body.getReader();

		try {
			for (;;) {
				const { done, value } = await reader.read();

				if (done) {
					break;
				}

				chunks.push(value);
				received += value.byteLength;
				notify();
			}
		} catch (err: unknown) {
			failure = err;
		} finally {
			finished = true;
			notify();
		}

		if (received !== size) {
			throw cutShort();
		}

		return new Blob(chunks as BlobPart[], { type: contentType });
	};

	const complete = pump();
	// Readers see a failure through their own stream; this only keeps it from
	// surfacing as an unhandled rejection when nobody awaits `complete`.
	complete.catch(() => {});

	// Copies, so a reader never holds a view onto a chunk another reader is
	// still slicing.
	const sliceFrom = ({ offset, end }: { offset: number; end: number }): Uint8Array => {
		let chunkStart = 0;

		for (const chunk of chunks) {
			const chunkEnd = chunkStart + chunk.byteLength;

			if (offset < chunkEnd) {
				return chunk.slice(offset - chunkStart, Math.min(chunkEnd, end + 1) - chunkStart);
			}

			chunkStart = chunkEnd;
		}

		return new Uint8Array();
	};

	const read = ({ start, end }: ByteRange): ReadableStream<Uint8Array> => {
		let offset = start;

		return new ReadableStream<Uint8Array>({
			pull: async (controller) => {
				for (;;) {
					if (offset > end) {
						controller.close();

						return;
					}

					if (offset < received) {
						const slice = sliceFrom({ offset, end });
						offset += slice.byteLength;
						controller.enqueue(slice);

						return;
					}

					if (finished) {
						controller.error(cutShort());

						return;
					}

					await new Promise<void>((resolve) => wake.push(resolve));
				}
			}
		});
	};

	return { read, complete };
};
