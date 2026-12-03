import { nonNullish } from '@dfinity/utils';

/**
 * Race a promise against a hard timeout. Resolves/rejects with the
 * operation if it settles first; otherwise rejects with a labelled
 * `Error` after `timeoutMs`.
 *
 * Use this to bound any IC call (read or update) whose UI shows a
 * spinner: a call that never resolves *and* never rejects leaves the
 * spinner stuck and the caller's `finally` cleanup unreachable. The
 * `label` flows into the error message so the failure is attributable in
 * logs.
 *
 * Note: this does not cancel the underlying `operation` (promises aren't
 * cancellable): it only stops the caller waiting on it. The timeout
 * timer is always cleared once the race settles, so a winning operation
 * doesn't leave a dangling `setTimeout` keeping the event loop alive
 * (matters in SSR / tests).
 */
export const withTimeout = <T>({
	operation,
	timeoutMs,
	label
}: {
	operation: Promise<T>;
	timeoutMs: number;
	label: string;
}): Promise<T> => {
	let timer: ReturnType<typeof setTimeout>;

	const timeout = new Promise<T>((_, reject) => {
		timer = setTimeout(
			() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)),
			timeoutMs
		);
	});

	return Promise.race<T>([operation, timeout]).finally(() => clearTimeout(timer));
};

/**
 * Resolve after `durationMs`. A tiny promisified `setTimeout` for the
 * "hold a beat before dismissing" pattern: e.g. letting a success
 * confirmation stay on screen for a moment before a sheet auto-closes.
 */
export const sleep = (durationMs: number): Promise<void> =>
	new Promise((resolve) => setTimeout(resolve, durationMs));

/**
 * Run `onLoad` on a self-rescheduling timer: `fastIntervalMs` between runs
 * until `onShouldUseSlowInterval` answers true, `slowIntervalMs` after that.
 * Runs never overlap. A failed run goes to `onError` (logged when none is
 * given) and the next one is scheduled anyway: one transient error must not
 * stop a loader for the rest of the session. A failed interval probe falls
 * back to the slow interval, so a probe that keeps failing cannot speed the
 * loop up. Returns the stop function, which cancels any scheduled run.
 */
export const startPolling = ({
	onLoad,
	onError = (err: unknown) =>
		console.error('Polled load failed; retrying on the next interval', err),
	onShouldUseSlowInterval,
	fastIntervalMs,
	slowIntervalMs,
	runImmediately
}: {
	onLoad: () => Promise<void>;
	onError?: (err: unknown) => void;
	onShouldUseSlowInterval: () => Promise<boolean>;
	fastIntervalMs: number;
	slowIntervalMs: number;
	runImmediately: boolean;
}): (() => void) => {
	let timeout: ReturnType<typeof setTimeout> | undefined;
	let stopped = false;
	let running = false;

	const clearScheduled = () => {
		clearTimeout(timeout);
		timeout = undefined;
	};

	const scheduleNext = async () => {
		if (stopped) {
			return;
		}

		const useSlow = await onShouldUseSlowInterval().catch(() => true);
		const delayMs = useSlow ? slowIntervalMs : fastIntervalMs;

		if (stopped) {
			return;
		}

		timeout = setTimeout(() => void tick(), delayMs);
	};

	const tick = async () => {
		if (stopped || running) {
			return;
		}

		running = true;
		clearScheduled();

		try {
			await onLoad();
		} catch (err: unknown) {
			onError(err);
		} finally {
			running = false;
		}

		await scheduleNext();
	};

	void (runImmediately ? tick() : scheduleNext());

	return () => {
		stopped = true;
		clearScheduled();
	};
};

interface LoadEpoch {
	/** Marks a load as started; the returned check stays true until the next `invalidate`. */
	start: () => () => boolean;
	/** Drops every load started before this call. */
	invalidate: () => void;
}

/**
 * Epoch guard for a user-scoped cache: a refresh captures the epoch when it
 * starts and commits only while the check it got is still true; the cache's
 * clear bumps the epoch. A fetch in flight across a sign-out / sign-in then
 * cannot repopulate the cache (or flip its `loaded` flag) for the next account.
 */
export const createLoadEpoch = (): LoadEpoch => {
	let epoch = 0;

	return {
		start: () => {
			const startedAt = epoch;

			return () => epoch === startedAt;
		},
		invalidate: () => {
			epoch += 1;
		}
	};
};

interface ReusedReadRequest<T> {
	/** Names what is read: requests with the same key share one read. */
	key: string;
	load: () => Promise<T>;
}

interface ReusedRead<T> {
	/** A read of `key` already on its way, else one younger than the reuse window, answers; otherwise `load` runs. */
	read: (request: ReusedReadRequest<T>) => Promise<T>;
	/** Always runs `load`; what it brings answers the next `read`s of `key`. */
	readFresh: (request: ReusedReadRequest<T>) => Promise<T>;
}

/**
 * Shares a read among the callers that ask for the same thing within
 * `reuseMs`, so remounts and parallel surfaces cost one request. A failed
 * read is never held: the next caller reads again. When a fresh read
 * overtakes an older one still on its way, only the newest is held.
 */
export const createReusedRead = <T>({ reuseMs }: { reuseMs: number }): ReusedRead<T> => {
	const held = new Map<string, { atMs: number; value: T }>();
	const pending = new Map<string, Promise<T>>();

	const readFresh = ({ key, load }: ReusedReadRequest<T>): Promise<T> => {
		const read: Promise<T> = load()
			.then((value) => {
				if (pending.get(key) === read) {
					held.set(key, { atMs: Date.now(), value });
				}

				return value;
			})
			.finally(() => {
				if (pending.get(key) === read) {
					pending.delete(key);
				}
			});

		pending.set(key, read);

		return read;
	};

	const read = async (request: ReusedReadRequest<T>): Promise<T> => {
		// A read on its way is newer than anything held: a fresh read started
		// after the held one must answer everyone who asks meanwhile.
		const inFlight = pending.get(request.key);

		if (nonNullish(inFlight)) {
			return await inFlight;
		}

		const recent = held.get(request.key);

		if (nonNullish(recent) && Date.now() - recent.atMs < reuseMs) {
			return recent.value;
		}

		return await readFresh(request);
	};

	return { read, readFresh };
};

/**
 * Run every task and wait for all of them, whatever each one does: a task
 * that rejects, or throws before it returns its promise, is settled like the
 * rest and never cuts the others short. For fail-open reads whose caller
 * must always learn that the read is over.
 */
export const settleAll = async (tasks: readonly (() => Promise<unknown>)[]): Promise<void> => {
	await Promise.allSettled(tasks.map(async (task) => await task()));
};

/**
 * Run `run` once the main thread is idle, or after `timeout_ms` at the
 * latest. Falls back to a plain timer where `requestIdleCallback` is missing
 * (Safari). Returns a cancel function.
 */
export const onIdle = ({
	run,
	timeout_ms
}: {
	run: () => void;
	timeout_ms: number;
}): (() => void) => {
	if (typeof requestIdleCallback === 'function') {
		const handle = requestIdleCallback(run, { timeout: timeout_ms });

		return () => cancelIdleCallback(handle);
	}

	const timer = setTimeout(run, Math.min(timeout_ms, 200));

	return () => clearTimeout(timer);
};

// Pointers down anywhere on the page right now, for `onIdleOutsideGesture`.
const heldPointers = new Set<number>();
const waitingForRelease = new Set<() => void>();
let listening = false;

const listenForGestures = (): void => {
	if (listening || typeof window === 'undefined') {
		return;
	}

	listening = true;

	const release = ({ pointerId }: PointerEvent): void => {
		heldPointers.delete(pointerId);

		if (heldPointers.size > 0) {
			return;
		}

		const retries = [...waitingForRelease];
		waitingForRelease.clear();
		retries.forEach((retry) => retry());
	};

	const options = { capture: true, passive: true };
	window.addEventListener('pointerdown', ({ pointerId }) => heldPointers.add(pointerId), options);
	window.addEventListener('pointerup', release, options);
	window.addEventListener('pointercancel', release, options);
};

/**
 * Like `onIdle`, but never while a pointer is down: work that comes due
 * mid-gesture (a swipe, a drag) waits for every pointer to lift and for the
 * next idle moment. For background preparation that must stay off gestures.
 * Returns a cancel function.
 */
export const onIdleOutsideGesture = ({
	run,
	timeout_ms
}: {
	run: () => void;
	timeout_ms: number;
}): (() => void) => {
	listenForGestures();

	let cancelIdle: (() => void) | undefined;

	const attempt = (): void => {
		cancelIdle = onIdle({
			run: () => {
				if (heldPointers.size > 0) {
					waitingForRelease.add(attempt);

					return;
				}

				run();
			},
			timeout_ms
		});
	};

	attempt();

	return () => {
		cancelIdle?.();
		waitingForRelease.delete(attempt);
	};
};
