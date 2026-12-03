import { afterEach, describe, expect, test } from 'bun:test';
import { fakeEngineActorProvider } from '../e2e/fake-engine';
import {
	readerClearing,
	readerRegistry,
	setEngineActorProvider,
	userClearing
} from '../src/engine/actors';

let restoreProvider: (() => void) | undefined;

const builds: { canister: string; certified: boolean }[] = [];

/** The test engine, counting every actor the reads build. `failFirst` makes
 * the first build of each canister throw. */
const countBuilds = ({ failFirst = false }: { failFirst?: boolean } = {}): void => {
	builds.length = 0;
	restoreProvider?.();
	restoreProvider = setEngineActorProvider({
		...fakeEngineActorProvider,
		clearing: async (identity, certified) => {
			builds.push({ canister: 'clearing', certified });

			if (failFirst && builds.filter(({ canister }) => canister === 'clearing').length === 1) {
				throw new Error('clearing unavailable');
			}

			return await fakeEngineActorProvider.clearing(identity, certified);
		},
		registry: async (identity, certified) => {
			builds.push({ canister: 'registry', certified });

			return await fakeEngineActorProvider.registry(identity, certified);
		}
	});
};

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('engine reader reuse', () => {
	afterEach(() => {
		restoreProvider?.();
		restoreProvider = undefined;
	});

	test('one reader per canister, however many reads', async () => {
		countBuilds();

		await Promise.all([readerClearing(), readerClearing(), readerRegistry(), readerRegistry()]);
		await readerClearing();
		await readerRegistry();

		expect(builds).toEqual([
			{ canister: 'clearing', certified: false },
			{ canister: 'registry', certified: false }
		]);
	});

	test('a failed build is not remembered', async () => {
		countBuilds({ failFirst: true });

		await expect(readerClearing()).rejects.toThrow('clearing unavailable');

		await flush();
		await readerClearing();

		expect(builds.filter(({ canister }) => canister === 'clearing')).toHaveLength(2);
	});

	test('swapping the provider drops the readers built by the last one', async () => {
		countBuilds();
		await readerClearing();
		countBuilds();
		await readerClearing();

		expect(builds).toEqual([{ canister: 'clearing', certified: false }]);
	});

	test("a failed build from the last provider keeps the new provider's reader", async () => {
		let failOld: (err: Error) => void = () => undefined;

		restoreProvider = setEngineActorProvider({
			...fakeEngineActorProvider,
			clearing: () =>
				new Promise((_, reject) => {
					failOld = reject;
				})
		});

		const old = readerClearing();

		countBuilds();
		await readerClearing();
		failOld(new Error('clearing unavailable'));

		await expect(old).rejects.toThrow('clearing unavailable');

		await flush();
		await readerClearing();

		expect(builds).toEqual([{ canister: 'clearing', certified: false }]);
	});

	test("a user's calls never go through the shared reader", async () => {
		countBuilds();
		await readerClearing();
		await userClearing('user-a');

		expect(builds).toEqual([
			{ canister: 'clearing', certified: false },
			{ canister: 'clearing', certified: true }
		]);
	});
});
