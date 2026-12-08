import { mapSeries, type ApiSeriesWire } from '#lib/api-client/engine-wire.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const wireSeries = (trading_rules: ApiSeriesWire['trading_rules']): ApiSeriesWire => ({
	title: 'Will it rain?',
	strike: [],
	creator: '2vxsx-fae',
	payoff_type: { Binary: null },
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
	balance_domain: { ViciXp: null },
	oracle_source: 'oracle',
	forked_from: [],
	settlement_cap: [],
	trading_rules
});

describe('mapSeries', () => {
	it('maps the trading rules back to the registry shape', () => {
		const { trading_rules } = mapSeries(
			wireSeries([
				{
					min_share_cost: [{ value: '5', decimals: 2 }],
					order_size: [{ min: '10', max: '200', step: '10' }]
				}
			])
		);

		assert.deepEqual(trading_rules, [
			{
				min_share_cost: [{ value: 5n, decimals: 2 }],
				order_size: [{ min: 10n, max: 200n, step: 10n }]
			}
		]);
	});

	it('keeps a series without rules without them', () => {
		assert.deepEqual(mapSeries(wireSeries([])).trading_rules, []);
	});
});
