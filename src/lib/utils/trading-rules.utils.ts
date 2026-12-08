import type { TradingRuleRejectionCode } from '#lib/canisters/clearing.errors.ts';
import { PRICE_DECIMALS } from '#lib/constants/app.constants.ts';
import {
	VXP_CALL_SIZE_STEP,
	VXP_MAX_CALL_SIZE,
	VXP_MIN_CALL_SIZE,
	type VxpCallSize
} from '#lib/constants/vxp-economy.constants.ts';
import type { CallSide, CallSizeRange, Market } from '#lib/types/market.ts';
import { isViciXp } from '#lib/utils/balance-domain.utils.ts';
import { resolveOutcomeExecutionPrice } from '#lib/utils/market.utils.ts';
import { clampVxpCallSize } from '#lib/utils/vxp-economy.utils.ts';
import { isNullish } from '@dfinity/utils';

/**
 * A series' trading rules (`Market.tradingRules`) read ahead of a call, so a
 * surface never offers a call the engine refuses. A market without rules
 * reads as the economy alone: every function here is then a no-op.
 */

/** The economy's call sizes: what every ViciXp call commits, whatever the series. */
export const ECONOMY_CALL_SIZE_RANGE: Readonly<CallSizeRange> = Object.freeze({
	min: VXP_MIN_CALL_SIZE,
	max: VXP_MAX_CALL_SIZE,
	step: VXP_CALL_SIZE_STEP
});

const PRICE_SCALE = 10 ** PRICE_DECIMALS;

const greatestCommonDivisor = ({ a, b }: { a: number; b: number }): number =>
	b === 0 ? a : greatestCommonDivisor({ a: b, b: a % b });

/**
 * The call sizes a market takes: the economy's range, narrowed to the sizes
 * the series' order-size rule admits too, or `undefined` when no size
 * satisfies both. A call sized on a multiple of the rule's step inside its
 * bounds always passes it: whole shares leave the notional less than one
 * share (under one payout unit) below the size, so the size is the step the
 * engine rounds it up to.
 */
export const marketCallSizeRange = (
	market: Pick<Market, 'tradingRules'>
): CallSizeRange | undefined => {
	const rule = market.tradingRules?.orderSize;

	if (isNullish(rule)) {
		return ECONOMY_CALL_SIZE_RANGE;
	}

	const economy = ECONOMY_CALL_SIZE_RANGE;
	const step =
		(economy.step * rule.step) / greatestCommonDivisor({ a: economy.step, b: rule.step });
	const min = Math.ceil(Math.max(economy.min, rule.min) / step) * step;
	const max = Math.floor(Math.min(economy.max, rule.max) / step) * step;

	return min <= max ? { min, max, step } : undefined;
};

/**
 * Normalize a size to the nearest size of `range`, a subset of the economy's
 * range, so the result is a valid call size; a value that is not usable reads
 * as the default first, as in `clampVxpCallSize`.
 */
export const clampCallSizeToRange = ({
	value,
	range
}: {
	value: number;
	range: CallSizeRange;
}): VxpCallSize => {
	const stepped = Math.round(clampVxpCallSize({ value }) / range.step) * range.step;

	return Math.min(range.max, Math.max(range.min, stepped)) as VxpCallSize;
};

/**
 * Whether the series' share-cost floor refuses a call on `side` at the price
 * it executes at now (the price on a YES, its complement on a NO). Book prices
 * carry `PRICE_DECIMALS`, so the cost is read there, dropping the float noise
 * of a NO's `1 - bid`.
 */
export const isBelowShareCostFloor = ({
	market,
	side
}: {
	market: Market;
	side: CallSide;
}): boolean => {
	const floor = market.tradingRules?.minShareCost;

	if (isNullish(floor)) {
		return false;
	}

	const shareCost =
		Math.round(resolveOutcomeExecutionPrice({ market, action: side }) * PRICE_SCALE) / PRICE_SCALE;

	return shareCost < floor;
};

/**
 * Why the series' trading rules refuse a call on `side` now, or `undefined`
 * when they admit it. The size is checked on ViciXp only, the one domain
 * whose call sizes the economy sets; the share-cost floor on any domain.
 */
export const tradingRuleRejection = ({
	market,
	side
}: {
	market: Market;
	side: CallSide;
}): TradingRuleRejectionCode | undefined => {
	if (isViciXp(market.balanceDomain) && isNullish(marketCallSizeRange(market))) {
		return 'order_size_out_of_bounds';
	}

	return isBelowShareCostFloor({ market, side }) ? 'share_cost_below_floor' : undefined;
};
