import {
	LANDING_SEARCH_HIDE_AFTER_PX,
	LANDING_SEARCH_SHOW_AFTER_PX,
	LANDING_SEARCH_SHOWN_NEAR_TOP_PX
} from '#lib/constants/landing-markets.constants.ts';
import { MILLISECOND_IN_NANOSECONDS } from '#lib/constants/time.constants.ts';
import type { LandingMarketsHistory } from '#lib/types/landing-markets.ts';
import type { LandingRead } from '#lib/types/landing.ts';
import type { Market } from '#lib/types/market.ts';
import { probabilityToPercent } from '#lib/utils/format.utils.ts';
import {
	deriveMarketPriceSeries,
	priceHistoryPeriodNs
} from '#lib/utils/market-price-history.utils.ts';
import { filterRevealedMarkets } from '#lib/utils/market-reveal.utils.ts';
import { priceChartYFraction, type PriceChartScale } from '#lib/utils/price-chart.utils.ts';
import { isNullish, nonNullish, notEmptyString } from '@dfinity/utils';

/**
 * Selection, ordering and search for the landing Markets view
 * (`landing/LandingMarkets`). Pure: the component feeds it the market set
 * from the landing's one read (`loadLanding`).
 */

/**
 * Markets a visitor can call right now: open, released (see
 * `market-reveal.utils`) and not past their expiry.
 */
export const callableMarkets = ({
	markets,
	nowMs
}: {
	markets: Market[];
	nowMs: number;
}): Market[] =>
	filterRevealedMarkets({ markets, now: nowMs }).filter(
		({ status, expiryDate }) => status === 'Open' && Number(expiryDate) > nowMs
	);

/** Soonest to settle first; the id keeps equal expiries in a stable order. */
// eslint-disable-next-line local-rules/prefer-object-params -- Array.sort comparators take two positional args by contract
export const compareBySoonest = (a: Market, b: Market): number => {
	if (a.expiryDate !== b.expiryDate) {
		return a.expiryDate < b.expiryDate ? -1 : 1;
	}

	return a.id.localeCompare(b.id);
};

/**
 * The "Trending" market: the most traded callable market, the same volume
 * signal as the app's Trending rail. Ties (a fresh catalog, or a read that
 * carries no volume) fall to the one settling soonest.
 */
export const pickTrendingMarket = (markets: Market[]): Market | undefined =>
	[...markets].sort((a, b) => {
		if (a.totalVolume !== b.totalVolume) {
			return a.totalVolume > b.totalVolume ? -1 : 1;
		}

		return compareBySoonest(a, b);
	})[0];

/** Lower-cased, accent-folded, whitespace-collapsed text for matching. */
export const normalizeSearchText = (text: string): string =>
	text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.trim();

/**
 * Whether any of a market's searchable texts (title, original title,
 * category names) contains the query. An empty query matches everything.
 */
export const matchesSearchQuery = ({
	texts,
	query
}: {
	texts: string[];
	query: string;
}): boolean => {
	const needle = normalizeSearchText(query);

	if (!notEmptyString(needle)) {
		return true;
	}

	return texts.some((text) => normalizeSearchText(text).includes(needle));
};

/**
 * Whole YES / NO percentages that always sum to 100, or `undefined` while the
 * price is unknown (never a made-up 50 / 50).
 */
export const sidePercents = (
	yesProbability: number | undefined
): { yes: number; no: number } | undefined => {
	if (isNullish(yesProbability)) {
		return;
	}

	const yes = probabilityToPercent(yesProbability);

	return { yes, no: 100 - yes };
};

/**
 * When a market settles relative to now, as the board's sections: this
 * calendar year, the first quarter of next year, the rest of next year, or
 * later. Year boundaries are the visitor's own (local time).
 */
export type SettleGroup =
	| { key: 'this_year' }
	| { key: 'early_next'; year: number }
	| { key: 'later_next'; year: number }
	| { key: 'beyond'; year: number };

const SETTLE_GROUP_ORDER: SettleGroup['key'][] = [
	'this_year',
	'early_next',
	'later_next',
	'beyond'
];
// Month index (0-based) the first quarter ends before.
const FIRST_QUARTER_END_MONTH = 3;

export const settleGroupOf = ({
	expiryMs,
	nowMs
}: {
	expiryMs: number;
	nowMs: number;
}): SettleGroup => {
	const nextYear = new Date(nowMs).getFullYear() + 1;

	if (expiryMs < new Date(nextYear, 0, 1).getTime()) {
		return { key: 'this_year' };
	}

	if (expiryMs < new Date(nextYear, FIRST_QUARTER_END_MONTH, 1).getTime()) {
		return { key: 'early_next', year: nextYear };
	}

	if (expiryMs < new Date(nextYear + 1, 0, 1).getTime()) {
		return { key: 'later_next', year: nextYear };
	}

	return { key: 'beyond', year: nextYear + 1 };
};

/** The board's sections in time order, each soonest first; empty sections are left out. */
export const groupBySettlement = ({
	markets,
	nowMs
}: {
	markets: Market[];
	nowMs: number;
}): { group: SettleGroup; markets: Market[] }[] => {
	const sections: Partial<Record<SettleGroup['key'], { group: SettleGroup; markets: Market[] }>> =
		{};

	[...markets].sort(compareBySoonest).forEach((market) => {
		const group = settleGroupOf({ expiryMs: Number(market.expiryDate), nowMs });
		const section = sections[group.key] ?? { group, markets: [] };

		section.markets.push(market);
		sections[group.key] = section;
	});

	return SETTLE_GROUP_ORDER.map((key) => sections[key]).filter(nonNullish);
};

/**
 * "Moving now": the markets that moved in the last 24 hours, biggest move
 * first. One with no trade in its history window (`undefined`) or no move is
 * left out, so the result can be empty.
 */
export const pickMovers = <T extends { move?: number }>({
	candidates,
	limit
}: {
	candidates: T[];
	limit: number;
}): T[] =>
	candidates
		.filter(({ move }) => nonNullish(move) && move !== 0)
		.sort((a, b) => Math.abs(b.move ?? 0) - Math.abs(a.move ?? 0))
		.slice(0, limit);

// A label sits above its point unless that would leave the plot (within
// this much of the top) or cross the line climbing away from it; within this
// much of the bottom it goes above whatever the line does.
const LEAD_LABEL_EDGE_PERCENT = 18;
// The 50% label is left out when it would touch the start label.
const LEAD_LABEL_GAP_PERCENT = 16;
const EVEN_ODDS_PERCENT = 50;

/** A reference label of the lead chart: its height from the top of the plot, in percent, and its side. */
export interface LeadChartLabel {
	topPercent: number;
	above: boolean;
}

/**
 * The lead chart's references: the first value on its dashed opening line,
 * the last one at the dot, and the even-odds line when 50% is in range and
 * clear of the first label. `values` has at least two points.
 */
export const leadChartLabels = ({
	values,
	scale
}: {
	values: number[];
	scale: PriceChartScale;
}): { start: LeadChartLabel; end: LeadChartLabel; evenPercent?: number } => {
	const topOf = (value: number): number => priceChartYFraction({ value, scale }) * 100;

	const label = ({ value, next }: { value: number; next: number }): LeadChartLabel => {
		const topPercent = topOf(value);

		return {
			topPercent,
			above:
				topPercent > LEAD_LABEL_EDGE_PERCENT &&
				(next <= value || topPercent > 100 - LEAD_LABEL_EDGE_PERCENT)
		};
	};

	const start = label({ value: values[0], next: values[1] });
	const end = label({ value: values[values.length - 1], next: values[values.length - 2] });
	const evenPercent =
		scale.lo < EVEN_ODDS_PERCENT &&
		scale.hi > EVEN_ODDS_PERCENT &&
		Math.abs(topOf(EVEN_ODDS_PERCENT) - start.topPercent) > LEAD_LABEL_GAP_PERCENT
			? topOf(EVEN_ODDS_PERCENT)
			: undefined;

	return { start, end, evenPercent };
};

/** Catalog key of a side's name ("Yes" / "No"). */
export const SIDE_LABEL_KEYS = {
	yes: 'outcome.yes',
	no: 'outcome.no'
} as const;

/**
 * A series' price over `period` out of the read's week, shaped like a history
 * read of that period: a series with no trade in it has an empty line, as the
 * engine answers. A period longer than the week is not in the read.
 */
export const landingPriceHistory = ({
	history: { startNs, endNs, candles },
	seriesId,
	period
}: {
	history: LandingRead['history'];
	seriesId: string;
	period: '1d' | '7d';
}): LandingMarketsHistory => {
	const fromNs = endNs - priceHistoryPeriodNs(period);
	const windowStartNs = fromNs > startNs ? fromNs : startNs;
	const { yes, xs } = deriveMarketPriceSeries({
		candles: (candles[seriesId] ?? []).filter(
			({ bucket_start_ns }) => bucket_start_ns >= windowStartNs
		),
		windowStartNs,
		windowEndNs: endNs
	});

	return {
		yes,
		xs,
		windowStartMs: Number(windowStartNs / MILLISECOND_IN_NANOSECONDS),
		windowEndMs: Number(endNs / MILLISECOND_IN_NANOSECONDS)
	};
};

/** Where the phone's search bar stands as the list scrolls. */
export interface LandingSearchScroll {
	hidden: boolean;
	/** The list's last scroll position. */
	lastY: number;
	/** How far the list has moved in the current direction (down positive). */
	run: number;
}

export const LANDING_SEARCH_SCROLL_START: LandingSearchScroll = { hidden: false, lastY: 0, run: 0 };

/**
 * The phone's search bar after the list scrolled to `y`: it hides once the
 * list has gone down far enough in one go and returns on a short scroll up.
 * It stays when `pinned` (wide screens, a focused field, a field holding
 * text) and near the top of the list.
 */
export const nextLandingSearchScroll = ({
	state,
	y,
	pinned
}: {
	state: LandingSearchScroll;
	y: number;
	pinned: boolean;
}): LandingSearchScroll => {
	const dy = y - state.lastY;

	if (pinned || y < LANDING_SEARCH_SHOWN_NEAR_TOP_PX) {
		return { hidden: false, lastY: y, run: 0 };
	}

	const run = dy > 0 !== state.run > 0 ? dy : state.run + dy;

	if (run > LANDING_SEARCH_HIDE_AFTER_PX) {
		return { hidden: true, lastY: y, run };
	}

	if (run < -LANDING_SEARCH_SHOW_AFTER_PX) {
		return { hidden: false, lastY: y, run };
	}

	return { ...state, lastY: y, run };
};
