import type { ClearingDid } from '#declarations';
import { ZERO } from '#lib/constants/app.constants.ts';
import { DAY_IN_MS, MILLISECOND_IN_NANOSECONDS } from '#lib/constants/time.constants.ts';
import { VXP_TOKEN } from '#lib/constants/tokens/tokens.ic.constants.ts';
import type { MarketId } from '#lib/types/market.ts';
import type { Token } from '#lib/types/token.ts';
import type { Transaction, TransactionType } from '#lib/types/wallet.ts';
import { decimalFixedValueToNumber } from '#lib/utils/format.utils.ts';
import { clearingEventKind, type ClearingEventKind } from '#lib/utils/resolved-position.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';
import { AccountIdentifier } from '@icp-sdk/canisters/ledger/icp';
import type { IcrcAccount } from '@icp-sdk/canisters/ledger/icrc';
import type { Principal } from '@icp-sdk/core/principal';

export const getAccountIdentifier = (principal: Principal): AccountIdentifier =>
	AccountIdentifier.fromPrincipal({ principal, subAccount: undefined });

export const getIcrcAccount = (principal: Principal): IcrcAccount => ({ owner: principal });

/**
 * Maps a clearing-canister `Event` into a `Transaction` row so it can stream
 * into the same activity table as ICRC ledger entries, or into nothing for an
 * event kind newer than these bindings.
 *
 * The on-chain event records `qty` (in token base units) and `price`
 * (a probability between 0 and 1). The user-visible "amount" for trades is
 * the notional, i.e. `qty × price`, rounded back to base units. For
 * `OrderPlaced` we use `qty` directly so the order's full notional shows up
 * regardless of execution status; the row is informational and does not
 * itself move VXP on the ICRC ledger.
 *
 * A position transferred to or from another clearing is a `Trade` at its
 * valuation price: it changes the position the way a fill does.
 *
 * A `Settled` event's signed `qty` is already the realized cashflow, net of
 * the stake and fees, in VXP base units (see `settledEventToResolvedPosition`),
 * and its `price` is what the series resolved to (`1.0` for an outcome market),
 * not a multiplier. The row keeps the cashflow's magnitude as `amount` and
 * its sign in `qty` (read back with {@link isSettlementLoss}). A `Redeemed`
 * complete set realizes cash the same way, and is a `Settlement` row too.
 */
const absolute = (value: bigint): bigint => (value < ZERO ? -value : value);

const TRANSACTION_TYPES: Record<ClearingEventKind, TransactionType> = {
	order: 'OrderPlaced',
	fill: 'Trade',
	cashflow: 'Settlement',
	liquidation: 'Liquidation',
	transfer: 'Trade'
};

export const mapClearingEventToTransaction = ({
	event,
	token,
	user
}: {
	event: ClearingDid.Event;
	token: Token;
	user: string;
}): Transaction | undefined => {
	const kind = clearingEventKind(event);

	if (isNullish(kind)) {
		return;
	}

	const [eventKey] = Object.keys(event.event_type);

	const priceUnit = decimalFixedValueToNumber({
		value: event.price.decimal.value,
		decimals: event.price.decimal.decimals
	});

	const qtyAsNumber = Number(event.qty);
	const notional = BigInt(Math.round(qtyAsNumber * priceUnit));

	const type = TRANSACTION_TYPES[kind];

	// A transfer's `qty` is the signed change of the position: an outgoing long is negative.
	const amount =
		type === 'OrderPlaced'
			? event.qty
			: type === 'Settlement'
				? absolute(event.qty)
				: kind === 'transfer'
					? absolute(notional)
					: notional;

	return {
		id: `clearing-${event.event_id.toString()}-${eventKey}`,
		user,
		timestamp: event.timestamp,
		type,
		source: 'clearing',
		domain: 'collateral',
		marketId: event.series_id as MarketId,
		amount,
		token,
		priceE6: event.price.decimal.value,
		qty: event.qty
	};
};

const sortNewestFirst = (txs: Transaction[]): Transaction[] =>
	txs.sort((a, b) => (a.timestamp === b.timestamp ? 0 : a.timestamp > b.timestamp ? -1 : 1));

/**
 * Folds one ledger-history page into the rows already loaded: one row per
 * transaction id and ledger (the page's copy wins, since index pages can
 * overlap), sorted newest-first.
 */
export const mergeTransactionsPage = ({
	transactions,
	page
}: {
	transactions: Transaction[];
	page: Transaction[];
}): Transaction[] => {
	const txKey = (tx: Transaction) => `${tx.id}-${tx.token.ledgerCanisterId}`;
	const merged: Record<string, Transaction> = {};

	for (const tx of [...transactions, ...page]) {
		merged[txKey(tx)] = tx;
	}

	return sortNewestFirst(Object.values(merged));
};

/**
 * Assembles the unified Wallet activity feed: merges the paged ICRC ledger
 * rows with the clearing rows, keeps only the tokens the wallet currently
 * surfaces, and sorts newest-first.
 */
export const mergeWalletFeed = ({
	ledgerTransactions,
	clearingTransactions,
	allowedLedgerCanisterIds
}: {
	ledgerTransactions: Transaction[];
	clearingTransactions: Transaction[];
	allowedLedgerCanisterIds: Iterable<string>;
}): Transaction[] => {
	const allowed = new Set(allowedLedgerCanisterIds);

	const merged = [...ledgerTransactions, ...clearingTransactions].filter((tx) =>
		allowed.has(tx.token.ledgerCanisterId)
	);

	return sortNewestFirst(merged);
};

/**
 * Whether a row is a settlement that lost VXP: its `amount` is a magnitude,
 * so the realized cashflow's sign rides on `qty`.
 */
export const isSettlementLoss = ({ type, qty }: Transaction): boolean =>
	type === 'Settlement' && nonNullish(qty) && qty < ZERO;

/**
 * Weekly VXP delta: the change in what the user owns over VXP-denominated
 * rows from the last 7 days. Receives / mints / rewards credit; sends / burns
 * / liquidations debit; a settlement adds its signed realized cashflow. A
 * trade only reserves the stake, and the settlement cashflow is already net
 * of it, so trades count for nothing. Result is in VXP base units; format at
 * display only.
 */
export const weeklyVxpDeltaBaseUnits = (transactions: Transaction[]): bigint => {
	const cutoffNs = BigInt(Date.now() - 7 * DAY_IN_MS) * MILLISECOND_IN_NANOSECONDS;
	let delta = ZERO;

	const recentVxpTx = transactions.filter(
		(tx) => tx.timestamp >= cutoffNs && tx.token.symbol === VXP_TOKEN.symbol
	);

	for (const tx of recentVxpTx) {
		switch (tx.type) {
			case 'Settlement':
				delta += isSettlementLoss(tx) ? -tx.amount : tx.amount;
				break;
			case 'Receive':
			case 'Mint':
			case 'Reward':
				delta += tx.amount;
				break;
			case 'Send':
			case 'Burn':
			case 'Liquidation':
				delta -= tx.amount;
				break;
			default:
				break;
		}
	}

	return delta;
};
