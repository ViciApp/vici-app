import { mapSeries, type ApiSeriesWire } from '#lib/api-client/engine-wire.ts';
import {
	VXP_CALL_SIZE_STEP,
	VXP_DEFAULT_CALL_SIZE,
	VXP_MAX_CALL_SIZE,
	VXP_MIN_CALL_SIZE
} from '#lib/constants/vxp-economy.constants.ts';
import type { Market } from '#lib/types/market.ts';
import { mapMarketData } from '#lib/utils/market.utils.ts';
import {
	clampCallSizeToRange,
	ECONOMY_CALL_SIZE_RANGE,
	isBelowShareCostFloor,
	marketCallSizeRange,
	tradingRuleRejection
} from '#lib/utils/trading-rules.utils.ts';
import { clampVxpCallSize } from '#lib/utils/vxp-economy.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const ENG_0_RULES: ApiSeriesWire['trading_rules'] = [
	{
		min_share_cost: [{ value: '5', decimals: 2 }],
		order_size: [{ min: '10', max: '200', step: '10' }]
	}
];

const wireSeries = ({
	trading_rules,
	payoff_type = { Binary: null },
	balance_domain = { ViciXp: null }
}: Pick<ApiSeriesWire, 'trading_rules'> &
	Partial<Pick<ApiSeriesWire, 'payoff_type' | 'balance_domain'>>): ApiSeriesWire => ({
	title: 'Will it rain?',
	strike: [],
	creator: '2vxsx-fae',
	payoff_type,
	engine_id: ['eng_0'],
	payout_unit: { Fiat: { Usd: null } },
	expiry_ns: '4102444800000000000',
	banner_url: [],
	start_ns: [],
	series_id: 's1',
	underlying: 's1',
	locale: ['en'],
	description: { plain: 'Rain', html: [], markdown: [] },
	resolution: { clause: 'Rain' },
	outcomes: [],
	created_at_ns: '1735689600000000000',
	icon_url: [],
	trading_access: [{ Open: null }],
	price_precision: 8,
	balance_domain,
	oracle_source: 'oracle',
	forked_from: [],
	settlement_cap: [],
	trading_rules
});

const market = ({
	rules = [],
	bestBid,
	bestAsk,
	payoffType,
	balanceDomain
}: {
	rules?: ApiSeriesWire['trading_rules'];
	bestBid?: number;
	bestAsk?: number;
	payoffType?: ApiSeriesWire['payoff_type'];
	balanceDomain?: ApiSeriesWire['balance_domain'];
}): Market => {
	const mapped = mapMarketData({
		series: mapSeries(
			wireSeries({ trading_rules: rules, payoff_type: payoffType, balance_domain: balanceDomain })
		),
		yesProbability: 0.5,
		noProbability: 0.5,
		priceLoaded: true,
		bestBid,
		bestAsk
	});

	assert.ok(mapped);

	return mapped;
};

const withOrderSize = ({
	balanceDomain,
	...rule
}: {
	min: number;
	max: number;
	step: number;
	balanceDomain?: ApiSeriesWire['balance_domain'];
}): Market =>
	market({
		balanceDomain,
		rules: [
			{
				min_share_cost: [],
				order_size: [{ min: `${rule.min}`, max: `${rule.max}`, step: `${rule.step}` }]
			}
		]
	});

describe('mapMarketData trading rules', () => {
	it('carries no rules for a series listed without any', () => {
		assert.equal(market({}).tradingRules, undefined);
	});

	it('reads the floor as a fraction and the size bounds as whole units', () => {
		assert.deepEqual(market({ rules: ENG_0_RULES }).tradingRules, {
			minShareCost: 0.05,
			orderSize: { min: 10, max: 200, step: 10 }
		});
	});

	it('carries no rules for a Call or Put series, which the engine does not apply them to', () => {
		for (const payoffType of [{ Call: null }, { Put: null }]) {
			assert.equal(market({ rules: ENG_0_RULES, payoffType }).tradingRules, undefined);
		}
	});

	it('keeps the rules of a Categorical series', () => {
		assert.notEqual(
			market({ rules: ENG_0_RULES, payoffType: { Categorical: null } }).tradingRules,
			undefined
		);
	});
});

describe('marketCallSizeRange', () => {
	it('is the economy range for a series without an order-size rule', () => {
		assert.deepEqual(marketCallSizeRange(market({})), ECONOMY_CALL_SIZE_RANGE);
		assert.deepEqual(ECONOMY_CALL_SIZE_RANGE, {
			min: VXP_MIN_CALL_SIZE,
			max: VXP_MAX_CALL_SIZE,
			step: VXP_CALL_SIZE_STEP
		});
	});

	it('is the economy range when the rule matches it', () => {
		assert.deepEqual(marketCallSizeRange(market({ rules: ENG_0_RULES })), ECONOMY_CALL_SIZE_RANGE);
	});

	it('narrows to the sizes both admit', () => {
		assert.deepEqual(marketCallSizeRange(withOrderSize({ min: 25, max: 150, step: 25 })), {
			min: 50,
			max: 150,
			step: 50
		});
		assert.deepEqual(marketCallSizeRange(withOrderSize({ min: 1, max: 1000, step: 1 })), {
			min: 10,
			max: 200,
			step: 10
		});
	});

	it('is undefined when no size satisfies both', () => {
		assert.equal(marketCallSizeRange(withOrderSize({ min: 300, max: 500, step: 10 })), undefined);
		assert.equal(marketCallSizeRange(withOrderSize({ min: 15, max: 15, step: 15 })), undefined);
	});
});

describe('clampCallSizeToRange', () => {
	it('matches clampVxpCallSize on the economy range', () => {
		for (const value of [Number.NaN, 0, 1, 14, 15, 50, 199, 200, 500]) {
			assert.equal(
				clampCallSizeToRange({ value, range: ECONOMY_CALL_SIZE_RANGE }),
				clampVxpCallSize({ value }),
				`${value}`
			);
		}
	});

	it('moves a size to the nearest size of a narrowed range', () => {
		const range = { min: 50, max: 150, step: 50 };

		assert.equal(clampCallSizeToRange({ value: 10, range }), 50);
		assert.equal(clampCallSizeToRange({ value: 80, range }), 100);
		assert.equal(clampCallSizeToRange({ value: 200, range }), 150);
		assert.equal(clampCallSizeToRange({ value: Number.NaN, range }), VXP_DEFAULT_CALL_SIZE);
	});
});

describe('isBelowShareCostFloor', () => {
	it('never refuses a side on a series without a floor', () => {
		const cheap = market({ bestBid: 0.99, bestAsk: 0.01 });

		assert.equal(isBelowShareCostFloor({ market: cheap, side: 'YES' }), false);
		assert.equal(isBelowShareCostFloor({ market: cheap, side: 'NO' }), false);
	});

	it('refuses a YES whose ask is under the floor', () => {
		const longShot = market({ rules: ENG_0_RULES, bestBid: 0.03, bestAsk: 0.04 });

		assert.equal(isBelowShareCostFloor({ market: longShot, side: 'YES' }), true);
		assert.equal(isBelowShareCostFloor({ market: longShot, side: 'NO' }), false);
	});

	it('refuses a NO whose cost, the complement of the bid, is under the floor', () => {
		const favourite = market({ rules: ENG_0_RULES, bestBid: 0.96, bestAsk: 0.97 });

		assert.equal(isBelowShareCostFloor({ market: favourite, side: 'NO' }), true);
		assert.equal(isBelowShareCostFloor({ market: favourite, side: 'YES' }), false);
	});

	it('admits a side priced exactly at the floor', () => {
		const atFloor = market({ rules: ENG_0_RULES, bestBid: 0.95, bestAsk: 0.05 });

		assert.equal(isBelowShareCostFloor({ market: atFloor, side: 'YES' }), false);
		assert.equal(isBelowShareCostFloor({ market: atFloor, side: 'NO' }), false);
	});
});

describe('tradingRuleRejection', () => {
	it('admits every call on a series without rules', () => {
		const cheap = market({ bestBid: 0.99, bestAsk: 0.01 });

		assert.equal(tradingRuleRejection({ market: cheap, side: 'YES' }), undefined);
		assert.equal(tradingRuleRejection({ market: cheap, side: 'NO' }), undefined);
	});

	it('names the floor for a side priced under it', () => {
		const longShot = market({ rules: ENG_0_RULES, bestBid: 0.03, bestAsk: 0.04 });

		assert.equal(tradingRuleRejection({ market: longShot, side: 'YES' }), 'share_cost_below_floor');
		assert.equal(tradingRuleRejection({ market: longShot, side: 'NO' }), undefined);
	});

	it('names the size rule when it admits no call size', () => {
		const unsizable = withOrderSize({ min: 300, max: 500, step: 10 });

		assert.equal(
			tradingRuleRejection({ market: unsizable, side: 'YES' }),
			'order_size_out_of_bounds'
		);
	});

	it('leaves the size of a call off ViciXp to the engine, the economy not sizing it', () => {
		const playground = withOrderSize({
			min: 300,
			max: 500,
			step: 10,
			balanceDomain: { Playground: null }
		});

		assert.equal(tradingRuleRejection({ market: playground, side: 'YES' }), undefined);
	});
});
