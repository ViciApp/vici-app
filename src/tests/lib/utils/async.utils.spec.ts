import {
	createLoadEpoch,
	createReusedRead,
	onIdle,
	onIdleOutsideGesture,
	settleAll,
	startPolling
} from '#lib/utils/async.utils.ts';
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

const FAST_INTERVAL_MS = 1_000;
const SLOW_INTERVAL_MS = 30_000;

/** Lets the poller's awaited callbacks settle between timer ticks. */
const flush = async (): Promise<void> => {
	for (let i = 0; i < 10; i++) {
		await Promise.resolve();
	}
};

describe('async.utils', () => {
	describe('startPolling', () => {
		let stop: (() => void) | undefined;

		beforeEach(() => {
			mock.timers.enable({ apis: ['setTimeout'] });
		});

		afterEach(() => {
			stop?.();
			stop = undefined;
			mock.timers.reset();
			mock.restoreAll();
		});

		const start = ({
			onLoad,
			slow = false,
			runImmediately = true
		}: {
			onLoad: () => Promise<void>;
			slow?: boolean;
			runImmediately?: boolean;
		}): void => {
			stop = startPolling({
				onLoad,
				onShouldUseSlowInterval: () => Promise.resolve(slow),
				fastIntervalMs: FAST_INTERVAL_MS,
				slowIntervalMs: SLOW_INTERVAL_MS,
				runImmediately
			});
		};

		it('loads immediately, then again after the fast interval', async () => {
			const onLoad = mock.fn(() => Promise.resolve());

			start({ onLoad });
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);

			mock.timers.tick(FAST_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 2);
		});

		it('waits the slow interval once the caller asks for it', async () => {
			const onLoad = mock.fn(() => Promise.resolve());

			start({ onLoad, slow: true });
			await flush();

			mock.timers.tick(SLOW_INTERVAL_MS - 1);
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);

			mock.timers.tick(1);
			await flush();

			assert.equal(onLoad.mock.callCount(), 2);
		});

		it('waits for the first interval when not run immediately', async () => {
			const onLoad = mock.fn(() => Promise.resolve());

			start({ onLoad, runImmediately: false });
			await flush();

			assert.equal(onLoad.mock.callCount(), 0);

			mock.timers.tick(FAST_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);
		});

		it('keeps polling after a load fails, and logs the failure', async () => {
			const error = new Error('load failed');
			const onLoad = mock.fn(() => Promise.reject(error));
			const consoleError = mock.method(console, 'error', () => undefined);

			start({ onLoad });
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);
			assert.equal(consoleError.mock.callCount(), 1);
			assert.equal(consoleError.mock.calls[0].arguments.at(-1), error);

			mock.timers.tick(FAST_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 2);
		});

		it('passes a failed run to onError and keeps polling', async () => {
			const failure = new Error('boom');
			const onLoad = mock.fn(() => Promise.reject(failure));
			const onError = mock.fn((_err: unknown) => undefined);

			stop = startPolling({
				onLoad,
				onError,
				onShouldUseSlowInterval: () => Promise.resolve(false),
				fastIntervalMs: FAST_INTERVAL_MS,
				slowIntervalMs: SLOW_INTERVAL_MS,
				runImmediately: true
			});
			await flush();

			assert.equal(onError.mock.callCount(), 1);
			assert.equal(onError.mock.calls[0].arguments[0], failure);

			mock.timers.tick(FAST_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 2);
		});

		it('falls back to the slow interval when the interval probe fails', async () => {
			const onLoad = mock.fn(() => Promise.resolve());

			stop = startPolling({
				onLoad,
				onShouldUseSlowInterval: () => Promise.reject(new Error('probe failed')),
				fastIntervalMs: FAST_INTERVAL_MS,
				slowIntervalMs: SLOW_INTERVAL_MS,
				runImmediately: true
			});
			await flush();

			mock.timers.tick(FAST_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);

			mock.timers.tick(SLOW_INTERVAL_MS - FAST_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 2);
		});

		it('schedules nothing when stopped while the interval probe is pending', async () => {
			const onLoad = mock.fn(() => Promise.resolve());
			let answerProbe: ((slow: boolean) => void) | undefined;

			stop = startPolling({
				onLoad,
				onShouldUseSlowInterval: () =>
					new Promise<boolean>((resolve) => {
						answerProbe = resolve;
					}),
				fastIntervalMs: FAST_INTERVAL_MS,
				slowIntervalMs: SLOW_INTERVAL_MS,
				runImmediately: true
			});
			await flush();

			stop();
			answerProbe?.(false);
			await flush();

			mock.timers.tick(SLOW_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);
		});

		it('stops scheduling once stopped', async () => {
			const onLoad = mock.fn(() => Promise.resolve());

			start({ onLoad });
			await flush();

			stop?.();

			mock.timers.tick(SLOW_INTERVAL_MS);
			await flush();

			assert.equal(onLoad.mock.callCount(), 1);
		});
	});

	describe('createReusedRead', () => {
		const REUSE_MS = 60_000;
		const KEY = '30d:series';

		beforeEach(() => {
			mock.timers.enable({ apis: ['Date'], now: 0 });
		});

		afterEach(() => {
			mock.timers.reset();
		});

		const counter = () => {
			let calls = 0;

			return {
				load: async (): Promise<number> => {
					calls += 1;

					return await Promise.resolve(calls);
				},
				calls: () => calls
			};
		};

		it('answers a second read within the window from the first', async () => {
			const memo = createReusedRead<number>({ reuseMs: REUSE_MS });
			const { load, calls } = counter();

			assert.equal(await memo.read({ key: KEY, load }), 1);
			mock.timers.tick(REUSE_MS - 1);
			assert.equal(await memo.read({ key: KEY, load }), 1);
			assert.equal(calls(), 1);
		});

		it('shares a read still on its way', async () => {
			const memo = createReusedRead<number>({ reuseMs: REUSE_MS });
			const { load, calls } = counter();

			const [first, second] = await Promise.all([
				memo.read({ key: KEY, load }),
				memo.read({ key: KEY, load })
			]);

			assert.deepEqual([first, second, calls()], [1, 1, 1]);
		});

		it('reads again once the window has passed', async () => {
			const memo = createReusedRead<number>({ reuseMs: REUSE_MS });
			const { load, calls } = counter();

			await memo.read({ key: KEY, load });
			mock.timers.tick(REUSE_MS);

			assert.equal(await memo.read({ key: KEY, load }), 2);
			assert.equal(calls(), 2);
		});

		it('keeps keys apart', async () => {
			const memo = createReusedRead<number>({ reuseMs: REUSE_MS });
			const { load, calls } = counter();

			await memo.read({ key: KEY, load });
			await memo.read({ key: '7d:series', load });

			assert.equal(calls(), 2);
		});

		it('reads anew on a fresh read, and the next read takes its answer', async () => {
			const memo = createReusedRead<number>({ reuseMs: REUSE_MS });
			const { load, calls } = counter();

			await memo.read({ key: KEY, load });

			assert.equal(await memo.readFresh({ key: KEY, load }), 2);
			assert.equal(await memo.read({ key: KEY, load }), 2);
			assert.equal(calls(), 2);
		});

		it('holds only the newest answer when a fresh read overtakes an older one', async () => {
			const memo = createReusedRead<string>({ reuseMs: REUSE_MS });

			let settleOld: (value: string) => void = () => {};

			const old = memo.read({
				key: KEY,
				load: () =>
					new Promise<string>((resolve) => {
						settleOld = resolve;
					})
			});
			await memo.readFresh({ key: KEY, load: async () => await Promise.resolve('new') });
			settleOld('old');

			assert.equal(await old, 'old');
			assert.equal(
				await memo.read({ key: KEY, load: async () => await Promise.resolve('unused') }),
				'new'
			);
		});

		it('lets a fresh read on its way answer a read while an older answer is still held', async () => {
			const memo = createReusedRead<string>({ reuseMs: REUSE_MS });

			await memo.read({ key: KEY, load: async () => await Promise.resolve('old') });

			const fresh = memo.readFresh({ key: KEY, load: async () => await Promise.resolve('new') });
			const joined = memo.read({ key: KEY, load: async () => await Promise.resolve('unused') });

			assert.deepEqual(await Promise.all([fresh, joined]), ['new', 'new']);
		});

		it('never holds a failed read', async () => {
			const memo = createReusedRead<number>({ reuseMs: REUSE_MS });
			const { load, calls } = counter();

			await assert.rejects(
				memo.read({ key: KEY, load: async () => await Promise.reject(new Error('down')) })
			);

			assert.equal(await memo.read({ key: KEY, load }), 1);
			assert.equal(calls(), 1);
		});
	});

	describe('createLoadEpoch', () => {
		it('keeps a load current while nothing invalidated it', () => {
			const epoch = createLoadEpoch();
			const isCurrent = epoch.start();

			assert.equal(isCurrent(), true);
		});

		it('drops a load started before an invalidation', () => {
			const epoch = createLoadEpoch();
			const isCurrent = epoch.start();

			epoch.invalidate();

			assert.equal(isCurrent(), false);
		});

		it('keeps a load started after the invalidation current', () => {
			const epoch = createLoadEpoch();

			epoch.invalidate();
			const isCurrent = epoch.start();

			assert.equal(isCurrent(), true);
		});

		it('keeps separate epochs apart', () => {
			const first = createLoadEpoch();
			const second = createLoadEpoch();
			const isCurrent = first.start();

			second.invalidate();

			assert.equal(isCurrent(), true);
		});
	});
});

describe('onIdle', () => {
	const scope = globalThis as unknown as {
		requestIdleCallback?: (run: () => void, options: { timeout: number }) => number;
		cancelIdleCallback?: (handle: number) => void;
	};

	afterEach(() => {
		delete scope.requestIdleCallback;
		delete scope.cancelIdleCallback;
		mock.timers.reset();
	});

	it('hands the run to requestIdleCallback with the deadline', () => {
		const calls: { timeout: number }[] = [];

		// Stands in for the browser API, so it keeps the browser's signature.
		// eslint-disable-next-line local-rules/prefer-object-params
		scope.requestIdleCallback = (run, options) => {
			calls.push(options);
			run();

			return 7;
		};

		scope.cancelIdleCallback = () => {};

		let ran = 0;

		onIdle({ run: () => (ran += 1), timeout_ms: 2000 });

		assert.equal(ran, 1);
		assert.deepEqual(calls, [{ timeout: 2000 }]);
	});

	it('cancels the idle callback it scheduled', () => {
		const cancelled: number[] = [];
		scope.requestIdleCallback = () => 7;
		scope.cancelIdleCallback = (handle) => cancelled.push(handle);

		const cancel = onIdle({ run: () => {}, timeout_ms: 2000 });
		cancel();

		assert.deepEqual(cancelled, [7]);
	});

	it('falls back to a short timer without requestIdleCallback', () => {
		mock.timers.enable({ apis: ['setTimeout'] });
		let ran = 0;

		onIdle({ run: () => (ran += 1), timeout_ms: 2000 });
		mock.timers.tick(199);
		assert.equal(ran, 0);
		mock.timers.tick(1);

		assert.equal(ran, 1);
	});

	it('cancels the fallback timer', () => {
		mock.timers.enable({ apis: ['setTimeout'] });
		let ran = 0;

		const cancel = onIdle({ run: () => (ran += 1), timeout_ms: 2000 });
		cancel();
		mock.timers.tick(2000);

		assert.equal(ran, 0);
	});
});

describe('onIdleOutsideGesture', () => {
	it('waits for every pointer to lift before it runs', () => {
		const target = new EventTarget();
		const scope = globalThis as unknown as { window?: EventTarget };
		scope.window = target;
		mock.timers.enable({ apis: ['setTimeout'] });
		const pointer = ({ type, pointerId }: { type: string; pointerId: number }): Event =>
			Object.assign(new Event(type), { pointerId });
		let ran = 0;

		onIdleOutsideGesture({ run: () => (ran += 1), timeout_ms: 2000 });
		target.dispatchEvent(pointer({ type: 'pointerdown', pointerId: 1 }));
		target.dispatchEvent(pointer({ type: 'pointerdown', pointerId: 2 }));
		mock.timers.tick(200);
		assert.equal(ran, 0);

		target.dispatchEvent(pointer({ type: 'pointerup', pointerId: 1 }));
		mock.timers.tick(200);
		assert.equal(ran, 0);

		target.dispatchEvent(pointer({ type: 'pointercancel', pointerId: 2 }));
		mock.timers.tick(200);
		assert.equal(ran, 1);

		mock.timers.reset();
		delete scope.window;
	});
});

describe('settleAll', () => {
	it('resolves once every task is over, in whatever way', async () => {
		const done: string[] = [];

		await settleAll([
			async () => {
				await Promise.resolve();
				done.push('read');
			},
			async () => {
				await Promise.reject(new Error('unreachable'));
			}
		]);

		assert.deepEqual(done, ['read']);
	});

	it('settles a task that throws before returning its promise, and still runs the rest', async () => {
		const done: string[] = [];

		const refuse = (): string => {
			throw new TypeError('not a market id');
		};

		await assert.doesNotReject(
			settleAll([
				() => Promise.resolve(refuse()),
				async () => {
					await Promise.resolve();
					done.push('history');
				}
			])
		);

		assert.deepEqual(done, ['history']);
	});

	it('resolves with no task', async () => {
		await assert.doesNotReject(settleAll([]));
	});
});
