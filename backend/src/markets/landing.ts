// The public landing's whole read in one payload: the open Yes/No markets with
// their books, volumes, tags, titles in the visitor's languages and the last
// week of prices. Every visitor asks for the same thing, so it is built from
// the shared engine and database reads and served from memory.

import { isNullish } from '@dfinity/utils';
import type { ClearingDid, RegistryDid } from '../../../declarations';
import { cachedWhileRefreshing } from '../engine/cache';
import * as clearing from '../engine/clearing';
import * as registry from '../engine/registry';
import { toJson } from '../engine/serialize';
import { logger } from '../lib/logger';
import { DAY_IN_MS, MINUTE_IN_MS } from '../lib/time';
import { isRegisteredLocale } from './locales';
import { listMarketMetadata } from './metadata';
import { normalizeStoredTags } from './taxonomy';
import { listMarketTranslationsForLocales, type MarketTranslation } from './translations';

/** Most languages one read resolves a title through: the visitor's locale and
 * its fallbacks, which never run longer than this. */
const MAX_LANDING_LOCALES = 4;

/** How far back the price history reaches: the rows' 24h move and the deck's
 * day both come out of this week of hourly candles. */
const LANDING_HISTORY_DAYS = 7;

/** A week chart and a 24h move do not need the books' freshness, and each
 * rebuild reads one history per open market. */
const LANDING_HISTORY_TTL_MS = 5 * MINUTE_IN_MS;

/** How often the whole landing body is rebuilt behind the held one. Each
 * rebuild decodes every open order in the engine and compresses the result:
 * on a single shared vCPU, every 15 s kept the process busy enough to stall
 * the rest of the API. A landing's prices a minute old are fine. */
const LANDING_BODY_TTL_MS = MINUTE_IN_MS;

/** History reads one rebuild runs at once, so a large open set does not open
 * a canister query per market in the same instant. */
const HISTORY_READS_AT_ONCE = 16;

/** The clearing traded-volumes read takes at most this many series per call. */
const VOLUMES_CHUNK_SIZE = 100;

/** The translations read takes at most this many series per call. */
const TRANSLATIONS_CHUNK_SIZE = 200;

const NS_PER_MS = 1_000_000n;

/** What pricing a market needs from a resting order: its side, outcome,
 * price and size. Owner, ids and margin stay out of a public payload. */
type LandingBookOrder = Pick<ClearingDid.LimitOrder, 'side' | 'outcome_id' | 'price' | 'qty'>;

interface LandingHistory {
	startNs: bigint;
	endNs: bigint;
	/** Hourly candles per series; a series with no trade in the window is absent. */
	candles: Record<string, ClearingDid.SeriesPriceCandle[]>;
}

const chunks = <T>({ items, size }: { items: T[]; size: number }): T[][] =>
	Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
		items.slice(index * size, (index + 1) * size)
	);

/** Open for trading and not settled, Yes/No only: the markets the landing can
 * offer a call on. */
const listOpenBinarySeries = async (): Promise<RegistryDid.Series[]> => {
	const [tradeable, settled] = await Promise.all([
		registry.listTradeableSeries(),
		clearing.listSettledSeries()
	]);
	const settledIds = new Set(settled);

	return tradeable.filter(
		({ series_id, payoff_type }) => 'Binary' in payoff_type && !settledIds.has(series_id)
	);
};

const domainKey = (domain: ClearingDid.BalanceDomain): string | undefined => Object.keys(domain)[0];

/** Each open series' book, holding only the orders in the series' own balance
 * domain, as the app prices a market: an order resting in another domain
 * never moves its price or sizes. */
const booksOf = async (
	series: RegistryDid.Series[]
): Promise<Record<string, LandingBookOrder[]>> => {
	const domainById = new Map(
		series.map(({ series_id, balance_domain }) => [series_id, domainKey(balance_domain)])
	);
	// One read of every book, shared with the per-series book route's cache.
	const orders = await clearing.listSeriesOrders({});

	return orders
		.filter(
			({ series_id, balance_domain }) =>
				domainById.has(series_id) && domainById.get(series_id) === domainKey(balance_domain)
		)
		.reduce<Record<string, LandingBookOrder[]>>(
			(acc, { series_id, side, outcome_id, price, qty }) => {
				(acc[series_id] ??= []).push({ side, outcome_id, price, qty });

				return acc;
			},
			{}
		);
};

const volumesOf = async (seriesIds: string[]): Promise<ClearingDid.SeriesTradedVolume[]> =>
	(
		await Promise.all(
			chunks({ items: seriesIds, size: VOLUMES_CHUNK_SIZE }).map(clearing.listSeriesTradedVolumes)
		)
	).flat();

const tagsOf = async (seriesIds: Set<string>): Promise<Record<string, string[]>> =>
	(await listMarketMetadata()).reduce<Record<string, string[]>>((acc, { seriesId, tags }) => {
		const normalized = normalizeStoredTags(tags);

		if (seriesIds.has(seriesId) && normalized.length > 0) {
			acc[seriesId] = normalized;
		}

		return acc;
	}, {});

const translationsOf = async ({
	seriesIds,
	locales
}: {
	seriesIds: string[];
	locales: string[];
}): Promise<MarketTranslation[]> =>
	(
		await Promise.all(
			chunks({ items: seriesIds, size: TRANSLATIONS_CHUNK_SIZE }).map((ids) =>
				listMarketTranslationsForLocales({ seriesIds: ids, locales })
			)
		)
	).flat();

const loadHistory = async (seriesIds: string[]): Promise<LandingHistory> => {
	const endNs = BigInt(Date.now()) * NS_PER_MS;
	const startNs = endNs - BigInt(LANDING_HISTORY_DAYS * DAY_IN_MS) * NS_PER_MS;
	const candles: Record<string, ClearingDid.SeriesPriceCandle[]> = {};

	for (const batch of chunks({ items: seriesIds, size: HISTORY_READS_AT_ONCE })) {
		await Promise.all(
			batch.map(async (seriesId) => {
				// One unreadable history costs only its own line, never the landing.
				const read = await clearing
					.getSeriesPriceHistory({ seriesId, interval: { Hour: null }, startTimeNs: startNs })
					.catch((err: unknown) => {
						logger.warn(`landing history of ${seriesId} unreadable:`, err);

						return [];
					});

				if (read.length > 0) {
					candles[seriesId] = read;
				}
			})
		);
	}

	return { startNs, endNs, candles };
};

/** The open set's week of prices, rebuilt every five minutes for every visitor. A
 * market that opened since the last rebuild has no trades worth a line yet. */
const historyOf = (seriesIds: string[]): Promise<LandingHistory> =>
	cachedWhileRefreshing({
		key: 'landing:history',
		ttlMs: LANDING_HISTORY_TTL_MS,
		load: () => loadHistory(seriesIds)
	});

/** The visitor's languages, as far as the registry knows them, as a sorted
 * set: unknown ids are dropped and the order is not kept (the payload does not
 * depend on it), so neither can multiply the cached variants. */
export const landingLocales = (raw: string | undefined): string[] =>
	[...new Set((raw ?? '').split(',').map((locale) => locale.trim()))]
		.filter(isRegisteredLocale)
		.slice(0, MAX_LANDING_LOCALES)
		.sort();

const buildLandingPayload = async (locales: string[]): Promise<unknown> => {
	const series = await listOpenBinarySeries();
	const seriesIds = series.map(({ series_id }) => series_id);
	const idSet = new Set(seriesIds);

	const [books, volumes, tags, translations, history] = await Promise.all([
		booksOf(series),
		volumesOf(seriesIds),
		tagsOf(idSet),
		translationsOf({ seriesIds, locales }),
		historyOf(seriesIds)
	]);

	// The history may be up to a minute older than the open set: keep only the
	// series still open. One opened since has no line until the next rebuild.
	const candles = Object.fromEntries(
		Object.entries(history.candles).filter(([seriesId]) => idSet.has(seriesId))
	);

	return toJson({ series, books, volumes, tags, translations, history: { ...history, candles } });
};

export interface LandingBody {
	json: string;
	gzip: Uint8Array<ArrayBuffer>;
}

/** The landing payload for a set of languages, serialized and compressed once
 * per freshness window and shared by every visitor who reads in them. Past the
 * window the held body still answers while one rebuild runs behind it. */
export const getLandingBody = (locales: string[]): Promise<LandingBody> =>
	cachedWhileRefreshing({
		key: `landing:body:${locales.join(',')}`,
		ttlMs: LANDING_BODY_TTL_MS,
		load: async () => {
			const json = JSON.stringify(await buildLandingPayload(locales));

			return { json, gzip: Bun.gzipSync(json) };
		}
	});

/** Whether the caller takes gzip: listed, and not refused with `q=0`. */
export const acceptsGzip = (request: Request): boolean =>
	(request.headers.get('accept-encoding') ?? '').split(',').some((entry) => {
		const [coding, ...params] = entry.split(';').map((part) => part.trim().toLowerCase());
		const quality = params.find((param) => param.startsWith('q='));

		return coding === 'gzip' && (isNullish(quality) || Number(quality.slice(2)) > 0);
	});
