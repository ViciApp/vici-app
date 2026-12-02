// Budgets and bounds on the routes that reach the engine on every call: the
// signed-in update calls and the VXP and battle reads are limited per account,
// the public reads whose work follows the request per client address, request
// sizes are bounded at the edge, and request input cannot evict the cache
// entries every visitor shares.

import { isNullish, toNullable } from '@dfinity/utils';
import { afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { createSession } from '../src/auth/sessions';
import type { ClearingService, RegistryService } from '../src/declarations';
import { setEngineActorProvider } from '../src/engine/actors';
import { clearCache } from '../src/engine/cache';
import * as clearing from '../src/engine/clearing';
import * as registry from '../src/engine/registry';
import { app } from '../src/index';
import { MARKET_SERIES_ID_MAX_LENGTH } from '../src/lib/constants';
import { resetRateLimits } from '../src/lib/rate-limit';
import { HOUR_IN_MS, msToNs } from '../src/lib/time';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const SERIES = 'series-1';

const emptyPage = { items: [], next_cursor: toNullable() };

let calls: Record<string, unknown[][]> = {};
let restore: (() => void) | undefined;

/** Every engine method answers `answers[method]` and records its arguments. */
const mockEngine = (answers: Record<string, unknown>): void => {
	const recording = Object.fromEntries(
		Object.entries(answers).map(([method, answer]) => [
			method,
			(...args: unknown[]) => {
				(calls[method] ??= []).push(args);

				return Promise.resolve(answer);
			}
		])
	);

	restore = setEngineActorProvider({
		clearing: () => Promise.resolve(recording as unknown as ClearingService),
		registry: () => Promise.resolve(recording as unknown as RegistryService)
	});
};

const callCount = (method: string): number => calls[method]?.length ?? 0;

beforeEach(() => {
	resetRateLimits();
	clearCache();
	calls = {};
});

afterEach(() => {
	restore?.();
	restore = undefined;
});

const sessionCookie = async (): Promise<string> =>
	`vici_session=${await createSession(await createTestUser())}`;

const send = async ({
	path,
	method = 'GET',
	cookie,
	ip,
	body
}: {
	path: string;
	method?: string;
	cookie?: string;
	ip?: string;
	body?: Record<string, unknown>;
}): Promise<Response> =>
	await app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: {
				...(isNullish(cookie) ? {} : { cookie }),
				...(isNullish(ip) ? {} : { 'fly-client-ip': ip }),
				...(isNullish(body) ? {} : { 'content-type': 'application/json' })
			},
			...(isNullish(body) ? {} : { body: JSON.stringify(body) })
		})
	);

/** Sends `count` requests and returns the statuses seen. */
const statusesOf = async ({
	count,
	request
}: {
	count: number;
	request: (i: number) => Promise<Response>;
}): Promise<Set<number>> => {
	const seen = new Set<number>();

	for (let i = 0; i < count; i++) {
		seen.add((await request(i)).status);
	}

	return seen;
};

const expectLimited = async (res: Response): Promise<void> => {
	expect(res.status).toBe(429);
	expect(await res.json()).toEqual({ error: 'rate_limited' });
	expect(Number(res.headers.get('retry-after'))).toBeGreaterThan(0);
};

describe('public engine read budget', () => {
	test('a client address past the budget gets a 429 that reaches no engine; another address passes', async () => {
		mockEngine({
			list_series_trade_history: emptyPage,
			get_series: toNullable(),
			list_orders: []
		});

		const trades = (ip: string): Promise<Response> =>
			send({ path: `/api/v1/engine/series/${SERIES}/trades`, ip });

		expect(await statusesOf({ count: 1200, request: () => trades('203.0.113.20') })).toEqual(
			new Set([200])
		);

		await expectLimited(await trades('203.0.113.20'));
		// The budget is one for every read whose work follows the request.
		await expectLimited(
			await send({ path: `/api/v1/engine/series/${SERIES}`, ip: '203.0.113.20' })
		);

		await expectLimited(
			await send({ path: `/api/v1/engine/series/${SERIES}/orders`, ip: '203.0.113.20' })
		);

		expect(callCount('get_series') + callCount('list_orders')).toBe(0);

		expect((await trades('203.0.113.21')).status).toBe(200);
	});

	test('the catalog reads keyed by nothing a request sends spend no budget', async () => {
		mockEngine({ list_series_trade_history: emptyPage, list_collateral_assets: [] });

		for (let i = 0; i < 1200; i++) {
			await send({ path: `/api/v1/engine/series/${SERIES}/trades`, ip: '203.0.113.22' });
		}

		const res = await send({ path: '/api/v1/engine/collateral-assets', ip: '203.0.113.22' });

		expect(res.status).toBe(200);
	});
});

describe('public engine read bounds', () => {
	const LONG_ID = 's'.repeat(MARKET_SERIES_ID_MAX_LENGTH + 1);

	test('an overlong series id is refused before the engine', async () => {
		mockEngine({
			get_series: toNullable(),
			list_orders: [],
			get_settlement_status: toNullable(),
			get_series_price_history: { candles: [] },
			list_series_trade_history: emptyPage,
			list_series_traded_volumes: [],
			list_series_settlement_statuses: []
		});

		for (const path of [
			`/api/v1/engine/series/${LONG_ID}`,
			`/api/v1/engine/series/${LONG_ID}/orders`,
			`/api/v1/engine/series/${LONG_ID}/settlement`,
			`/api/v1/engine/series/${LONG_ID}/price-history`,
			`/api/v1/engine/series/${LONG_ID}/trades`
		]) {
			expect({ path, status: (await send({ path })).status }).toEqual({ path, status: 400 });
		}

		for (const path of ['/api/v1/engine/series/volumes', '/api/v1/engine/series/settlements']) {
			const res = await send({ path, method: 'POST', body: { seriesIds: [SERIES, LONG_ID] } });

			expect({ path, status: res.status }).toEqual({ path, status: 400 });
		}

		expect(calls).toEqual({});

		const atCap = 's'.repeat(MARKET_SERIES_ID_MAX_LENGTH);

		expect((await send({ path: `/api/v1/engine/series/${atCap}` })).status).toBe(404);
	});

	test('a trade tape page is bounded, and an unbounded one reads the largest page', async () => {
		mockEngine({ list_series_trade_history: emptyPage });

		for (const limit of ['0', '1001', '1.5', 'all']) {
			const res = await send({ path: `/api/v1/engine/series/${SERIES}/trades?limit=${limit}` });

			expect({ limit, status: res.status }).toEqual({ limit, status: 400 });
		}

		expect(callCount('list_series_trade_history')).toBe(0);

		expect((await send({ path: `/api/v1/engine/series/${SERIES}/trades` })).status).toBe(200);
		expect(
			(await send({ path: `/api/v1/engine/series/${SERIES}/trades?limit=1000&start_after=7` }))
				.status
		).toBe(200);
		expect(calls.list_series_trade_history?.map(([params]) => params)).toEqual([
			{ series_id: SERIES, start_after: [], limit: [BigInt(1000)] },
			{ series_id: SERIES, start_after: [BigInt(7)], limit: [BigInt(1000)] }
		]);
	});

	test('a standings page is bounded', async () => {
		mockEngine({ list_leaderboard: { ...emptyPage, total: BigInt(0) } });

		const limit = clearing.GLOBAL_LEADERBOARD_PAGE_LIMIT_MAX;

		for (const value of ['0', String(limit + 1)]) {
			const res = await send({ path: `/api/v1/engine/leaderboard?window=week&limit=${value}` });

			expect({ value, status: res.status }).toEqual({ value, status: 400 });
		}

		expect(callCount('list_leaderboard')).toBe(0);
		expect(
			(await send({ path: `/api/v1/engine/leaderboard?window=week&limit=${limit}` })).status
		).toBe(200);
	});
});

describe('public engine read cache keys', () => {
	test('standings are read once per window, whatever page a request asks for', async () => {
		const entries = Array.from({ length: 120 }, (_, rank) => ({ rank: BigInt(rank) }));

		mockEngine({
			list_leaderboard: { items: entries, next_cursor: toNullable(), total: BigInt(120) }
		});

		const read = async (limit: number): Promise<{ items: unknown[]; total: string }> =>
			(await (
				await send({ path: `/api/v1/engine/leaderboard?window=month&limit=${limit}` })
			).json()) as { items: unknown[]; total: string };

		expect((await read(10)).items).toHaveLength(50);
		expect(await read(500)).toMatchObject({ total: '120' });
		expect((await read(500)).items).toHaveLength(120);
		expect(callCount('list_leaderboard')).toBe(1);
		expect(calls.list_leaderboard?.[0]?.[0]).toMatchObject({
			limit: [BigInt(clearing.GLOBAL_LEADERBOARD_PAGE_LIMIT_MAX)]
		});
	});

	test('candle reads opened within one candle share a key starting at that candle', async () => {
		mockEngine({ get_series_price_history: { candles: [] } });

		const hourNs = msToNs(HOUR_IN_MS);
		const candleStartNs = hourNs * BigInt(490_000);

		for (const offsetNs of [BigInt(1), BigInt(123_456_789), hourNs - BigInt(1)]) {
			const res = await send({
				path: `/api/v1/engine/series/${SERIES}/price-history?interval=hour&start_ns=${candleStartNs + offsetNs}`
			});

			expect(res.status).toBe(200);
		}

		expect(calls.get_series_price_history?.map(([params]) => params)).toEqual([
			{
				series_id: SERIES,
				interval: { Hour: null },
				start_time: [candleStartNs],
				end_time: []
			}
		]);
	});

	test('the volumes of one id set are read once per freshness window', async () => {
		mockEngine({ list_series_traded_volumes: [] });

		for (let i = 0; i < 3; i++) {
			const res = await send({
				path: '/api/v1/engine/series/volumes',
				method: 'POST',
				body: { seriesIds: [SERIES, 'series-2'] }
			});

			expect(res.status).toBe(200);
		}

		expect(callCount('list_series_traded_volumes')).toBe(1);
	});

	test('reads keyed by request input never evict the reads every visitor shares', async () => {
		mockEngine({ list_series: emptyPage, get_series_price_history: { candles: [] } });

		await registry.listSeries();

		for (let i = 0; i < 600; i++) {
			await clearing.getSeriesPriceHistory({ seriesId: `churn-${i}`, interval: { Day: null } });
		}

		await registry.listSeries();

		expect(callCount('list_series')).toBe(1);
		expect(callCount('get_series_price_history')).toBe(600);
	});
});

describe.if(dbAvailable)('signed-in engine call budgets', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('the domain account read: past the budget a 429 reaches no engine; another account passes', async () => {
		mockEngine({ get_account_state: { Err: { NoAccountStateFound: null } } });

		const cookie = await sessionCookie();
		const read = (session: string): Promise<Response> =>
			send({ path: '/api/v1/engine/account?domain=ViciXp', cookie: session });

		expect(await statusesOf({ count: 60, request: () => read(cookie) })).toEqual(new Set([200]));

		await expectLimited(await read(cookie));

		expect(callCount('get_account_state')).toBe(60);

		expect((await read(await sessionCookie())).status).toBe(200);
	});

	test('the order routes share one budget per account', async () => {
		mockEngine({
			get_series: toNullable(),
			list_orders: [],
			submit_limit_order: { Ok: true },
			submit_market_order: { Ok: true },
			cancel_limit_order: { Ok: true }
		});

		const cookie = await sessionCookie();
		const limitOrder = (session: string, i: number): Promise<Response> =>
			send({
				path: '/api/v1/engine/orders/limit',
				method: 'POST',
				cookie: session,
				body: {
					orderId: `ORD_${i}`,
					seriesId: SERIES,
					side: 'buy',
					qty: '10',
					priceValue: '50',
					priceDecimals: 2
				}
			});

		expect(await statusesOf({ count: 120, request: (i) => limitOrder(cookie, i) })).toEqual(
			new Set([200])
		);

		await expectLimited(
			await send({
				path: '/api/v1/engine/orders/market',
				method: 'POST',
				cookie,
				body: { tradeId: 'T1', matchingOrderId: 'O1' }
			})
		);
		await expectLimited(
			await send({
				path: '/api/v1/engine/orders/cancel',
				method: 'POST',
				cookie,
				body: { orderId: 'O1' }
			})
		);

		expect(callCount('submit_limit_order')).toBe(120);
		expect(
			callCount('submit_market_order') + callCount('cancel_limit_order') + callCount('list_orders')
		).toBe(0);

		expect((await limitOrder(await sessionCookie(), 0)).status).toBe(200);
	});

	test('an overlong series id on an order is refused before the engine', async () => {
		mockEngine({
			get_series: toNullable(),
			list_orders: [],
			submit_limit_order: { Ok: true },
			submit_market_order: { Ok: true }
		});

		const cookie = await sessionCookie();
		const longId = 's'.repeat(MARKET_SERIES_ID_MAX_LENGTH + 1);
		const limitOrder = await send({
			path: '/api/v1/engine/orders/limit',
			method: 'POST',
			cookie,
			body: {
				orderId: 'ORD_LONG',
				seriesId: longId,
				side: 'buy',
				qty: '10',
				priceValue: '50',
				priceDecimals: 2
			}
		});
		const marketOrder = await send({
			path: '/api/v1/engine/orders/market',
			method: 'POST',
			cookie,
			body: { tradeId: 'T_LONG', seriesId: longId, matchingOrderId: 'O1' }
		});

		expect(limitOrder.status).toBe(400);
		expect(marketOrder.status).toBe(400);
		expect(calls).toEqual({});
	});

	test('collateral moves share one budget per account', async () => {
		// An unknown asset is refused before anything is signed, which still
		// spends the budget: the request reached the route's engine work.
		mockEngine({ list_collateral_assets: [] });

		const cookie = await sessionCookie();
		const withdraw = (session: string, i: number): Promise<Response> =>
			send({
				path: '/api/v1/engine/collateral/withdraw',
				method: 'POST',
				cookie: session,
				body: { withdrawalId: `WD_${crypto.randomUUID()}_${i}`, assetId: 'unknown', amount: '1' }
			});

		const seen = await statusesOf({ count: 30, request: (i) => withdraw(cookie, i) });

		expect(seen.has(429)).toBe(false);

		await expectLimited(
			await send({
				path: '/api/v1/engine/collateral/deposit',
				method: 'POST',
				cookie,
				body: { depositId: `DEP_${crypto.randomUUID()}`, assetId: 'unknown', amount: '1' }
			})
		);

		expect((await withdraw(await sessionCookie(), 0)).status).not.toBe(429);
	});
});

describe.if(dbAvailable)('signed-in VXP and battle budgets', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	const BUDGETS: { name: string; limit: number; request: (cookie: string) => Promise<Response> }[] =
		[
			{
				name: 'calibration claim',
				limit: 60,
				request: (cookie) =>
					send({
						path: '/api/v1/vxp/calibration/claim',
						method: 'POST',
						cookie,
						body: { seriesId: SERIES, chosenSide: 'YES' }
					})
			},
			{
				name: 'referral settle',
				limit: 30,
				request: (cookie) =>
					send({ path: '/api/v1/vxp/referral/settle', method: 'POST', cookie, body: {} })
			},
			{
				name: 'founder settle',
				limit: 20,
				request: (cookie) =>
					send({ path: '/api/v1/leagues/founder-awards/settle', method: 'POST', cookie })
			},
			{
				name: 'battle live score',
				limit: 30,
				request: (cookie) =>
					send({ path: `/api/v1/battles/bt-${crypto.randomUUID()}/live-score`, cookie })
			}
		];

	for (const { name, limit, request } of BUDGETS) {
		test(`${name}: past the budget a 429; another account passes`, async () => {
			const cookie = await sessionCookie();

			expect(await statusesOf({ count: limit, request: () => request(cookie) })).toEqual(
				new Set([200])
			);

			await expectLimited(await request(cookie));

			expect((await request(await sessionCookie())).status).toBe(200);
		});
	}

	test('an overlong series id on a calibration claim is refused', async () => {
		const res = await send({
			path: '/api/v1/vxp/calibration/claim',
			method: 'POST',
			cookie: await sessionCookie(),
			body: { seriesId: 's'.repeat(MARKET_SERIES_ID_MAX_LENGTH + 1), chosenSide: 'YES' }
		});

		expect(res.status).toBe(400);
	});
});
