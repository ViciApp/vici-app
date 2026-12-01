// The landing's one read: the open Yes/No markets with their trimmed books,
// volumes, tags, translations in the asked languages and the week of prices,
// served from memory (and compressed when the caller takes it) to everyone.

import { afterEach, beforeAll, describe, expect, setSystemTime, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { query } from '../src/db/client';
import type { ClearingService, RegistryService } from '../src/declarations';
import { setEngineActorProvider } from '../src/engine/actors';
import { cachedWhileRefreshing, clearCache } from '../src/engine/cache';
import { app } from '../src/index';
import { resetRateLimits } from '../src/lib/rate-limit';
import { ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

let restore: (() => void) | undefined;

afterEach(() => {
	restore?.();
	restore = undefined;
	clearCache();
	resetRateLimits();
});

describe('cachedWhileRefreshing', () => {
	afterEach(() => {
		setSystemTime();
	});

	test('serves the held value past its window while one reload runs behind it', async () => {
		const start = Date.now();
		let loads = 0;
		let finish: ((value: string) => void) | undefined;

		const load = (): Promise<string> => {
			loads++;

			return loads === 1
				? Promise.resolve('first')
				: new Promise((resolve) => {
						finish = resolve;
					});
		};

		expect(await cachedWhileRefreshing({ key: 'swr', ttlMs: 1_000, load })).toBe('first');

		setSystemTime(new Date(start + 2_000));

		// Expired: both callers get the held value, and only one reload starts.
		expect(await cachedWhileRefreshing({ key: 'swr', ttlMs: 1_000, load })).toBe('first');
		expect(await cachedWhileRefreshing({ key: 'swr', ttlMs: 1_000, load })).toBe('first');
		expect(loads).toBe(2);

		finish?.('second');
		await Promise.resolve();
		await Promise.resolve();

		expect(await cachedWhileRefreshing({ key: 'swr', ttlMs: 1_000, load })).toBe('second');
		expect(loads).toBe(2);
	});

	test('a failed reload keeps the held value', async () => {
		const start = Date.now();
		let loads = 0;

		const load = (): Promise<string> => {
			loads++;

			return loads === 1 ? Promise.resolve('held') : Promise.reject(new Error('engine down'));
		};

		expect(await cachedWhileRefreshing({ key: 'swr-fail', ttlMs: 1_000, load })).toBe('held');

		setSystemTime(new Date(start + 2_000));

		expect(await cachedWhileRefreshing({ key: 'swr-fail', ttlMs: 1_000, load })).toBe('held');

		await Promise.resolve();

		expect(await cachedWhileRefreshing({ key: 'swr-fail', ttlMs: 1_000, load })).toBe('held');
		expect(loads).toBe(3);
	});
});

// Reserved for this suite: metadata and translation rows it writes and removes.
const OPEN = 'landing-test-open-0001';
const SETTLED = 'landing-test-settled-0001';
const CATEGORICAL = 'landing-test-categorical-0001';
const QUIET = 'landing-test-quiet-0001';

const series = (seriesId: string, payoff: Record<string, null> = { Binary: null }) => ({
	series_id: seriesId,
	payoff_type: payoff,
	title: `Title of ${seriesId}`,
	expiry_ns: 4_102_444_800_000_000_000n,
	balance_domain: { ViciXp: null }
});

const order = (seriesId: string) => ({
	series_id: seriesId,
	order_id: `order-${seriesId}`,
	qty: 100n,
	side: { Sell: null },
	outcome_id: [],
	price: { timestamp: [], oracle_id: [], decimal: { value: 56n, decimals: 2 } },
	blocked_margin_usd: 5600n,
	balance_domain: { ViciXp: null }
});

const candle = {
	bucket_start_ns: 1n,
	open: { timestamp: [], oracle_id: [], decimal: { value: 50n, decimals: 2 } },
	high: { timestamp: [], oracle_id: [], decimal: { value: 60n, decimals: 2 } },
	low: { timestamp: [], oracle_id: [], decimal: { value: 40n, decimals: 2 } },
	close: { timestamp: [], oracle_id: [], decimal: { value: 55n, decimals: 2 } },
	volume: 10n,
	trade_count: 2n
};

interface EngineCalls {
	listSeries: number;
	listOrders: number;
	history: string[];
}

const installEngine = (): EngineCalls => {
	const calls: EngineCalls = { listSeries: 0, listOrders: 0, history: [] };

	const clearingActor = {
		list_settled_series: () => Promise.resolve({ items: [SETTLED], next_cursor: [] }),
		list_orders: () => {
			calls.listOrders++;

			// The Settlement-domain order on the open series is not part of its book.
			return Promise.resolve([
				...[OPEN, SETTLED, CATEGORICAL].map(order),
				{ ...order(OPEN), order_id: 'order-other-domain', balance_domain: { Settlement: null } }
			]);
		},
		list_series_traded_volumes: ({ series_ids }: { series_ids: string[] }) =>
			Promise.resolve(
				series_ids.map((series_id) => ({ series_id, volume: 12_345n, trade_count: 3n }))
			),
		get_series_price_history: ({ series_id }: { series_id: string }) => {
			calls.history.push(series_id);

			return Promise.resolve({ candles: series_id === OPEN ? [candle] : [] });
		}
	};

	const registryActor = {
		list_series_with: () => {
			calls.listSeries++;

			return Promise.resolve({
				items: [
					series(OPEN),
					series(SETTLED),
					series(CATEGORICAL, { Categorical: null }),
					series(QUIET)
				],
				next_cursor: []
			});
		}
	};

	restore = setEngineActorProvider({
		clearing: () => Promise.resolve(clearingActor as unknown as ClearingService),
		registry: () => Promise.resolve(registryActor as unknown as RegistryService)
	});

	return calls;
};

const read = (path: string, headers: Record<string, string> = {}): Promise<Response> =>
	app.handle(new Request(`http://localhost${path}`, { headers }));

interface LandingWire {
	series: { series_id: string }[];
	books: Record<string, Record<string, unknown>[]>;
	volumes: { series_id: string; volume: string }[];
	tags: Record<string, string[]>;
	translations: { seriesId: string; locale: string; title: string }[];
	history: { startNs: string; endNs: string; candles: Record<string, unknown[]> };
}

describe.if(dbAvailable)('GET /api/v1/landing', () => {
	beforeAll(async () => {
		await ensureMigrated();

		const ids = [OPEN, SETTLED, CATEGORICAL, QUIET];

		await query(`delete from market_translations where series_id = any($1)`, [ids]);
		await query(`delete from market_metadata where series_id = any($1)`, [ids]);
		await query(`insert into market_metadata (series_id, tags) values ($1, $2), ($3, $2)`, [
			OPEN,
			JSON.stringify(['bitcoin']),
			SETTLED
		]);
		await query(
			`insert into market_translations (series_id, locale, title)
			 values ($1, 'it', 'Titolo'), ($1, 'fr', 'Titre')`,
			[OPEN]
		);
	});

	test('answers the open Yes/No markets with what the landing renders, and nothing else', async () => {
		installEngine();

		const response = await read('/api/v1/landing?locales=it,en');

		expect(response.status).toBe(200);

		const body = (await response.json()) as LandingWire;

		expect(body.series.map(({ series_id }) => series_id).sort()).toEqual([OPEN, QUIET].sort());
		expect(Object.keys(body.books)).toEqual([OPEN]);
		expect(body.books[OPEN]).toEqual([
			{
				side: { Sell: null },
				outcome_id: [],
				price: { timestamp: [], oracle_id: [], decimal: { value: '56', decimals: 2 } },
				qty: '100'
			}
		]);
		expect(body.volumes.map(({ series_id }) => series_id).sort()).toEqual([OPEN, QUIET].sort());
		expect(body.tags).toEqual({ [OPEN]: ['bitcoin'] });
		expect(body.translations.map(({ locale, title }) => `${locale}:${title}`)).toEqual([
			'it:Titolo'
		]);
		expect(Object.keys(body.history.candles)).toEqual([OPEN]);
		expect(BigInt(body.history.endNs) - BigInt(body.history.startNs)).toBe(
			7n * 86_400_000_000_000n
		);
	});

	test('a second visitor is served from memory', async () => {
		const calls = installEngine();

		await read('/api/v1/landing?locales=it');
		await read('/api/v1/landing?locales=it');
		await read('/api/v1/landing?locales=fr');

		expect(calls.listSeries).toBe(1);
		expect(calls.listOrders).toBe(1);
		expect(calls.history.length).toBe(2);
	});

	test('rebuilds its body once a minute and its candles every five', async () => {
		const calls = installEngine();
		const start = Date.now();

		const settle = async (): Promise<void> => {
			for (let i = 0; i < 20; i++) {
				await Bun.sleep(5);
			}
		};

		try {
			await read('/api/v1/landing?locales=it');

			expect(calls.listOrders).toBe(1);
			expect(calls.history.length).toBe(2);

			// Inside the minute: served from memory, nothing rebuilt.
			setSystemTime(new Date(start + 30_000));
			await read('/api/v1/landing?locales=it');
			await settle();

			expect(calls.listOrders).toBe(1);

			// Past the minute: one rebuild behind the held body, candles still held.
			setSystemTime(new Date(start + 61_000));
			await read('/api/v1/landing?locales=it');
			await settle();

			expect(calls.listOrders).toBe(2);
			expect(calls.history.length).toBe(2);

			// Past five minutes: the candles are read again.
			setSystemTime(new Date(start + 5 * 60_000 + 2_000));
			await read('/api/v1/landing?locales=it');
			await settle();

			expect(calls.history.length).toBe(4);
		} finally {
			setSystemTime();
		}
	});

	test('is compressed for a caller that takes gzip', async () => {
		installEngine();

		const response = await read('/api/v1/landing?locales=it', { 'accept-encoding': 'gzip, br' });

		expect(response.headers.get('content-encoding')).toBe('gzip');

		const body = JSON.parse(
			gunzipSync(Buffer.from(await response.arrayBuffer())).toString('utf8')
		) as LandingWire;

		expect(body.series.length).toBe(2);
	});

	test('does not answer gzip to a caller that refuses it', async () => {
		installEngine();

		const response = await read('/api/v1/landing?locales=it', {
			'accept-encoding': 'gzip;q=0, identity'
		});

		expect(response.headers.get('content-encoding')).toBeNull();
		expect(((await response.json()) as LandingWire).series.length).toBe(2);
	});

	test('the same languages in another order share one body', async () => {
		const calls = installEngine();

		await read('/api/v1/landing?locales=it,en');
		await read('/api/v1/landing?locales=en,it');

		expect(calls.listSeries).toBe(1);
	});

	test('unknown languages are dropped, so they share the plain variant', async () => {
		const calls = installEngine();

		const body = (await (await read('/api/v1/landing?locales=xx,yy')).json()) as LandingWire;

		await read('/api/v1/landing');

		expect(body.translations).toEqual([]);
		expect(calls.listSeries).toBe(1);
	});

	test('is limited per caller', async () => {
		installEngine();

		const statuses: number[] = [];

		for (let i = 0; i < 121; i++) {
			statuses.push((await read('/api/v1/landing', { 'fly-client-ip': '203.0.113.77' })).status);
		}

		expect(statuses.slice(0, 120).every((status) => status === 200)).toBe(true);
		expect(statuses[120]).toBe(429);
	});
});
