import type { ClearingDid, VariantName } from '#declarations';
import { ZERO } from '#lib/constants/app.constants.ts';
import type { Market, MarketId, OutcomeId } from '#lib/types/market.ts';
import type { ResolvedPosition } from '#lib/types/position.ts';
import { decimalFixedValueToNumber } from '#lib/utils/format.utils.ts';
import { nonNullish } from '@dfinity/utils';

/**
 * `EventType` shape from `@dfinity/candid` is a tagged union. These guards
 * keep the call sites readable without sprinkling `'Settled' in` /
 * `'Executed' in` checks everywhere.
 */
export const isSettledEvent = (event: ClearingDid.Event): boolean => 'Settled' in event.event_type;

export const isExecutedEvent = (event: ClearingDid.Event): boolean =>
	'Executed' in event.event_type;

/**
 * What a clearing event does to the user's holdings, for the surfaces that list events:
 * - `order`: a resting order, which reserves margin and realizes nothing;
 * - `fill`: an execution;
 * - `cashflow`: a settlement, the redemption of a complete set, or a step of the default
 *   waterfall run at a series' settlement (`DefaultCovered`, what it paid into an account
 *   left negative; `LossShared`, what a profitable account paid towards it); each time the
 *   signed `qty` is the cash moved, on the series that settled;
 * - `liquidation`;
 * - `transfer`: part of a position moved to or from another clearing by an operator
 *   (novation); `qty` is the signed change of the position, `price` its valuation.
 */
export type ClearingEventKind = 'order' | 'fill' | 'cashflow' | 'liquidation' | 'transfer';

/** Every `EventType` case is named, so a bindings bump that adds one stops the typecheck
 * until it is placed here. */
const CLEARING_EVENT_KINDS: Record<VariantName<ClearingDid.EventType>, ClearingEventKind> = {
	OrderPlaced: 'order',
	Executed: 'fill',
	Settled: 'cashflow',
	Redeemed: 'cashflow',
	DefaultCovered: 'cashflow',
	LossShared: 'cashflow',
	Liquidated: 'liquidation',
	TransferredIn: 'transfer',
	TransferredOut: 'transfer'
};

/** The kind of a clearing event, or nothing for a case newer than these bindings (an API
 * already on newer ones can send it), which a surface then leaves out. */
export const clearingEventKind = (event: ClearingDid.Event): ClearingEventKind | undefined => {
	const [name] = Object.keys(event.event_type);

	return Object.hasOwn(CLEARING_EVENT_KINDS, name)
		? CLEARING_EVENT_KINDS[name as VariantName<ClearingDid.EventType>]
		: undefined;
};

/**
 * A settled event the user won: settlement plus positive realized
 * cashflow on the signed `qty`. Centralised so the win rule can't drift
 * across the profile stats, monthly buckets, and market-signal aggregates.
 */
export const isWinningSettledEvent = (event: ClearingDid.Event): boolean =>
	isSettledEvent(event) && event.qty > ZERO;

/**
 * Execution / settlement price of an event in [0, 1] probability units:
 * the price the user's side cleared at (and the value the `contrarian`
 * achievement reads as consensus-at-call). Decodes the candid
 * fixed-decimal `price`; may be non-finite for a malformed event, so
 * finite-sensitive callers guard the result themselves.
 */
export const eventExecutionPrice = (event: ClearingDid.Event): number =>
	decimalFixedValueToNumber({
		value: event.price.decimal.value,
		decimals: event.price.decimal.decimals
	});

/**
 * Maps a clearing-canister `Settled` event into a {@link ResolvedPosition}.
 *
 * The event's signed `qty` carries the user's realized `cashflow_usd`
 * (positive = winner, negative = loser). Combined with the market's
 * recorded outcome it's enough to render W/L glyphs and PnL without
 * needing a live `Position` row (which the clearing canister deletes
 * during settlement).
 *
 * Callers pass a pre-parsed `marketId` (and optionally the `Market`) so
 * the validation cost is paid once per event regardless of how many
 * derived projections consume the same record.
 */
export const settledEventToResolvedPosition = ({
	event,
	marketId,
	market
}: {
	event: ClearingDid.Event;
	marketId: MarketId;
	market?: Pick<Market, 'outcome'>;
}): ResolvedPosition => {
	const result: ResolvedPosition['result'] =
		event.qty > ZERO ? 'won' : event.qty < ZERO ? 'lost' : 'neutral';

	// Only winners' outcomeId is recoverable from a single event: they
	// must have held the winning outcome. Losers could have held any
	// non-winning outcome (especially on categorical markets), so we
	// leave `outcomeId` undefined for them rather than guess.
	const outcomeId = result === 'won' ? market?.outcome : undefined;

	return {
		marketId,
		outcomeId,
		realizedPnlUsd: event.qty,
		result,
		timestampNs: event.timestamp,
		eventId: event.event_id
	};
};

/**
 * Recover the outcome the user held on a resolved market.
 *
 * - Winners' `outcomeId` is already on the record (set by
 *   {@link settledEventToResolvedPosition} from `market.outcome`).
 * - Binary losers' side is the deterministic opposite of the winning
 *   outcome: YES/NO is exclusive on binary markets.
 * - Categorical losers can't be disambiguated from a single Settled
 *   event (they could have held any non-winning outcome), so the
 *   helper returns `undefined` and lets call sites render a placeholder.
 *
 * Centralised here so the inference rule has a single source of truth
 * across the Portfolio rows, market detail "MY CALL" fallback, and any
 * future surfaces that need to render a user's side on a settled market.
 */
export const inferResolvedOutcomeId = ({
	resolved,
	market
}: {
	resolved: Pick<ResolvedPosition, 'outcomeId'>;
	market?: Pick<Market, 'payoffType' | 'outcome'>;
}): OutcomeId | undefined => {
	if (nonNullish(resolved.outcomeId)) {
		return resolved.outcomeId;
	}

	if (market?.payoffType === 'Binary') {
		if (market.outcome === 'YES') {
			return 'NO';
		}

		if (market.outcome === 'NO') {
			return 'YES';
		}
	}

	// Categorical losers can't be disambiguated; let the function fall
	// through with no explicit return: callers treat absence as
	// "unknown side".
};
