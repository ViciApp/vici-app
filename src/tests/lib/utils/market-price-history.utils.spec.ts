import type { ClearingDid } from '#declarations';
import { ZERO } from '#lib/constants/app.constants.ts';
import { DAY_IN_NANOSECONDS } from '#lib/constants/time.constants.ts';
import {
	deriveMarketPriceSeries,
	priceHistoryQueryWindow
} from '#lib/utils/market-price-history.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const HOUR_IN_NANOSECONDS = DAY_IN_NANOSECONDS / 24n;
const WINDOW_END_NS = 100n * DAY_IN_NANOSECONDS;
const WINDOW_START_NS = WINDOW_END_NS - 7n * DAY_IN_NANOSECONDS;

const price = (value: bigint): ClearingDid.Price => ({
	timestamp: [],
	oracle_id: [],
	decimal: { value, decimals: 2 }
});

const candle = ({
	bucketStartNs,
	close,
	tradeCount
}: {
	bucketStartNs: bigint;
	close: bigint;
	tradeCount: bigint;
}): ClearingDid.SeriesPriceCandle => ({
	open: price(close),
	high: price(close),
	low: price(close),
	close: price(close),
	volume: ZERO,
	trade_count: tradeCount,
	bucket_start_ns: bucketStartNs
});

describe('market-price-history.utils', () => {
	describe('deriveMarketPriceSeries', () => {
		it('counts only the trades in candles that start within the last day', () => {
			const { tradesLastDay } = deriveMarketPriceSeries({
				candles: [
					candle({
						bucketStartNs: WINDOW_END_NS - 3n * DAY_IN_NANOSECONDS,
						close: 40n,
						tradeCount: 9n
					}),
					candle({ bucketStartNs: WINDOW_END_NS - DAY_IN_NANOSECONDS, close: 45n, tradeCount: 2n }),
					candle({ bucketStartNs: WINDOW_END_NS - HOUR_IN_NANOSECONDS, close: 50n, tradeCount: 3n })
				],
				windowStartNs: WINDOW_START_NS,
				windowEndNs: WINDOW_END_NS
			});

			assert.equal(tradesLastDay, 5);
		});

		it('reports zero trades and no points for an untraded window', () => {
			assert.deepEqual(
				deriveMarketPriceSeries({
					candles: [],
					windowStartNs: WINDOW_START_NS,
					windowEndNs: WINDOW_END_NS
				}),
				{ yes: [], xs: [], tradesLastDay: 0 }
			);
		});

		it('plots each close as a YES percentage on the time axis', () => {
			const { yes, xs } = deriveMarketPriceSeries({
				candles: [candle({ bucketStartNs: WINDOW_START_NS, close: 62n, tradeCount: 1n })],
				windowStartNs: WINDOW_START_NS,
				windowEndNs: WINDOW_END_NS
			});

			assert.deepEqual(yes, [62]);
			assert.deepEqual(xs, [0]);
		});
	});

	describe('priceHistoryQueryWindow', () => {
		it('reads the last 24 hours of hourly candles for 1d', () => {
			const { interval, startTimeNs, endTimeNs } = priceHistoryQueryWindow('1d');

			assert.deepEqual(interval, { Hour: null });
			assert.equal(endTimeNs - (startTimeNs ?? ZERO), DAY_IN_NANOSECONDS);
		});

		it('reads hourly candles for 7d and daily ones for 30d', () => {
			const week = priceHistoryQueryWindow('7d');
			const month = priceHistoryQueryWindow('30d');

			assert.deepEqual(week.interval, { Hour: null });
			assert.equal(week.endTimeNs - (week.startTimeNs ?? ZERO), 7n * DAY_IN_NANOSECONDS);
			assert.deepEqual(month.interval, { Day: null });
			assert.equal(month.endTimeNs - (month.startTimeNs ?? ZERO), 30n * DAY_IN_NANOSECONDS);
		});

		it('has no lower bound for all', () => {
			const { interval, startTimeNs } = priceHistoryQueryWindow('all');

			assert.deepEqual(interval, { Day: null });
			assert.equal(startTimeNs, undefined);
		});
	});

	describe('deriveMarketPriceSeries on a 1d window', () => {
		it('places hourly candles across the 24 hours', () => {
			const windowStartNs = WINDOW_END_NS - DAY_IN_NANOSECONDS;
			const { yes, xs, tradesLastDay } = deriveMarketPriceSeries({
				candles: [
					candle({ bucketStartNs: windowStartNs, close: 40n, tradeCount: 1n }),
					candle({
						bucketStartNs: windowStartNs + 6n * HOUR_IN_NANOSECONDS,
						close: 45n,
						tradeCount: 2n
					}),
					candle({
						bucketStartNs: windowStartNs + 18n * HOUR_IN_NANOSECONDS,
						close: 52n,
						tradeCount: 3n
					})
				],
				windowStartNs,
				windowEndNs: WINDOW_END_NS
			});

			assert.deepEqual(yes, [40, 45, 52]);
			assert.deepEqual(xs, [0, 0.25, 0.75]);
			assert.equal(tradesLastDay, 6);
		});
	});
});
