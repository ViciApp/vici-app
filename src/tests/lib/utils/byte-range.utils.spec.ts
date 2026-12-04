import {
	byteRangeResponseInit,
	byteRangeSlice,
	createSharedDownload,
	parseByteRange
} from '#lib/utils/byte-range.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const SIZE = 1000;

describe('parseByteRange', () => {
	it('reads an open range to the end of the body', () => {
		assert.deepEqual(parseByteRange({ header: 'bytes=0-', size: SIZE }), {
			kind: 'range',
			start: 0,
			end: 999
		});
	});

	it('reads a closed range, as WebKit probes the first two bytes', () => {
		assert.deepEqual(parseByteRange({ header: 'bytes=0-1', size: SIZE }), {
			kind: 'range',
			start: 0,
			end: 1
		});
	});

	it('clamps a range that runs past the end', () => {
		assert.deepEqual(parseByteRange({ header: 'bytes=900-5000', size: SIZE }), {
			kind: 'range',
			start: 900,
			end: 999
		});
	});

	it('reads a suffix range as the last bytes', () => {
		assert.deepEqual(parseByteRange({ header: 'bytes=-100', size: SIZE }), {
			kind: 'range',
			start: 900,
			end: 999
		});
		assert.deepEqual(parseByteRange({ header: 'bytes=-5000', size: SIZE }), {
			kind: 'range',
			start: 0,
			end: 999
		});
	});

	it('refuses a range that starts past the end', () => {
		assert.deepEqual(parseByteRange({ header: 'bytes=1000-', size: SIZE }), {
			kind: 'unsatisfiable'
		});
		assert.deepEqual(parseByteRange({ header: 'bytes=-0', size: SIZE }), {
			kind: 'unsatisfiable'
		});
	});

	it('answers anything else with the whole body', () => {
		for (const header of [null, '', 'bytes=-', 'bytes=0-1,5-9', 'items=0-1', 'bytes=9-2']) {
			assert.deepEqual(parseByteRange({ header, size: SIZE }), { kind: 'whole' }, `${header}`);
		}
	});
});

describe('byteRangeSlice', () => {
	it('sends the whole body, the asked range, or nothing', () => {
		assert.deepEqual(byteRangeSlice({ request: { kind: 'whole' }, size: SIZE }), {
			start: 0,
			end: 999
		});
		assert.deepEqual(byteRangeSlice({ request: { kind: 'range', start: 3, end: 7 }, size: SIZE }), {
			start: 3,
			end: 7
		});
		assert.equal(byteRangeSlice({ request: { kind: 'unsatisfiable' }, size: SIZE }), undefined);
	});
});

describe('byteRangeResponseInit', () => {
	const contentType = 'video/mp4';

	it('answers a range with 206 and where the slice sits in the body', () => {
		const init = byteRangeResponseInit({
			request: { kind: 'range', start: 229, end: 999 },
			size: SIZE,
			contentType
		});
		const headers = new Headers(init.headers);

		assert.equal(init.status, 206);
		assert.equal(headers.get('content-range'), 'bytes 229-999/1000');
		assert.equal(headers.get('content-length'), '771');
		assert.equal(headers.get('accept-ranges'), 'bytes');
		assert.equal(headers.get('content-type'), contentType);
	});

	it('answers the whole body with 200', () => {
		const init = byteRangeResponseInit({ request: { kind: 'whole' }, size: SIZE, contentType });
		const headers = new Headers(init.headers);

		assert.equal(init.status, 200);
		assert.equal(headers.get('content-length'), '1000');
		assert.equal(headers.get('content-range'), null);
	});

	it('answers an unsatisfiable range with 416 and the body size', () => {
		const init = byteRangeResponseInit({
			request: { kind: 'unsatisfiable' },
			size: SIZE,
			contentType
		});

		assert.equal(init.status, 416);
		assert.equal(new Headers(init.headers).get('content-range'), 'bytes */1000');
	});
});

const BODY = Uint8Array.of(0, 1, 2, 3, 4, 5, 6, 7, 8, 9);

/** A body that yields `BODY` in chunks of 3, each only when `release` is called. */
const gatedBody = () => {
	let release = () => {};

	let offset = 0;
	let reads = 0;

	const body = new ReadableStream<Uint8Array>({
		pull: async (controller) => {
			await new Promise<void>((resolve) => (release = resolve));

			if (offset >= BODY.length) {
				controller.close();

				return;
			}

			controller.enqueue(BODY.slice(offset, offset + 3));
			offset += 3;
			reads += 1;
		}
	});

	return { body, release: () => release(), reads: () => reads };
};

const streamOf = (bytes: Uint8Array): ReadableStream<Uint8Array> =>
	new ReadableStream<Uint8Array>({
		start: (controller) => {
			controller.enqueue(bytes);
			controller.close();
		}
	});

const bytesOf = async (stream: ReadableStream<Uint8Array>): Promise<number[]> => [
	...new Uint8Array(await new Response(stream).arrayBuffer())
];

describe('createSharedDownload', () => {
	it('serves overlapping ranges from one download as it arrives', async () => {
		const { body, release, reads } = gatedBody();

		const download = createSharedDownload({
			body,
			size: BODY.length,
			contentType: 'video/mp4'
		});

		const probe = bytesOf(download.read({ start: 0, end: 1 }));
		const rest = bytesOf(download.read({ start: 0, end: 9 }));
		const seek = bytesOf(download.read({ start: 4, end: 9 }));

		const pump = setInterval(release, 1);

		try {
			assert.deepEqual(await probe, [0, 1]);
			assert.deepEqual(await rest, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
			assert.deepEqual(await seek, [4, 5, 6, 7, 8, 9]);

			const blob = await download.complete;

			assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())], [...BODY]);
			assert.equal(blob.type, 'video/mp4');
			assert.equal(reads(), 4);
		} finally {
			clearInterval(pump);
		}
	});

	it('serves a range asked after the download is complete', async () => {
		const download = createSharedDownload({
			body: streamOf(BODY),
			size: BODY.length,
			contentType: 'video/mp4'
		});

		await download.complete;

		assert.deepEqual(await bytesOf(download.read({ start: 8, end: 9 })), [8, 9]);
	});

	it('fails readers and the whole body when the download ends short', async () => {
		const download = createSharedDownload({
			body: streamOf(BODY.slice(0, 4)),
			size: BODY.length,
			contentType: 'video/mp4'
		});

		await assert.rejects(bytesOf(download.read({ start: 0, end: 9 })));
		await assert.rejects(download.complete);
		assert.deepEqual(await bytesOf(download.read({ start: 1, end: 2 })), [1, 2]);
	});
});
