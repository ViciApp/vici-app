// Which engine refusals of an order the user can act on, and the stable code
// each one answers with. Anything else is a fault and stays a 5xx.

import { isNullish } from '@dfinity/utils';
import type { ClearingDid, VariantName } from '../../../declarations';

type OrderErrorVariant =
	Exclude<VariantName<ClearingDid.TradeError>, 'Common'> | VariantName<ClearingDid.CommonError>;

export interface OrderRejection {
	code: string;
	status: number;
}

/** Every variant is named so a bindings bump cannot add one unclassified: the
 * typecheck stops until it is decided here. `undefined` marks a fault.
 * `InvalidInput` on the order paths only ever means a non-positive quantity or
 * price, and `PriceExceedsSettlementCap` a price above a `Linear` series' cap;
 * `Unauthorized` cannot be the user's, since we sign with their identity.
 * `AccountUnderReassignment` and `PositionInTransfer` are an operator moving
 * the account or the position, not the user's. `ShortOptionRequiresMarginEngine`
 * and `DeleveragingOnly` belong to options and to series priced from an index,
 * which no Vici market is. `DefaultFundAccount` is a trade naming the
 * clearing's default fund as a party, which an order signed for a user never
 * does. `QuantityExceedsMaximum` is a quantity above 10^18
 * contracts in one request.
 * `OrderSizeOutOfBounds` and `ShareCostBelowFloor` are the series' trading
 * rules: a notional outside its size bounds, in payout units on any balance
 * domain (not the routes' ViciXp `callSize` check), and a side priced under
 * its floor. */
export const ORDER_REJECTIONS: Record<OrderErrorVariant, OrderRejection | undefined> = {
	AccountUnderReassignment: undefined,
	ArbitrageLimitExceeded: { code: 'arbitrage_limit_exceeded', status: 409 },
	DefaultFundAccount: undefined,
	DeleveragingOnly: undefined,
	InsufficientMargin: { code: 'insufficient_balance', status: 400 },
	Internal: undefined,
	InvalidInput: { code: 'invalid_order', status: 400 },
	MathOverflow: undefined,
	NotAuthorizedToTrade: { code: 'market_restricted', status: 403 },
	NotOrderCreator: { code: 'not_order_creator', status: 403 },
	OrderNotFound: { code: 'order_not_found', status: 404 },
	OrderSizeOutOfBounds: { code: 'order_size_out_of_bounds', status: 400 },
	PositionInTransfer: undefined,
	PriceExceedsSettlementCap: { code: 'invalid_order', status: 400 },
	QuantityExceedsMaximum: { code: 'invalid_order', status: 400 },
	RegistryError: undefined,
	RegistryNotSet: undefined,
	SelfTradingNotAllowed: { code: 'self_trade', status: 409 },
	SeriesAlreadySettled: { code: 'market_settled', status: 409 },
	SeriesExpired: { code: 'market_closed', status: 409 },
	SeriesNotFound: { code: 'market_not_found', status: 404 },
	SeriesNotStarted: { code: 'market_not_started', status: 409 },
	ShareCostBelowFloor: { code: 'share_cost_below_floor', status: 400 },
	ShortOptionRequiresMarginEngine: undefined,
	Unauthorized: undefined
};

/** A ViciXp order sized outside the call-size range (`vxp/call-size.ts`). */
export const INVALID_CALL_SIZE = 'invalid_call_size';

/** The codes the order routes refuse with themselves, before the engine is
 * asked: each a 400. */
export const ORDER_ROUTE_REFUSAL_CODES = [INVALID_CALL_SIZE] as const;

const variantName = (err: ClearingDid.TradeError): OrderErrorVariant =>
	Object.keys('Common' in err ? err.Common : err)[0] as OrderErrorVariant;

/** A refused order. `message` names the variant only: the payloads carry the
 * user's principal and balances, and this text reaches the logs. */
export class OrderRejectedError extends Error {
	readonly code: string;
	readonly status: number;
	/** Extra body fields of the refusal, decimal strings like every wire bigint. */
	readonly details: Record<string, string>;

	constructor({
		rejection: { code, status },
		message,
		details
	}: {
		rejection: OrderRejection;
		message: string;
		details: Record<string, string>;
	}) {
		super(message);
		this.code = code;
		this.status = status;
		this.details = details;
	}
}

/** The error for a refusal the user can act on; nothing for a fault or for a
 * variant the table does not know. */
export const orderRejectedError = ({
	err,
	label
}: {
	err: ClearingDid.TradeError;
	label: string;
}): OrderRejectedError | undefined => {
	const variant = variantName(err);
	const rejection = ORDER_REJECTIONS[variant];

	if (isNullish(rejection)) {
		return;
	}

	return new OrderRejectedError({
		rejection,
		message: `${label} failed: ${variant}`,
		details:
			'InsufficientMargin' in err
				? {
						available: err.InsufficientMargin.balance.toString(),
						required: err.InsufficientMargin.required.toString()
					}
				: {}
	});
};
