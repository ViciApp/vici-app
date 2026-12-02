// A chain open for deposits still refuses withdrawals until its own switch is
// on: the route answers `chain_unavailable` before any hold, the catalog does
// not offer the asset, and deposit addresses keep working. btc stands in for
// every non-ic chain, enabled for the suite with its sends stubbed.

import { isNullish } from '@dfinity/utils';
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { getAdapter } from '../src/chains/registry';
import type { ChainAdapter } from '../src/chains/types';
import { ensureInternalAccount, ensureUserAccount } from '../src/custody/accounts';
import { getAssetBySymbol, type Asset } from '../src/custody/assets';
import { postLedgerEvent } from '../src/custody/ledger';
import { query, tx } from '../src/db/client';
import { app } from '../src/index';
import { ZERO } from '../src/lib/constants';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { userChainBalance } from './helpers/custody';
import { dbAvailable } from './helpers/setup';

interface RouteAnswer {
	status: number;
	body: { withdrawal?: { id: string; state: string }; error?: string };
}

interface CatalogAsset {
	id: string;
	chainEnabled: boolean;
	withdrawable: boolean;
	withdrawalFee: string | null;
}

describe.if(dbAvailable)('withdrawal switch of a chain open for deposits', () => {
	const adapter = getAdapter('btc');
	const original: ChainAdapter = { ...adapter };
	const userIds: string[] = [];
	const sentTo: string[] = [];
	let btc: Asset;
	let wasEnabled: boolean;

	beforeAll(async () => {
		await ensureMigrated();

		const asset = await getAssetBySymbol({ chain: 'btc', symbol: 'BTC' });

		if (isNullish(asset)) {
			throw new Error('BTC asset missing from seed');
		}

		btc = asset;
		wasEnabled = asset.enabled;

		await query(`update assets set enabled = true where id = $1`, [btc.id]);

		Object.assign(adapter, {
			enabled: true,
			withdrawalsEnabled: false,
			withdrawalFee: () => Promise.resolve(ZERO),
			transfer: ({ to }: { to: string }) => {
				sentTo.push(to);

				return Promise.resolve(`tx-${randomUUID()}`);
			}
		});
	});

	afterAll(async () => {
		Object.assign(adapter, original);

		await query(`update assets set enabled = $2 where id = $1`, [btc.id, wasEnabled]);
		// Left behind, these btc accounts would join the watcher suites' sweeps,
		// and the stubbed sends would wait for a chain that never saw them.
		await query(
			`delete from ledger_entries where event_key in (
				select e.event_key from ledger_entries e
				join custody_accounts a on a.id = e.account_id
				where a.user_id = any($1::uuid[]))`,
			[userIds]
		);
		await query(`delete from withdrawals where user_id = any($1::uuid[])`, [userIds]);
		await query(`delete from custody_accounts where user_id = any($1::uuid[])`, [userIds]);
		await query(`delete from users where id = any($1::uuid[])`, [userIds]);
	});

	const newUser = async (): Promise<string> => {
		const userId = await createTestUser();

		userIds.push(userId);

		return userId;
	};

	const funded = async (amount: bigint): Promise<{ userId: string; cookie: string }> => {
		const userId = await newUser();
		const account = await ensureUserAccount({
			userId,
			chain: 'btc',
			address: adapter.deriveAddress(userId)
		});
		const external = await ensureInternalAccount({
			kind: 'external',
			chain: 'btc',
			address: 'external'
		});

		await postLedgerEvent({
			eventKey: `test:fund:${userId}`,
			kind: 'deposit',
			legs: [
				{ accountId: account.id, assetId: btc.id, delta: amount.toString() },
				{ accountId: external.id, assetId: btc.id, delta: (-amount).toString() }
			]
		});

		return { userId, cookie: `vici_session=${await createSession(userId)}` };
	};

	const withdraw = async ({
		cookie,
		destination
	}: {
		cookie: string;
		destination: string;
	}): Promise<RouteAnswer> => {
		const res = await app.handle(
			new Request('http://localhost/api/v1/wallet/withdrawals', {
				method: 'POST',
				headers: { cookie, 'content-type': 'application/json' },
				body: JSON.stringify({
					assetId: btc.id,
					amount: '200',
					destination,
					idempotencyKey: randomUUID()
				})
			})
		);

		return { status: res.status, body: (await res.json()) as RouteAnswer['body'] };
	};

	const catalogEntry = async (): Promise<CatalogAsset | undefined> => {
		const res = await app.handle(new Request('http://localhost/api/v1/wallet/assets'));
		const { assets } = (await res.json()) as { assets: CatalogAsset[] };

		return assets.find(({ id }) => id === btc.id);
	};

	const withdrawalCount = async (userId: string): Promise<number> =>
		(await query(`select 1 from withdrawals where user_id = $1`, [userId])).length;

	const balanceOf = (userId: string): Promise<bigint> =>
		tx((q) => userChainBalance({ q, userId, asset: btc }));

	test('refuses before any hold, and a retry changes nothing', async () => {
		const { userId, cookie } = await funded(BigInt(1000));
		const destination = adapter.deriveAddress(randomUUID());

		const first = await withdraw({ cookie, destination });
		const retry = await withdraw({ cookie, destination });

		expect(first).toEqual({ status: 503, body: { error: 'chain_unavailable' } });
		expect(retry).toEqual(first);
		expect(await withdrawalCount(userId)).toBe(0);
		expect(await balanceOf(userId)).toBe(BigInt(1000));
		expect(sentTo).not.toContain(destination);
	});

	test('keeps the deposit address open', async () => {
		const userId = await newUser();
		const res = await app.handle(
			new Request('http://localhost/api/v1/wallet/deposit-address/btc', {
				headers: { cookie: `vici_session=${await createSession(userId)}` }
			})
		);

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ chain: 'btc', address: adapter.deriveAddress(userId) });
	});

	test('the catalog does not offer the asset for withdrawal', async () => {
		expect(await catalogEntry()).toMatchObject({
			chainEnabled: true,
			withdrawable: false,
			withdrawalFee: null
		});
	});

	test('the switch alone opens withdrawals', async () => {
		const { userId, cookie } = await funded(BigInt(1000));
		const destination = adapter.deriveAddress(randomUUID());

		Object.assign(adapter, { withdrawalsEnabled: true });

		try {
			const answer = await withdraw({ cookie, destination });

			expect(answer.status).toBe(201);
			expect(answer.body.withdrawal?.state).toBe('submitted');
			expect(sentTo.filter((to) => to === destination)).toHaveLength(1);
			expect(await balanceOf(userId)).toBe(BigInt(800));
			expect(await catalogEntry()).toMatchObject({ withdrawable: true, withdrawalFee: '0' });
		} finally {
			Object.assign(adapter, { withdrawalsEnabled: false });
		}
	});
});
