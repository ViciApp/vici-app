// The test-only E2E stack (backend/e2e/): the boot guard that keeps it off
// anything but a disposable local environment, the fake engine's read-only
// contract, the seed of its catalog, and the email transport seam its outbox
// rides on.

import { isNullish, nonNullish, toNullable } from '@dfinity/utils';
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'bun:test';
import { fakeEngineActorProvider, fakeVxpLedgerProvider } from '../e2e/fake-engine';
import {
	E2E_ALL_SERIES,
	E2E_LIVE_SERIES,
	E2E_NO_BOOK_SERIES,
	E2E_OPEN_SERIES,
	E2E_SETTLED_SERIES,
	type E2eSeries
} from '../e2e/fixtures';
import { assertE2eEnvironment, e2eEnvironmentProblems } from '../e2e/guard';
import { seedCatalog } from '../e2e/seed';
import { query } from '../src/db/client';
import type { ClearingDid } from '../src/declarations';
import { sendEmail, setEmailTransport, type EmailMessage } from '../src/lib/email';
import { engineReaderIcIdentity } from '../src/lib/keys';
import { DAY_IN_MS, HOUR_IN_MS } from '../src/lib/time';
import { classificationMacros, MACRO_IDS, normalizeStoredTags } from '../src/markets/taxonomy';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const LOCAL_E2E_ENV = {
	NODE_ENV: 'test',
	VICI_E2E: '1',
	VXP_TREASURY_DISABLED: '1',
	DATABASE_URL: 'postgres://vici:vici@localhost:5432/vici',
	IC_HOST: 'http://127.0.0.1:9'
};

describe('E2E boot guard', () => {
	test('accepts a disposable local stack', () => {
		expect(e2eEnvironmentProblems(LOCAL_E2E_ENV)).toEqual([]);
		expect(() => assertE2eEnvironment(LOCAL_E2E_ENV)).not.toThrow();
	});

	test.each([
		['a production NODE_ENV', { NODE_ENV: 'production' }, 'NODE_ENV'],
		['a missing E2E flag', { VICI_E2E: undefined }, 'VICI_E2E'],
		['a live VXP treasury', { VXP_TREASURY_DISABLED: undefined }, 'VXP_TREASURY_DISABLED'],
		['a remote database', { DATABASE_URL: 'postgres://u:p@db.internal:5432/vici' }, 'DATABASE_URL'],
		['the mainnet IC host', { IC_HOST: undefined }, 'IC_HOST'],
		['a public IC host', { IC_HOST: 'https://icp-api.io' }, 'IC_HOST']
	])('refuses %s', (_label, override, variable) => {
		const source = { ...LOCAL_E2E_ENV, ...override };

		expect(e2eEnvironmentProblems(source).join(' ')).toContain(variable);
		expect(() => assertE2eEnvironment(source)).toThrow('Refusing to run the E2E stack');
	});
});

describe('fake engine', () => {
	const reader = engineReaderIcIdentity();

	test('serves the fixture catalog, tradeable filter included', async () => {
		const registry = await fakeEngineActorProvider.registry(reader, false);
		const all = await registry.list_series({ cursor: toNullable(), limit: toNullable() });
		const tradeable = await registry.list_series_with({
			strike: toNullable(),
			creator: toNullable(),
			payoff_type: toNullable(),
			payout_unit: toNullable(),
			tradeable_now: toNullable(true),
			pagination: toNullable(),
			underlying: toNullable(),
			only_unexpired: toNullable(),
			search_term: toNullable(),
			balance_domain: toNullable(),
			oracle_source: toNullable(),
			due: toNullable()
		});

		expect(all.items.map(({ series_id }) => series_id)).toEqual(
			E2E_ALL_SERIES.map(({ seriesId }) => seriesId)
		);
		// Neither the unreleased nor the settled series is tradeable.
		expect(tradeable.items.map(({ series_id }) => series_id)).toEqual(
			E2E_OPEN_SERIES.map(({ seriesId }) => seriesId)
		);
	});

	test('tags every series inside the taxonomy, every macro covered', () => {
		for (const { tags } of E2E_ALL_SERIES) {
			expect(normalizeStoredTags(tags)).toEqual(tags);
		}

		expect(new Set(E2E_ALL_SERIES.flatMap(({ tags }) => classificationMacros(tags)))).toEqual(
			new Set(MACRO_IDS)
		);
	});

	const percentOf = ({ decimal }: ClearingDid.Price): number =>
		Number(decimal.value) / 10 ** (decimal.decimals - 2);

	test('rests a two-sided book on every priced series, centred on its price', async () => {
		const clearing = await fakeEngineActorProvider.clearing(reader, false);
		const every = await clearing.list_orders({ series_id: toNullable() });

		for (const { seriesId, yesPercent } of E2E_ALL_SERIES) {
			const book = await clearing.list_orders({ series_id: toNullable(seriesId) });

			expect(every.filter((order) => order.series_id === seriesId)).toEqual(book);

			const bids = book.filter(({ side }) => 'Buy' in side).map(({ price }) => percentOf(price));
			const asks = book.filter(({ side }) => 'Sell' in side).map(({ price }) => percentOf(price));

			if (isNullish(yesPercent)) {
				expect(book).toEqual([]);
			} else {
				expect((Math.max(...bids) + Math.min(...asks)) / 2).toBe(yesPercent);
			}
		}

		expect(E2E_NO_BOOK_SERIES.yesPercent).toBeUndefined();
		// The book belongs to the fixture creator, never to an account.
		expect(await clearing.get_orders()).toEqual([]);
	});

	const historyOf = async ({
		seriesId,
		interval,
		startMs
	}: {
		seriesId: string;
		interval: ClearingDid.PriceHistoryInterval;
		startMs?: number;
	}): Promise<ClearingDid.SeriesPriceCandle[]> => {
		const clearing = await fakeEngineActorProvider.clearing(reader, false);
		const { candles } = await clearing.get_series_price_history({
			series_id: seriesId,
			interval,
			start_time: toNullable(isNullish(startMs) ? undefined : BigInt(startMs) * BigInt(1_000_000)),
			end_time: toNullable()
		});

		return candles;
	};

	const closeAt = ({
		candles,
		atMs
	}: {
		candles: ClearingDid.SeriesPriceCandle[];
		atMs: number;
	}): number | undefined => {
		const atNs = BigInt(atMs) * BigInt(1_000_000);
		const close = candles.filter(({ bucket_start_ns }) => bucket_start_ns <= atNs).at(-1)?.close;

		return isNullish(close) ? undefined : percentOf(close);
	};

	test('draws a week of hourly candles ending on the price, a day ago at its day-ago price', async () => {
		const now = Date.now();

		for (const { seriesId, history, yesPercent } of E2E_ALL_SERIES) {
			const candles = await historyOf({
				seriesId,
				interval: { Hour: null },
				startMs: now - 7 * DAY_IN_MS
			});

			if (isNullish(history)) {
				expect(candles).toEqual([]);
			} else {
				expect(candles.length).toBeGreaterThanOrEqual(7 * 24);
				expect(closeAt({ candles, atMs: now - DAY_IN_MS })).toBe(history.dayAgoPercent);
				expect(candles.at(-1)?.close).toEqual(
					expect.objectContaining({ decimal: { value: BigInt(yesPercent ?? 0), decimals: 2 } })
				);
			}
		}
	});

	test('honours the window and buckets by day on request', async () => {
		const seriesId = E2E_OPEN_SERIES.find(({ history }) => nonNullish(history))?.seriesId ?? '';
		const now = Date.now();
		const recent = await historyOf({
			seriesId,
			interval: { Hour: null },
			startMs: now - 2 * HOUR_IN_MS
		});
		const daily = await historyOf({ seriesId, interval: { Day: null } });

		expect(recent.length).toBeLessThanOrEqual(3);
		expect(daily.length).toBeGreaterThanOrEqual(7);
		expect(daily.length).toBeLessThanOrEqual(8);
		expect(daily.at(-1)?.close).toEqual(recent.at(-1)?.close);
		expect(daily.reduce((sum, { trade_count }) => sum + trade_count, BigInt(0))).toBe(
			BigInt(7 * 24 + 1)
		);
	});

	test('answers traded volumes for every requested id, unknown ones at zero', async () => {
		const clearing = await fakeEngineActorProvider.clearing(reader, false);
		const scale = BigInt(10) ** BigInt(await clearing.get_usd_decimals());
		const ids = [...E2E_ALL_SERIES.map(({ seriesId }) => seriesId), 'e2e-series-unknown'];
		const volumes = await clearing.list_series_traded_volumes({ series_ids: ids });

		expect(volumes.map(({ series_id, volume }) => ({ series_id, volume }))).toEqual(
			ids.map((seriesId) => ({
				series_id: seriesId,
				volume:
					BigInt(E2E_ALL_SERIES.find((series) => series.seriesId === seriesId)?.volume ?? 0) * scale
			}))
		);
	});

	test('reads every account as the never-deposited one', async () => {
		const clearing = await fakeEngineActorProvider.clearing(reader, true);

		expect(await clearing.get_account_state_query()).toEqual({
			Err: { NoAccountStateFound: null }
		});
	});

	test('answers the bulk settlement read for the settled fixture only', async () => {
		const clearing = await fakeEngineActorProvider.clearing(reader, false);
		const live = E2E_LIVE_SERIES[0]?.seriesId ?? '';
		const settled = E2E_SETTLED_SERIES.seriesId;

		const statuses = await clearing.list_series_settlement_statuses({
			series_ids: [live, settled]
		});

		expect(statuses.map(({ series_id }) => series_id)).toEqual([live, settled]);
		expect(statuses[0]?.status).toEqual([]);
		expect(statuses[1]?.status[0]?.series_id).toBe(settled);
	});

	test('rejects every method it does not serve, writes included', async () => {
		const clearing = await fakeEngineActorProvider.clearing(reader, true);

		await expect(clearing.cancel_limit_order({ order_id: 'o-1' })).rejects.toThrow(
			'cancel_limit_order is not served in the E2E stack'
		);
	});

	test('never transfers VXP', async () => {
		const ledger = await fakeVxpLedgerProvider();

		await expect(
			ledger.transfer({ to: { owner: reader.getPrincipal(), subaccount: [] }, amount: BigInt(1) })
		).rejects.toThrow('transfers are disabled');
	});
});

describe.if(dbAvailable)('E2E catalog seed', () => {
	// Collision-free copies of the fixture: the test database is shared and
	// never reset, and the E2E stack may seed the real ids into it.
	const run = crypto.randomUUID().slice(0, 8);
	const series: E2eSeries[] = E2E_ALL_SERIES.map((fixture) => ({
		...fixture,
		seriesId: `${fixture.seriesId}-seed-${run}`
	}));
	const seriesIds = series.map(({ seriesId }) => seriesId);

	const stored = async (): Promise<unknown[]> => [
		...(await query(
			`select series_id, tags from market_metadata where series_id = any($1) order by series_id`,
			[seriesIds]
		)),
		...(await query(
			`select series_id, locale, title, description, resolution from market_translations
			 where series_id = any($1) order by series_id, locale`,
			[seriesIds]
		)),
		...(await query(
			`select tag, series_id from market_tag_index where series_id = any($1) order by tag, series_id`,
			[seriesIds]
		))
	];

	beforeAll(async () => {
		await ensureMigrated();
	});

	afterAll(async () => {
		for (const table of ['market_tag_index', 'market_translations', 'market_metadata']) {
			await query(`delete from ${table} where series_id = any($1)`, [seriesIds]);
		}
	});

	test("writes every series' tags and translations, and a second run changes nothing", async () => {
		const admin = { id: await createTestUser('admin'), role: 'admin' as const };

		await seedCatalog({ admin, series });

		const first = await stored();

		await seedCatalog({ admin, series });

		expect(await stored()).toEqual(first);

		const tags = await query<{ series_id: string; tags: string[] }>(
			`select series_id, tags from market_metadata where series_id = any($1)`,
			[seriesIds]
		);
		const translations = await query<{ series_id: string; locale: string; title: string }>(
			`select series_id, locale, title from market_translations where series_id = any($1)`,
			[seriesIds]
		);

		expect(new Map(tags.map((row) => [row.series_id, row.tags]))).toEqual(
			new Map(series.map(({ seriesId, tags: fixtureTags }) => [seriesId, fixtureTags]))
		);
		expect(
			translations.map(({ series_id, locale, title }) => ({ series_id, locale, title }))
		).toEqual(
			expect.arrayContaining(
				series.flatMap(({ seriesId, translations: byLocale = {} }) =>
					Object.entries(byLocale).map(([locale, { title }]) => ({
						series_id: seriesId,
						locale,
						title
					}))
				)
			)
		);
	});
});

describe('email transport seam', () => {
	let restore: (() => void) | undefined;

	afterEach(() => {
		restore?.();
		restore = undefined;
	});

	test('routes every message through the installed transport', async () => {
		const sent: EmailMessage[] = [];
		const message = { to: 'a@vici-e2e.test', subject: 's', text: 't', html: '<p>t</p>' };

		restore = setEmailTransport((next) => {
			sent.push(next);

			return Promise.resolve();
		});

		await sendEmail(message);

		expect(sent).toEqual([message]);
	});
});
