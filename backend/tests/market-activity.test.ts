// The public activity read behind a market's price: the notional traded in the
// last day, summed with clearing's own per-trade formula over the whole tape,
// and the number of VICI accounts holding a call, counted by clearing over
// the custodial principals of the accounts that are not hard-deleted.

import { fromNullable, isNullish, nonNullish } from '@dfinity/utils';
import { Ed25519KeyIdentity } from '@icp-sdk/core/identity';
import type { Principal } from '@icp-sdk/core/principal';
import { afterEach, beforeAll, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { query } from '../src/db/client';
import type { ClearingDid, ClearingService, RegistryService } from '../src/declarations';
import { setEngineActorProvider } from '../src/engine/actors';
import { clearCache } from '../src/engine/cache';
import { countSeriesHolders } from '../src/engine/clearing';
import { app } from '../src/index';
import { userIcPrincipalText } from '../src/lib/keys';
import { resetRateLimits } from '../src/lib/rate-limit';
import { HOUR_IN_MS, msToNs } from '../src/lib/time';
import { tradeNotional } from '../src/markets/activity';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const USD_DECIMALS = 4;

let restore: (() => void) | undefined;

afterEach(() => {
	restore?.();
	restore = undefined;
	clearCache();
	resetRateLimits();
});

const trade = ({
	eventId,
	atMs,
	qty,
	value,
	decimals
}: {
	eventId: number;
	atMs: number;
	qty: bigint;
	value: bigint;
	decimals: number;
}): ClearingDid.SeriesTradePoint => ({
	event_id: BigInt(eventId),
	timestamp: msToNs(atMs),
	qty,
	price: { timestamp: [], oracle_id: [], decimal: { value, decimals } }
});

const randomPrincipal = (): Principal => Ed25519KeyIdentity.generate().getPrincipal();

interface ClearingStub {
	leanReads: Principal[][];
	tradePages: number;
}

/** A clearing answering the trade tape page by page off its cursor, the USD
 * decimals, and `aggregate_lean` from a set of holder principals. */
const installClearing = ({
	trades,
	holders,
	knownSeries = new Set()
}: {
	trades: ClearingDid.SeriesTradePoint[];
	holders: Set<string>;
	knownSeries?: Set<string>;
}): ClearingStub => {
	const stub: ClearingStub = { leanReads: [], tradePages: 0 };
	const clearingActor = {
		get_usd_decimals: () => Promise.resolve(USD_DECIMALS),
		list_series_trade_history: (params: ClearingDid.ListSeriesTradeHistoryParams) => {
			stub.tradePages += 1;

			const after = fromNullable(params.start_after);
			const limit = Number(fromNullable(params.limit) ?? BigInt(trades.length));
			const rest = trades.filter(({ event_id }) => isNullish(after) || event_id > after);
			const items = rest.slice(0, limit);
			const last = items.at(-1);

			return Promise.resolve({
				items,
				next_cursor: rest.length > limit && nonNullish(last) ? [last.event_id] : []
			});
		},
		aggregate_lean: (params: ClearingDid.AggregateLeanParams) => {
			stub.leanReads.push(params.principals);

			const total = params.principals.filter((p) => holders.has(p.toText())).length;

			return Promise.resolve({ series_id: params.series_id, total: BigInt(total), outcomes: [] });
		}
	};

	restore = setEngineActorProvider({
		clearing: () => Promise.resolve(clearingActor as unknown as ClearingService),
		registry: () =>
			Promise.resolve({
				get_series: (id: string) => Promise.resolve(knownSeries.has(id) ? [{ series_id: id }] : [])
			} as unknown as RegistryService)
	});

	return stub;
};

const seriesId = (): string => `srs_${randomBytes(6).toString('hex')}`;

describe('trade notional', () => {
	test('scales a price with fewer decimals than USD up to USD base units', () => {
		expect(
			tradeNotional({
				trade: trade({ eventId: 1, atMs: 0, qty: BigInt(3), value: BigInt(65), decimals: 2 }),
				usdDecimals: USD_DECIMALS
			})
		).toBe(BigInt(19_500));
	});

	test('truncates a price with more decimals than USD, as clearing does', () => {
		expect(
			tradeNotional({
				trade: trade({
					eventId: 1,
					atMs: 0,
					qty: BigInt(1),
					value: BigInt(123_456_789),
					decimals: 8
				}),
				usdDecimals: USD_DECIMALS
			})
		).toBe(BigInt(12_345));
	});
});

describe('holder count', () => {
	test('reads a set past clearing cap in chunks and sums the distinct holders', async () => {
		const principals = Array.from({ length: 10_001 }, randomPrincipal);
		const holders = new Set([principals[0], principals[10_000]].map((p) => p?.toText() ?? ''));
		const stub = installClearing({ trades: [], holders });

		const count = await countSeriesHolders({
			seriesId: seriesId(),
			principals: [...principals, principals[0] ?? randomPrincipal()]
		});

		expect(count).toBe(2);
		expect(stub.leanReads.map((read) => read.length)).toEqual([10_000, 1]);
	});

	test('an empty set is zero without a clearing read', async () => {
		const stub = installClearing({ trades: [], holders: new Set() });

		expect(await countSeriesHolders({ seriesId: seriesId(), principals: [] })).toBe(0);
		expect(stub.leanReads).toHaveLength(0);
	});
});

describe.if(dbAvailable)('GET /api/v1/engine/series/:id/activity', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	const get = (id: string, ip = '203.0.113.7'): Promise<Response> =>
		app.handle(
			new Request(`http://localhost/api/v1/engine/series/${id}/activity`, {
				headers: { 'fly-client-ip': ip }
			})
		);

	test('sums the last day of the whole tape and counts the accounts holding a call', async () => {
		const now = Date.now();
		const old = Array.from({ length: 1_200 }, (_, index) =>
			trade({
				eventId: index + 1,
				atMs: now - 30 * HOUR_IN_MS,
				qty: BigInt(1),
				value: BigInt(5_000),
				decimals: 4
			})
		);
		const recent = [
			trade({
				eventId: 2_001,
				atMs: now - 23 * HOUR_IN_MS,
				qty: BigInt(10),
				value: BigInt(6_000),
				decimals: 4
			}),
			trade({
				eventId: 2_002,
				atMs: now - HOUR_IN_MS,
				qty: BigInt(4),
				value: BigInt(2_500),
				decimals: 4
			})
		];

		const holderA = await createTestUser();
		const holderB = await createTestUser();
		const idle = await createTestUser();
		const deleted = await createTestUser();

		await query(`update users set hard_deleted_at = now() where id = $1`, [deleted]);

		const maker = randomPrincipal().toText();
		const id = seriesId();
		const stub = installClearing({
			trades: [...old, ...recent],
			holders: new Set([holderA, holderB, deleted].map(userIcPrincipalText).concat(maker)),
			knownSeries: new Set([id])
		});

		const res = await get(id);

		expect(res.status).toBe(200);
		expect(res.headers.get('cache-control')).toBe('public, max-age=60');

		const { activity } = (await res.json()) as { activity: { volume24h: string; callers: number } };

		// 10 · 0.60 + 4 · 0.25 = 7 USD, in 4-decimal base units.
		expect(activity).toEqual({ volume24h: '70000', callers: 2 });
		expect(stub.tradePages).toBe(2);

		const asked = new Set(stub.leanReads.flat().map((p) => p.toText()));

		expect(asked.has(userIcPrincipalText(idle))).toBe(true);
		expect(asked.has(userIcPrincipalText(deleted))).toBe(false);
	});

	test('an untraded market answers zero volume', async () => {
		const id = seriesId();

		installClearing({ trades: [], holders: new Set(), knownSeries: new Set([id]) });

		const res = await get(id);
		const { activity } = (await res.json()) as { activity: { volume24h: string; callers: number } };

		expect(activity).toEqual({ volume24h: '0', callers: 0 });
	});

	test('an unknown series answers 404 before any clearing read', async () => {
		const stub = installClearing({ trades: [], holders: new Set() });

		const res = await get(seriesId());

		expect(res.status).toBe(404);
		expect(await res.json()).toEqual({ error: 'not_found' });
		expect(stub.tradePages).toBe(0);
		expect(stub.leanReads).toHaveLength(0);
	});

	test('limits one client IP, not every visitor', async () => {
		const id = seriesId();

		installClearing({ trades: [], holders: new Set(), knownSeries: new Set([id]) });

		for (let read = 0; read < 120; read += 1) {
			expect((await get(id, '203.0.113.8')).status).toBe(200);
		}

		expect((await get(id, '203.0.113.8')).status).toBe(429);
		expect((await get(id, '203.0.113.9')).status).toBe(200);
	});
});
