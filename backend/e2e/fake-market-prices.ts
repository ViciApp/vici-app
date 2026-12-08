// The fake clearing's market data, drawn from fixtures.ts: the resting books
// of the priced series, their week of hourly candles and their traded
// volumes. Kept apart from the actors in fake-engine.ts, which serve it.
//
//   - a priced series' book is two levels a side around its fixture price,
//     owned by the fixture creator, so it prices at exactly that and no
//     account's own orders ever include it;
//   - candles are drawn relative to the clock of the read, so the week and
//     the 24-hour move never age out.

import { fromNullable, isNullish, toNullable } from '@dfinity/utils';
import { Principal } from '@icp-sdk/core/principal';
import type { ClearingDid } from '../src/declarations';
import { ZERO } from '../src/lib/constants';
import {
	E2E_ALL_SERIES,
	E2E_CREATOR_PRINCIPAL,
	type E2eSeries,
	type E2eSeriesHistory
} from './fixtures';

const NS_PER_MS = BigInt(1_000_000);

const HOUR_NS = BigInt(3_600_000) * NS_PER_MS;

const DAY_NS = BigInt(24) * HOUR_NS;

const VICI_XP: ClearingDid.BalanceDomain = { ViciXp: null };

/** Clearing's USD base-unit decimals (`get_usd_decimals`), the scale of its
 * traded volumes. */
export const FAKE_USD_DECIMALS = 4;

export const nowNs = (): bigint => BigInt(Date.now()) * NS_PER_MS;

const percentPrice = (percent: number): ClearingDid.Price => ({
	timestamp: toNullable(),
	oracle_id: toNullable(),
	decimal: { value: BigInt(percent), decimals: 2 }
});

/** Distance from the fixture price, in points, and size of each resting level. */
const BOOK_LEVELS = [
	{ offset: 1, qty: BigInt(400) },
	{ offset: 3, qty: BigInt(900) }
];

const bookOf = ({ seriesId, yesPercent }: E2eSeries): ClearingDid.LimitOrder[] =>
	isNullish(yesPercent)
		? []
		: BOOK_LEVELS.flatMap(({ offset, qty }) =>
				(
					[
						['bid', { Buy: null }, yesPercent - offset],
						['ask', { Sell: null }, yesPercent + offset]
					] as const
				).map(([kind, side, percent]) => ({
					order_id: `${seriesId}:${kind}:${offset}`,
					series_id: seriesId,
					creator: Principal.fromText(E2E_CREATOR_PRINCIPAL),
					side,
					vetted_by_rules: toNullable(),
					outcome_id: toNullable(),
					price: percentPrice(percent),
					qty,
					blocked_margin_usd: ZERO,
					balance_domain: VICI_XP
				}))
			);

/** Every resting order in the fake clearing, fixed for the life of the process. */
export const FAKE_ORDERS = E2E_ALL_SERIES.flatMap(bookOf);

/** Hours before the read at which the fixture path sits at its day-ago price:
 * it holds there across the 24-hour mark, whichever hourly bucket a surface
 * reads the day-old price from. */
const DAY_AGO_HOLD_FROM_HOURS = 36;
const DAY_AGO_HOLD_TO_HOURS = 20;
const WEEK_HOURS = 7 * 24;

const between = ({ from, to, share }: { from: number; to: number; share: number }): number =>
	Math.round(from + (to - from) * share);

/** The fixture price `hoursAgo` hours before the read, whole percent. */
const pathPercent = ({
	history: { weekAgoPercent, dayAgoPercent },
	yesPercent,
	hoursAgo
}: {
	history: E2eSeriesHistory;
	yesPercent: number;
	hoursAgo: number;
}): number => {
	if (hoursAgo >= DAY_AGO_HOLD_FROM_HOURS) {
		return between({
			from: weekAgoPercent,
			to: dayAgoPercent,
			share: (WEEK_HOURS - hoursAgo) / (WEEK_HOURS - DAY_AGO_HOLD_FROM_HOURS)
		});
	}

	if (hoursAgo >= DAY_AGO_HOLD_TO_HOURS) {
		return dayAgoPercent;
	}

	return between({
		from: dayAgoPercent,
		to: yesPercent,
		share: (DAY_AGO_HOLD_TO_HOURS - hoursAgo) / DAY_AGO_HOLD_TO_HOURS
	});
};

/** One trade a bucket, of this many contracts. */
const CANDLE_QTY = BigInt(25);

const candle = ({
	bucketStartNs,
	open,
	close
}: {
	bucketStartNs: bigint;
	open: number;
	close: number;
}): ClearingDid.SeriesPriceCandle => ({
	bucket_start_ns: bucketStartNs,
	open: percentPrice(open),
	close: percentPrice(close),
	high: percentPrice(Math.max(open, close)),
	low: percentPrice(Math.min(open, close)),
	volume: CANDLE_QTY,
	trade_count: BigInt(1)
});

/** The last week of hourly candles of a series with a history, oldest first. */
const hourlyCandles = (seriesId: string): ClearingDid.SeriesPriceCandle[] => {
	const fixture = E2E_ALL_SERIES.find((series) => series.seriesId === seriesId);

	if (isNullish(fixture?.history) || isNullish(fixture.yesPercent)) {
		return [];
	}

	const { history, yesPercent } = fixture;
	const currentHourNs = (nowNs() / HOUR_NS) * HOUR_NS;

	return Array.from({ length: WEEK_HOURS + 1 }, (_, index) => WEEK_HOURS - index).map((hoursAgo) =>
		candle({
			bucketStartNs: currentHourNs - BigInt(hoursAgo) * HOUR_NS,
			open: pathPercent({ history, yesPercent, hoursAgo: Math.min(hoursAgo + 1, WEEK_HOURS) }),
			close: pathPercent({ history, yesPercent, hoursAgo })
		})
	);
};

const lower = (a: ClearingDid.Price, b: ClearingDid.Price): ClearingDid.Price =>
	a.decimal.value <= b.decimal.value ? a : b;

const higher = (a: ClearingDid.Price, b: ClearingDid.Price): ClearingDid.Price =>
	a.decimal.value >= b.decimal.value ? a : b;

/** Hourly candles merged into one per UTC day, as the engine buckets `Day`. */
const dailyCandles = (hourly: ClearingDid.SeriesPriceCandle[]): ClearingDid.SeriesPriceCandle[] => [
	...hourly
		.reduce<Map<bigint, ClearingDid.SeriesPriceCandle>>((days, hour) => {
			const day = (hour.bucket_start_ns / DAY_NS) * DAY_NS;
			const merged = days.get(day);

			days.set(
				day,
				isNullish(merged)
					? { ...hour, bucket_start_ns: day }
					: {
							...merged,
							close: hour.close,
							high: higher(merged.high, hour.high),
							low: lower(merged.low, hour.low),
							volume: merged.volume + hour.volume,
							trade_count: merged.trade_count + hour.trade_count
						}
			);

			return days;
		}, new Map())
		.values()
];

export const fakePriceHistory = ({
	series_id,
	interval,
	start_time,
	end_time
}: ClearingDid.GetSeriesPriceHistoryParams): ClearingDid.SeriesPriceHistory => {
	const start = fromNullable(start_time);
	const end = fromNullable(end_time);
	const hourly = hourlyCandles(series_id).filter(
		({ bucket_start_ns }) =>
			(isNullish(start) || bucket_start_ns >= start) && (isNullish(end) || bucket_start_ns < end)
	);

	return { candles: 'Day' in interval ? dailyCandles(hourly) : hourly };
};

/** Every requested id echoed, an untraded or unknown one at zero, like the engine. */
export const fakeTradedVolumes = ({
	series_ids
}: ClearingDid.ListSeriesTradedVolumesParams): ClearingDid.SeriesTradedVolume[] =>
	series_ids.map((series_id) => {
		const volume = E2E_ALL_SERIES.find((series) => series.seriesId === series_id)?.volume ?? 0;

		return {
			series_id,
			volume: BigInt(volume) * BigInt(10) ** BigInt(FAKE_USD_DECIMALS),
			trade_count: BigInt(Math.ceil(volume / 50))
		};
	});
