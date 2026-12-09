import type { ClearingDid } from '#declarations';
import { ApiError, type ApiErrorAmounts } from '#lib/api-client/client.ts';
import {
	mapTradeError,
	orderRejectionMessage,
	tradeErrorMessage,
	TradeExecutionError,
	tradingRuleRejectionMessage
} from '#lib/canisters/clearing.errors.ts';
import { Principal } from '@icp-sdk/core/principal';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const refusal = ({ code, amounts }: { code: string; amounts?: ApiErrorAmounts }): ApiError =>
	new ApiError({ status: 409, code, amounts });

describe('tradeErrorMessage over the HTTP API', () => {
	const KEYS = {
		arbitrage_limit_exceeded: 'trade.error.arbitrage_limit_exceeded',
		invalid_order: 'trade.error.common.invalid_input',
		market_closed: 'trade.error.market_closed',
		market_not_found: 'trade.error.series_not_found',
		market_not_started: 'trade.error.series_not_started',
		market_restricted: 'trade.error.not_authorized_to_trade',
		market_settled: 'trade.error.series_already_settled',
		not_order_creator: 'trade.error.not_order_creator',
		order_not_found: 'trade.error.order_not_found',
		order_size_out_of_bounds: 'trade.error.order_size_out_of_bounds',
		self_trade: 'trade.error.self_trading_not_allowed',
		share_cost_below_floor: 'trade.error.share_cost_below_floor'
	};

	for (const [code, key] of Object.entries(KEYS)) {
		it(`shows ${code} as ${key}`, () => {
			assert.deepEqual(tradeErrorMessage(refusal({ code })), { key });
		});
	}

	it('foresees a trading-rule refusal with the message the API would answer', () => {
		for (const code of ['order_size_out_of_bounds', 'share_cost_below_floor'] as const) {
			assert.deepEqual(tradingRuleRejectionMessage(code), tradeErrorMessage(refusal({ code })));
		}
	});

	it('renders insufficient_balance exactly like the on-chain variant', () => {
		const [balance, required] = [BigInt(1_500_000_000), BigInt(2_000_000_000)];
		const onChain: ClearingDid.TradeError = {
			InsufficientMargin: { balance, required, user: Principal.anonymous() }
		};

		assert.deepEqual(
			tradeErrorMessage(
				refusal({
					code: 'insufficient_balance',
					amounts: { available: balance.toString(), required: required.toString() }
				})
			),
			mapTradeError(onChain)
		);
	});

	it('never renders the amounts message without its amounts', () => {
		assert.deepEqual(tradeErrorMessage(refusal({ code: 'insufficient_balance' })), {
			key: 'trade.error.generic'
		});
	});

	it('falls back to the generic message for an unmapped code or a fault', () => {
		for (const error of [
			refusal({ code: 'a_future_code' }),
			new ApiError({ status: 500, code: 'internal' }),
			new ApiError({ status: 502, code: 'unknown_error' })
		]) {
			assert.deepEqual(tradeErrorMessage(error), { key: 'trade.error.generic' });
		}
	});
});

describe('orderRejectionMessage', () => {
	it('answers nothing for anything but a known refusal', () => {
		for (const error of [
			refusal({ code: 'a_future_code' }),
			new ApiError({ status: 500, code: 'internal' }),
			new ApiError({ status: 500, code: 'order_not_found' }),
			new ApiError({
				status: 503,
				code: 'insufficient_balance',
				amounts: { available: '1', required: '2' }
			}),
			new Error('order_not_found'),
			new TradeExecutionError({ NotOrderCreator: null })
		]) {
			assert.equal(orderRejectionMessage(error), undefined);
		}
	});
});

describe('tradeErrorMessage on the on-chain path', () => {
	it('still resolves the structured variant', () => {
		assert.deepEqual(tradeErrorMessage(new TradeExecutionError({ SelfTradingNotAllowed: null })), {
			key: 'trade.error.self_trading_not_allowed'
		});
	});

	it('maps the refusals of the series trading rules', () => {
		assert.deepEqual(
			mapTradeError({
				OrderSizeOutOfBounds: { min: BigInt(10), max: BigInt(200), step: BigInt(10) }
			}),
			{ key: 'trade.error.order_size_out_of_bounds' }
		);
		assert.deepEqual(
			mapTradeError({ ShareCostBelowFloor: { min_share_cost: { value: BigInt(5), decimals: 2 } } }),
			{ key: 'trade.error.share_cost_below_floor' }
		);
	});

	it('reads a quantity above the clearing maximum as an invalid order', () => {
		assert.deepEqual(mapTradeError({ QuantityExceedsMaximum: { max: BigInt(10) ** BigInt(18) } }), {
			key: 'trade.error.common.invalid_input'
		});
	});

	it('explains nothing the user cannot fix', () => {
		const user = Principal.anonymous();
		const errors: ClearingDid.TradeError[] = [
			{ AccountUnderReassignment: { user } },
			{ PositionInTransfer: { user, transfer_id: 'T1' } },
			{ ShortOptionRequiresMarginEngine: { series_id: 'S1' } },
			{ DeleveragingOnly: { underlying: 'BTC' } }
		];

		for (const err of errors) {
			assert.deepEqual(mapTradeError(err), { key: 'trade.error.generic' });
		}
	});

	it('refuses to map a variant newer than the bindings', () => {
		// Decoded like a reply the bindings do not describe.
		const future: ClearingDid.TradeError = JSON.parse('{ "AccountFrozen": null }');

		assert.throws(() => mapTradeError(future), /AccountFrozen/);
	});
});
