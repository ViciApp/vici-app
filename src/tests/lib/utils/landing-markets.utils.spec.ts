import { ZERO } from '#lib/constants/app.constants.ts';
import type { Market } from '#lib/types/market.ts';
import {
	callableMarkets,
	compareBySoonest,
	groupBySettlement,
	LANDING_SEARCH_SCROLL_START,
	landingPriceHistory,
	leadChartLabels,
	matchesSearchQuery,
	nextLandingSearchScroll,
	normalizeSearchText,
	pickMovers,
	pickTrendingMarket,
	settleGroupOf,
	sidePercents,
	type LandingSearchScroll
} from '#lib/utils/landing-markets.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const NOW_MS = 1_800_000_000_000;

const market = ({
	id,
	status = 'Open',
	expiryDate = BigInt(NOW_MS + 1_000_000),
	totalVolume = ZERO,
	startDate
}: {
	id: string;
	status?: Market['status'];
	expiryDate?: bigint;
	totalVolume?: bigint;
	startDate?: bigint;
}): Market => ({ id, status, expiryDate, totalVolume, startDate }) as unknown as Market;

describe('landing-markets.utils', () => {
	describe('callableMarkets', () => {
		it('keeps open, released, unexpired markets only', () => {
			const markets = [
				market({ id: 'open' }),
				market({ id: 'resolved', status: 'Resolved' }),
				market({ id: 'expired-status', status: 'Expired' }),
				market({ id: 'past-expiry', expiryDate: BigInt(NOW_MS - 1) }),
				market({ id: 'scheduled', startDate: BigInt(NOW_MS + 60_000) })
			];

			assert.deepEqual(
				callableMarkets({ markets, nowMs: NOW_MS }).map(({ id }) => id),
				['open']
			);
		});
	});

	describe('ordering', () => {
		it('sorts soonest to settle first, id breaking ties', () => {
			const sorted = [
				market({ id: 'b', expiryDate: 20n }),
				market({ id: 'c', expiryDate: 10n }),
				market({ id: 'a', expiryDate: 20n })
			].sort(compareBySoonest);

			assert.deepEqual(
				sorted.map(({ id }) => id),
				['c', 'a', 'b']
			);
		});

		it('picks the most traded market as trending', () => {
			const trending = pickTrendingMarket([
				market({ id: 'quiet', totalVolume: 5n, expiryDate: 1n }),
				market({ id: 'busy', totalVolume: 90n, expiryDate: 50n })
			]);

			assert.equal(trending?.id, 'busy');
		});

		it('breaks a volume tie by the soonest to settle', () => {
			const trending = pickTrendingMarket([
				market({ id: 'later', expiryDate: 50n }),
				market({ id: 'sooner', expiryDate: 10n })
			]);

			assert.equal(trending?.id, 'sooner');
		});

		it('has no trending market in an empty set', () => {
			assert.equal(pickTrendingMarket([]), undefined);
		});
	});

	describe('search', () => {
		it('folds case, accents and spacing', () => {
			assert.equal(normalizeSearchText('  Barça   TOP '), 'barca top');
		});

		it('matches any searchable text', () => {
			const texts = ['Will Barça be top of La Liga?', 'Sport'];

			assert.equal(matchesSearchQuery({ texts, query: 'barca' }), true);
			assert.equal(matchesSearchQuery({ texts, query: 'SPORT' }), true);
			assert.equal(matchesSearchQuery({ texts, query: 'bitcoin' }), false);
		});

		it('matches everything on an empty query', () => {
			assert.equal(matchesSearchQuery({ texts: ['anything'], query: '   ' }), true);
		});
	});

	describe('sidePercents', () => {
		it('rounds YES and derives NO so they sum to 100', () => {
			assert.deepEqual(sidePercents(0.546), { yes: 55, no: 45 });
		});

		it('is unknown while the price is unknown', () => {
			assert.equal(sidePercents(undefined), undefined);
		});
	});

	describe('settlement sections', () => {
		// Mid-November, local time: the sections hang off the visitor's own calendar.
		const now = new Date(2026, 10, 15, 12).getTime();
		const at = ({ year, month, day }: { year: number; month: number; day: number }): number =>
			new Date(year, month, day, 12).getTime();

		it('places a market in this year, early next year, later next year or beyond', () => {
			assert.deepEqual(
				settleGroupOf({ expiryMs: at({ year: 2026, month: 11, day: 31 }), nowMs: now }),
				{
					key: 'this_year'
				}
			);
			assert.deepEqual(
				settleGroupOf({ expiryMs: at({ year: 2027, month: 2, day: 31 }), nowMs: now }),
				{
					key: 'early_next',
					year: 2027
				}
			);
			assert.deepEqual(
				settleGroupOf({ expiryMs: at({ year: 2027, month: 3, day: 1 }), nowMs: now }),
				{
					key: 'later_next',
					year: 2027
				}
			);
			assert.deepEqual(
				settleGroupOf({ expiryMs: at({ year: 2028, month: 0, day: 2 }), nowMs: now }),
				{
					key: 'beyond',
					year: 2028
				}
			);
		});

		it('moves with the calendar rather than fixed years', () => {
			const nextJanuary = new Date(2027, 0, 10).getTime();

			assert.deepEqual(
				settleGroupOf({ expiryMs: at({ year: 2027, month: 11, day: 1 }), nowMs: nextJanuary }),
				{
					key: 'this_year'
				}
			);
			assert.deepEqual(
				settleGroupOf({ expiryMs: at({ year: 2028, month: 1, day: 1 }), nowMs: nextJanuary }),
				{
					key: 'early_next',
					year: 2028
				}
			);
		});

		it('groups in time order, soonest first, leaving empty sections out', () => {
			const sections = groupBySettlement({
				nowMs: now,
				markets: [
					market({ id: 'beyond', expiryDate: BigInt(at({ year: 2029, month: 5, day: 1 })) }),
					market({ id: 'dec-31', expiryDate: BigInt(at({ year: 2026, month: 11, day: 31 })) }),
					market({ id: 'dec-1', expiryDate: BigInt(at({ year: 2026, month: 11, day: 1 })) })
				]
			});

			const ids = (markets: Market[]): string[] => markets.map(({ id }) => id);

			assert.deepEqual(
				sections.map(({ group, markets }) => [group.key, ids(markets)]),
				[
					['this_year', ['dec-1', 'dec-31']],
					['beyond', ['beyond']]
				]
			);
		});
	});

	describe('pickMovers', () => {
		it('keeps markets that moved, biggest move first, up to the limit', () => {
			const movers = pickMovers({
				limit: 2,
				candidates: [
					{ id: 'flat', move: 0 },
					{ id: 'untraded', move: undefined },
					{ id: 'small', move: 2 },
					{ id: 'drop', move: -7 },
					{ id: 'rise', move: 5 }
				]
			});

			assert.deepEqual(
				movers.map(({ id }) => id),
				['drop', 'rise']
			);
		});

		it('is empty when nothing moved', () => {
			assert.deepEqual(
				pickMovers({ limit: 4, candidates: [{ move: 0 }, { move: undefined }] }),
				[]
			);
		});
	});

	describe('leadChartLabels', () => {
		const scale = { lo: 30, hi: 70 };

		it('puts each label above its point when the line meets it from below', () => {
			const { start, end } = leadChartLabels({ values: [40, 35, 60], scale });

			assert.deepEqual(start, { topPercent: 75, above: true });
			assert.deepEqual(end, { topPercent: 25, above: true });
		});

		it('puts a label below when the line climbs away above it', () => {
			const { start } = leadChartLabels({ values: [40, 55, 60], scale });

			assert.equal(start.above, false);
		});

		it('keeps a label near the top below its point and one near the bottom above it', () => {
			assert.equal(leadChartLabels({ values: [68, 60], scale }).start.above, false);
			assert.equal(leadChartLabels({ values: [32, 60], scale }).start.above, true);
		});

		it('marks even odds when it is in range and clear of the start label', () => {
			assert.equal(leadChartLabels({ values: [65, 60], scale }).evenPercent, 50);
			assert.equal(leadChartLabels({ values: [52, 60], scale }).evenPercent, undefined);
			assert.equal(
				leadChartLabels({ values: [60, 65], scale: { lo: 55, hi: 70 } }).evenPercent,
				undefined
			);
		});
	});
});

describe('landingPriceHistory', () => {
	const HOUR_NS = 3_600_000_000_000n;
	const DAY_NS = 24n * HOUR_NS;
	const END_NS = 1_800_000_000_000_000_000n;
	const START_NS = END_NS - 7n * DAY_NS;

	const candle = ({ hoursAgo, cents }: { hoursAgo: bigint; cents: bigint }) => {
		const price = {
			timestamp: [] as [],
			oracle_id: [] as [],
			decimal: { value: cents, decimals: 2 }
		};

		return {
			bucket_start_ns: END_NS - hoursAgo * HOUR_NS,
			open: price,
			high: price,
			low: price,
			close: price,
			volume: 1n,
			trade_count: 1n
		};
	};

	const history = {
		startNs: START_NS,
		endNs: END_NS,
		candles: {
			s1: [
				candle({ hoursAgo: 72n, cents: 40n }),
				candle({ hoursAgo: 12n, cents: 55n }),
				candle({ hoursAgo: 6n, cents: 60n })
			]
		}
	};

	it('gives the whole week for the week, placed on the week', () => {
		const week = landingPriceHistory({ history, seriesId: 's1', period: '7d' });

		assert.deepEqual(week.yes, [40, 55, 60]);
		assert.equal(week.windowEndMs - week.windowStartMs, 7 * 86_400_000);
		assert.ok(Math.abs((week.xs[0] ?? 0) - (7 * 24 - 72) / (7 * 24)) < 1e-9);
	});

	it('keeps only the last day for the day, placed on that day', () => {
		const day = landingPriceHistory({ history, seriesId: 's1', period: '1d' });

		assert.deepEqual(day.yes, [55, 60]);
		assert.equal(day.windowEndMs - day.windowStartMs, 86_400_000);
		assert.deepEqual(day.xs, [0.5, 0.75]);
	});

	it('gives an empty line to a series that did not trade', () => {
		const quiet = landingPriceHistory({ history, seriesId: 'quiet', period: '1d' });

		assert.deepEqual(quiet.yes, []);
		assert.deepEqual(quiet.xs, []);
	});
});

describe('nextLandingSearchScroll', () => {
	const scroll = ({
		ys,
		pinned = false
	}: {
		ys: number[];
		pinned?: boolean;
	}): LandingSearchScroll =>
		ys.reduce(
			(state, y) => nextLandingSearchScroll({ state, y, pinned }),
			LANDING_SEARCH_SCROLL_START
		);

	it('hides the bar once the list has gone down far enough in one go', () => {
		assert.equal(scroll({ ys: [30, 50] }).hidden, false);
		assert.equal(scroll({ ys: [30, 50, 60] }).hidden, true);
	});

	it('brings it back on a short scroll up', () => {
		assert.equal(scroll({ ys: [30, 100, 200, 195] }).hidden, true);
		assert.equal(scroll({ ys: [30, 100, 200, 190] }).hidden, false);
	});

	it('always shows it near the top of the list', () => {
		assert.equal(scroll({ ys: [30, 100, 200, 30] }).hidden, false);
	});

	it('keeps it while pinned (wide screen, focused or holding text)', () => {
		assert.equal(scroll({ ys: [30, 100, 200, 400], pinned: true }).hidden, false);
	});
});
