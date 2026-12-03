import { getLanding } from '#lib/api-client/client.ts';
import { LANDING_READ_REUSE_MS } from '#lib/constants/landing.constants.ts';
import { balanceDomain } from '#lib/derived/balance-domain.derived.ts';
import { bookFields, scaleVolumeToTokenBase } from '#lib/services/market.services.ts';
import {
	seed as seedTranslations,
	translationLocales
} from '#lib/stores/market-translations.store.ts';
import type { LandingRead } from '#lib/types/landing.ts';
import type { Market } from '#lib/types/market.ts';
import { filterByPlaygroundExpandedDomain } from '#lib/utils/balance-domain.utils.ts';
import { cacheMarketPrices } from '#lib/utils/market-price-cache.utils.ts';
import { mapMarketData } from '#lib/utils/market.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';
import { get } from 'svelte/store';

/** What the landing shows, out of its one read. */
export interface LandingSnapshot {
	/** The open Yes/No markets of the visitor's domain, priced and with their volume. */
	markets: Market[];
	tags: Record<string, string[]>;
	history: LandingRead['history'];
}

const toMarkets = ({ series, books, volumes }: LandingRead): Market[] => {
	const volumeById = new Map(volumes.map(({ series_id, volume }) => [series_id, volume]));

	const markets = series
		.map((entry) => {
			const market = mapMarketData({
				series: entry,
				status: 'Open',
				...bookFields(books[entry.series_id] ?? [])
			});
			const usdBaseVolume = volumeById.get(entry.series_id);

			return isNullish(market) || isNullish(usdBaseVolume)
				? market
				: {
						...market,
						totalVolume: scaleVolumeToTokenBase({
							usdBaseVolume,
							tokenDecimals: market.token.decimals
						})
					};
		})
		.filter(nonNullish);

	// Last-known prices for the next cold paint of any market list.
	cacheMarketPrices(
		markets.flatMap(({ id, yesProbability }) =>
			nonNullish(yesProbability) ? [{ id, yesProbability }] : []
		)
	);

	return filterByPlaygroundExpandedDomain({ items: markets, targetDomain: get(balanceDomain) });
};

const readLanding = async (locales: readonly string[]): Promise<LandingSnapshot> => {
	const read = await getLanding(locales);

	seedTranslations({
		seriesIds: read.series.map(({ series_id }) => series_id),
		locales,
		docs: read.translations
	});

	return { markets: toMarkets(read), tags: read.tags, history: read.history };
};

let held: { locales: string; atMs: number; snapshot: LandingSnapshot } | undefined;
let pending: { locales: string; read: Promise<LandingSnapshot> } | undefined;

/**
 * The landing's data, from its one public read. The deck and Markets both ask
 * for it on their own refreshes: a read already on its way, or one younger
 * than {@link LANDING_READ_REUSE_MS} in the same languages, answers both, so a
 * visit costs one request per refresh window and the API serves it from
 * memory. The translations it brings are seeded into the shared overlay.
 */
export const loadLanding = async (): Promise<LandingSnapshot> => {
	const locales = translationLocales();
	const key = locales.join(',');

	if (nonNullish(held) && held.locales === key && Date.now() - held.atMs < LANDING_READ_REUSE_MS) {
		return held.snapshot;
	}

	if (nonNullish(pending) && pending.locales === key) {
		return await pending.read;
	}

	const read = readLanding(locales).then((snapshot) => {
		held = { locales: key, atMs: Date.now(), snapshot };

		return snapshot;
	});

	pending = { locales: key, read };

	try {
		return await read;
	} finally {
		if (pending?.read === read) {
			pending = undefined;
		}
	}
};
