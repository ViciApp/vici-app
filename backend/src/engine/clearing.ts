// Typed wrappers over the clearing canister: the same method surface the app
// consumes on-chain today, re-exposed server-side. Public market-wide reads
// sign with the engine reader identity behind a short TTL cache (clearing
// rejects anonymous callers); account-scoped calls sign with the calling
// user's derived custodial identity.

import {
	fromNullable,
	isNullish,
	jsonReplacer,
	nonNullish,
	nowInBigIntNanoSeconds,
	toNullable
} from '@dfinity/utils';
import { IcrcTransferError } from '@icp-sdk/canisters/ledger/icrc';
import { Principal } from '@icp-sdk/core/principal';
import type { ClearingDid } from '../../../declarations';
import { env } from '../env';
import { ZERO } from '../lib/constants';
import { userIcIdentity } from '../lib/keys';
import { DAY_IN_MS, HOUR_IN_MS, msToNs } from '../lib/time';
import { readerClearing, userClearing, userLedger } from './actors';
import {
	cached,
	cachedByInput,
	forgetPrefix,
	getRetained,
	PUBLIC_READ_TTL_MS,
	retain
} from './cache';
import { orderRejectedError } from './order-rejections';
import { expectOk } from './result';

/** Same window the signed-in on-chain deposit grants: the approval only has to
 * outlive the deposit call that follows it. */
const COLLATERAL_APPROVAL_TTL_NS = BigInt(60) * BigInt(1_000_000_000);

/** A collateral call that ended with nothing still executing: clearing or the
 * ledger refused it, or it never got as far as signing. A retry cannot overlap
 * it. `code` is the API's stable error. */
export class CollateralRejectedError extends Error {
	readonly code: string;
	readonly status: number;

	constructor({ code, message, status = 400 }: { code: string; message: string; status?: number }) {
		super(message);
		this.code = code;
		this.status = status;
	}
}

/** A read that runs ahead of the first signed update: if it fails, nothing has
 * reached the chain. */
const beforeSigning = async <T>(read: () => Promise<T>): Promise<T> => {
	try {
		return await read();
	} catch (err: unknown) {
		if (err instanceof CollateralRejectedError) {
			throw err;
		}

		throw new CollateralRejectedError({
			code: 'collateral_unavailable',
			status: 503,
			message: `collateral read failed: ${err instanceof Error ? err.message : String(err)}`
		});
	}
};

const expectOrderOk = (result: ClearingDid.SubmitMatchedTradeResult, label: string): boolean => {
	const rejected = 'Err' in result ? orderRejectedError({ err: result.Err, label }) : undefined;

	if (nonNullish(rejected)) {
		throw rejected;
	}

	return expectOk(result, label);
};

/** The account state of a principal clearing holds no row for: exactly what
 * clearing's own refreshing read answers for it (a fresh empty account). */
const emptyAccountState = (user: Principal): ClearingDid.AccountStateResponse => ({
	assets: [],
	state: { user, reserved_margins_usd: [], cash_balances_usd: [], balances: [] },
	total_equity_usd: ZERO,
	available_margin_usd: ZERO
});

/** A custodial principal that has never deposited has no clearing account
 * yet, which is the normal state of every new account, so that one miss
 * reads as an empty account; every other error still throws. */
const accountStateOrEmpty = ({
	result,
	userId,
	label
}: {
	result: ClearingDid.GetAccountStateResult;
	userId: string;
	label: string;
}): ClearingDid.AccountStateResponse =>
	'Err' in result && 'NoAccountStateFound' in result.Err
		? emptyAccountState(userIcIdentity(userId).getPrincipal())
		: expectOk(result, label);

const expectCollateralOk = (result: { Ok: null } | { Err: unknown }, label: string): void => {
	if ('Err' in result) {
		throw new CollateralRejectedError({
			code: 'collateral_rejected',
			message: `${label} failed: ${JSON.stringify(result.Err, jsonReplacer)}`
		});
	}
};

/** The ledger and balance domain of a catalog asset. Clearing reads a missing
 * domain as Settlement and refuses any asset not allowlisted there, so a
 * ViciXp-only asset must name its domain. Answers before anything is signed,
 * since an approval pays a ledger fee whatever clearing then decides. */
const resolveCollateral = async (
	assetId: string
): Promise<{ ledgerCanisterId: string; domain: ClearingDid.BalanceDomain }> => {
	const assets = await listCollateralAssets();
	const config = assets.find(({ config: { asset_id } }) => asset_id === assetId)?.config;

	if (isNullish(config) || !config.is_enabled || !('Icrc' in config.asset)) {
		throw new CollateralRejectedError({
			code: 'unknown_asset',
			message: `no enabled ICRC collateral asset ${assetId}`
		});
	}

	const { allowed_balance_domains: allowed } = config;
	const domain =
		allowed.find((candidate) => 'Settlement' in candidate) ??
		(allowed.length === 1 ? allowed[0] : undefined);

	if (isNullish(domain)) {
		throw new CollateralRejectedError({
			code: 'unknown_asset',
			message: `collateral asset ${assetId} has no unambiguous balance domain`
		});
	}

	return { ledgerCanisterId: config.asset.Icrc.toText(), domain };
};

const approveClearing = async ({
	userId,
	ledgerCanisterId,
	amount
}: {
	userId: string;
	ledgerCanisterId: string;
	amount: bigint;
}): Promise<void> => {
	const { ledger, fee } = await beforeSigning(async () => {
		const actor = await userLedger({ userId, ledgerCanisterId });

		return { ledger: actor, fee: await actor.transactionFee({}) };
	});

	try {
		await ledger.approve({
			spender: { owner: Principal.fromText(env.ic.clearingCanisterId), subaccount: [] },
			// icrc2_transfer_from draws the amount plus its own fee from the allowance.
			amount: amount + fee,
			expires_at: nowInBigIntNanoSeconds() + COLLATERAL_APPROVAL_TTL_NS
		});
	} catch (err: unknown) {
		if (err instanceof IcrcTransferError) {
			const { errorType } = err as IcrcTransferError<Record<string, unknown>>;

			throw new CollateralRejectedError({
				code: 'InsufficientFunds' in errorType ? 'insufficient_balance' : 'collateral_rejected',
				message: `icrc2_approve failed: ${JSON.stringify(errorType, jsonReplacer)}`
			});
		}

		throw err;
	}
};

// Account-scoped calls (signed with the user's derived identity)

/** Approves clearing, then lets it pull the funds. A `resumed` attempt skips
 * the approval: the deposit may already be final, which clearing answers
 * without touching the ledger, and if it is not, the refusal lands the caller
 * back on a fresh attempt. */
export const depositCollateral = async ({
	userId,
	depositId,
	assetId,
	amount,
	resumed
}: {
	userId: string;
	depositId: string;
	assetId: string;
	amount: bigint;
	resumed: boolean;
}): Promise<void> => {
	const { ledgerCanisterId, domain } = await beforeSigning(() => resolveCollateral(assetId));

	if (!resumed) {
		await approveClearing({ userId, ledgerCanisterId, amount });
	}

	const actor = await userClearing(userId);

	expectCollateralOk(
		await actor.deposit_collateral({
			deposit_id: depositId,
			asset_id: assetId,
			amount,
			domain: toNullable(domain)
		}),
		'deposit_collateral'
	);
};

export const withdrawCollateral = async ({
	userId,
	withdrawalId,
	assetId,
	amount
}: {
	userId: string;
	withdrawalId: string;
	assetId: string;
	amount: bigint;
}): Promise<void> => {
	const { domain } = await beforeSigning(() => resolveCollateral(assetId));
	const actor = await userClearing(userId);

	expectCollateralOk(
		await actor.withdraw_collateral({
			withdrawal_id: withdrawalId,
			asset_id: assetId,
			amount,
			domain: toNullable(domain)
		}),
		'withdraw_collateral'
	);
};

export const getAccountState = async ({
	userId,
	params
}: {
	userId: string;
	params: ClearingDid.GetAccountStateParams;
}): Promise<ClearingDid.AccountStateResponse> => {
	const actor = await userClearing(userId);

	return accountStateOrEmpty({
		result: await actor.get_account_state(params),
		userId,
		label: 'get_account_state'
	});
};

export const getAccountStateQuery = async ({
	userId
}: {
	userId: string;
}): Promise<ClearingDid.AccountStateResponse> => {
	const actor = await userClearing(userId);

	return accountStateOrEmpty({
		result: await actor.get_account_state_query(),
		userId,
		label: 'get_account_state_query'
	});
};

export const getPositions = async ({
	userId
}: {
	userId: string;
}): Promise<ClearingDid.Position[]> => {
	const actor = await userClearing(userId);

	return await actor.get_positions();
};

export const getOrders = async ({
	userId
}: {
	userId: string;
}): Promise<ClearingDid.LimitOrder[]> => {
	const actor = await userClearing(userId);

	return await actor.get_orders();
};

export const getTradeHistory = async ({
	userId
}: {
	userId: string;
}): Promise<ClearingDid.Event[]> => {
	const actor = await userClearing(userId);

	return await actor.get_trade_history();
};

/** Cache keys of the books (`listSeriesOrders`). An order this process places,
 * takes or cancels changes a book, so it drops them all: the trader's next
 * read, and everyone's after, sees the order instead of a cached book. */
const SERIES_ORDERS_KEY = 'clearing:orders:';

export const submitLimitOrder = async ({
	userId,
	params
}: {
	userId: string;
	params: ClearingDid.SubmitLimitOrderParams;
}): Promise<boolean> => {
	const actor = await userClearing(userId);
	const placed = expectOrderOk(await actor.submit_limit_order(params), 'submit_limit_order');

	forgetPrefix(SERIES_ORDERS_KEY);

	return placed;
};

export const submitMarketOrder = async ({
	userId,
	params
}: {
	userId: string;
	params: ClearingDid.SubmitMarketOrderParams;
}): Promise<boolean> => {
	const actor = await userClearing(userId);
	const filled = expectOrderOk(await actor.submit_market_order(params), 'submit_market_order');

	forgetPrefix(SERIES_ORDERS_KEY);

	return filled;
};

export const cancelLimitOrder = async ({
	userId,
	params
}: {
	userId: string;
	params: ClearingDid.CancelLimitOrderParams;
}): Promise<boolean> => {
	const actor = await userClearing(userId);
	const cancelled = expectOrderOk(await actor.cancel_limit_order(params), 'cancel_limit_order');

	forgetPrefix(SERIES_ORDERS_KEY);

	return cancelled;
};

// Public market-wide reads (engine reader identity, cached)

export const listCollateralAssets = (): Promise<ClearingDid.CollateralAssetInfo[]> =>
	cached({
		key: 'clearing:collateral-assets',
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();

			return await actor.list_collateral_assets();
		}
	});

const loadSeriesOrders = async (
	seriesId: string | undefined
): Promise<ClearingDid.LimitOrder[]> => {
	const actor = await readerClearing();

	return await actor.list_orders({ series_id: toNullable(seriesId) });
};

/** The resting orders of one series' book, or of every series when none is
 * named. A resting order's price never changes, so the cached book prices any
 * order it holds, but its quantity shrinks as it fills; `fresh` reads past the
 * cache for one placed since or for its current quantity. */
export const listSeriesOrders = async ({
	seriesId,
	fresh = false
}: {
	seriesId?: string;
	fresh?: boolean;
}): Promise<ClearingDid.LimitOrder[]> =>
	fresh
		? await loadSeriesOrders(seriesId)
		: await (isNullish(seriesId) ? cached : cachedByInput)({
				key: `${SERIES_ORDERS_KEY}${seriesId ?? '*'}`,
				ttlMs: PUBLIC_READ_TTL_MS,
				load: () => loadSeriesOrders(seriesId)
			});

/** Per-principal settled-position win/total counts over an arbitrary
 * half-open window. Uncached: each read scores a bespoke window. */
const aggregateSettlementAccuracy = async (
	params: ClearingDid.AggregateSettlementAccuracyParams
): Promise<ClearingDid.SettlementAccuracyEntry[]> => {
	const actor = await readerClearing();

	return await actor.aggregate_settlement_accuracy(params);
};

/** Settled positions in a window (`calls`) and how many were net positive (`wins`). */
export interface SettledTotals {
	calls: number;
	wins: number;
}

/** Clearing scans at most this many principals per call and truncates a longer set. */
const SETTLEMENT_ACCURACY_MAX_MEMBERS = 10_000;

/**
 * Each principal's settled-position totals over [fromMs, toMs), keyed by
 * principal text, scoped to `seriesIds` when present: the settled history
 * every award judged on prediction accuracy reads (league battles, the
 * Worlds podium, tournament matches), never a client-written counter. A
 * principal with nothing settled in the window is absent; an empty member
 * set or an empty-but-present series scope answers without a call.
 */
export const settledTotalsByPrincipal = async ({
	members,
	fromMs,
	toMs,
	seriesIds
}: {
	members: Principal[];
	fromMs: number;
	toMs: number;
	seriesIds?: string[];
}): Promise<Map<string, SettledTotals>> => {
	const totals = new Map<string, SettledTotals>();

	if (members.length === 0 || (nonNullish(seriesIds) && seriesIds.length === 0)) {
		return totals;
	}

	// De-duplicated before chunking: clearing only de-duplicates within one call.
	const unique = [...new Set(members.map((member) => member.toText()))].map((text) =>
		Principal.fromText(text)
	);
	const chunks: Principal[][] = [];

	for (let start = 0; start < unique.length; start += SETTLEMENT_ACCURACY_MAX_MEMBERS) {
		chunks.push(unique.slice(start, start + SETTLEMENT_ACCURACY_MAX_MEMBERS));
	}

	const results = await Promise.all(
		chunks.map((chunk) =>
			aggregateSettlementAccuracy({
				members: chunk,
				from_ts: toNullable(msToNs(fromMs)),
				to_ts: toNullable(msToNs(toMs)),
				series_ids: toNullable(seriesIds)
			})
		)
	);

	for (const entry of results.flat()) {
		const key = entry.principal.toText();
		const previous = totals.get(key) ?? { calls: 0, wins: 0 };

		totals.set(key, {
			calls: previous.calls + Number(entry.settled_count),
			wins: previous.wins + Number(entry.win_count)
		});
	}

	return totals;
};

/** The members' settled-position totals over [fromMs, toMs), summed. */
export const settledTotals = async (params: {
	members: Principal[];
	fromMs: number;
	toMs: number;
	seriesIds?: string[];
}): Promise<SettledTotals> => {
	let calls = 0;
	let wins = 0;

	for (const member of (await settledTotalsByPrincipal(params)).values()) {
		calls += member.calls;
		wins += member.wins;
	}

	return { calls, wins };
};

/** The per-participant settlement plan for a resolved series. Uncached: it
 * is read once per settlement to fan out resolved-result rows, and a stale
 * plan would fan out against superseded positions. */
export const getSettlementPlan = async (
	seriesId: string
): Promise<ClearingDid.SettlementPlan | undefined> => {
	const actor = await readerClearing();

	return fromNullable(await actor.get_settlement_plan(seriesId));
};

const settlementKey = (seriesId: string): string => `clearing:settlement:${seriesId}`;

/** A Finalised plan is immutable: clearing's settle path returns early on one
 * and nothing rewrites or removes it, so a catalog-wide read must not pay for
 * it twice. Anything else is still moving (a Planned / Executing view) or may
 * yet appear (no view), and stays on the TTL. Only views the engine returned
 * as Finalised are kept, so unknown ids in a request cannot grow this. */
const retainIfFinalised = ({
	seriesId,
	view
}: {
	seriesId: string;
	view: ClearingDid.SettlementStatusView | undefined;
}): void => {
	if (nonNullish(view) && 'Finalised' in view.status) {
		retain({ key: settlementKey(seriesId), value: view });
	}
};

export const getSettlementStatus = async (
	seriesId: string
): Promise<ClearingDid.SettlementStatusView | undefined> => {
	const key = settlementKey(seriesId);
	const finalised = getRetained<ClearingDid.SettlementStatusView>(key);

	if (nonNullish(finalised)) {
		return finalised;
	}

	const view = await cachedByInput({
		key,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();

			return fromNullable(await actor.get_settlement_status(seriesId));
		}
	});

	retainIfFinalised({ seriesId, view });

	return view;
};

/** The settlement views of a series set, one canister read per call however
 * many ids it carries. Series with no plan are absent from the result. */
export const listSettlementStatuses = async (
	seriesIds: string[]
): Promise<ClearingDid.SettlementStatusView[]> => {
	const views: ClearingDid.SettlementStatusView[] = [];
	const unread: string[] = [];

	for (const seriesId of seriesIds) {
		const finalised = getRetained<ClearingDid.SettlementStatusView>(settlementKey(seriesId));

		if (nonNullish(finalised)) {
			views.push(finalised);
		} else {
			unread.push(seriesId);
		}
	}

	if (unread.length === 0) {
		return views;
	}

	const statuses = await cachedByInput({
		key: `clearing:settlements:${JSON.stringify(unread)}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();

			return await actor.list_series_settlement_statuses({ series_ids: unread });
		}
	});

	for (const { series_id: seriesId, status } of statuses) {
		const view = fromNullable(status);

		retainIfFinalised({ seriesId, view });

		if (nonNullish(view)) {
			views.push(view);
		}
	}

	return views;
};

/** Drains the settled-series cursor to completion, exactly like the app's
 * canister wrapper. */
export const listSettledSeries = (
	params?: ClearingDid.ListSettledSeriesParams
): Promise<string[]> =>
	cached({
		key: `clearing:settled:${JSON.stringify(params ?? {}, jsonReplacer)}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();
			const balanceDomain = params?.balance_domain ?? toNullable();
			const pageLimit = params?.limit ?? toNullable();
			const items: string[] = [];
			let startAfter = params?.start_after ?? toNullable();

			for (;;) {
				const page = await actor.list_settled_series({
					start_after: startAfter,
					limit: pageLimit,
					balance_domain: balanceDomain
				});

				items.push(...page.items);

				const next = fromNullable(page.next_cursor);

				if (isNullish(next)) {
					return items;
				}

				startAfter = toNullable(next);
			}
		}
	});

/** Width of one candle, matching the engine's UTC-aligned buckets. */
const candleWidthNs = (interval: ClearingDid.PriceHistoryInterval): bigint =>
	msToNs('Hour' in interval ? HOUR_IN_MS : DAY_IN_MS);

/** The lower bound moves back to the start of its candle, so every chart
 * opened within one candle shares a key instead of each "now minus a period"
 * taking an entry of its own. The first candle then covers its whole bucket. */
export const getSeriesPriceHistory = ({
	seriesId,
	interval,
	startTimeNs,
	endTimeNs
}: {
	seriesId: string;
	interval: ClearingDid.PriceHistoryInterval;
	startTimeNs?: bigint;
	endTimeNs?: bigint;
}): Promise<ClearingDid.SeriesPriceCandle[]> => {
	const widthNs = candleWidthNs(interval);
	const candleStartNs = isNullish(startTimeNs) ? undefined : (startTimeNs / widthNs) * widthNs;

	return cachedByInput({
		key: `clearing:candles:${seriesId}:${JSON.stringify(interval)}:${candleStartNs ?? ''}:${endTimeNs ?? ''}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();
			const { candles } = await actor.get_series_price_history({
				series_id: seriesId,
				interval,
				start_time: toNullable(candleStartNs),
				end_time: toNullable(endTimeNs)
			});

			return candles;
		}
	});
};

export const listSeriesTradeHistory = ({
	seriesId,
	startAfter,
	limit
}: {
	seriesId: string;
	startAfter?: bigint;
	limit?: bigint;
}): Promise<ClearingDid.SeriesTradeHistoryPage> =>
	cachedByInput({
		key: `clearing:trades:${seriesId}:${startAfter ?? ''}:${limit ?? ''}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();

			return await actor.list_series_trade_history({
				series_id: seriesId,
				start_after: toNullable(startAfter),
				limit: toNullable(limit)
			});
		}
	});

const USD_DECIMALS_KEY = 'clearing:usd-decimals';

/** The decimals of clearing's USD base units, the scale its traded volumes
 * are in. Fixed for the life of the canister, so read once. */
export const getUsdDecimals = async (): Promise<number> => {
	const known = getRetained<number>(USD_DECIMALS_KEY);

	if (nonNullish(known)) {
		return known;
	}

	const actor = await readerClearing();
	const decimals = await actor.get_usd_decimals();

	retain({ key: USD_DECIMALS_KEY, value: decimals });

	return decimals;
};

export const listSeriesTradedVolumes = (
	seriesIds: string[]
): Promise<ClearingDid.SeriesTradedVolume[]> =>
	cachedByInput({
		key: `clearing:volumes:${JSON.stringify(seriesIds)}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const actor = await readerClearing();

			return await actor.list_series_traded_volumes({ series_ids: seriesIds });
		}
	});

/** Drains the leaderboard cursor (bounded by maxPages), like the app. */
export const listLeaderboard = async ({
	window,
	members,
	pageLimit,
	maxPages
}: {
	window: ClearingDid.LeaderboardWindow;
	members?: Principal[];
	pageLimit?: bigint;
	maxPages?: number;
}): Promise<{ items: ClearingDid.LeaderboardEntry[]; total: bigint }> => {
	const actor = await readerClearing();
	const items: ClearingDid.LeaderboardEntry[] = [];
	let startAfter: [] | [bigint] = toNullable();
	let total = BigInt(0);
	let pages = 0;

	while (isNullish(maxPages) || pages < maxPages) {
		const page = await actor.list_leaderboard({
			window,
			members: isNullish(members) ? toNullable() : toNullable(members),
			start_after: startAfter,
			limit: isNullish(pageLimit) ? toNullable() : toNullable(pageLimit)
		});

		const { items: pageItems, total: pageTotal } = page;

		items.push(...pageItems);
		total = pageTotal;
		pages += 1;

		const next = fromNullable(page.next_cursor);

		if (isNullish(next)) {
			break;
		}

		startAfter = toNullable(next);
	}

	return { items, total };
};

/** The deepest page a public standings read may ask for. */
export const GLOBAL_LEADERBOARD_PAGE_LIMIT_MAX = 500;

/** Pages one public standings read drains. */
const GLOBAL_LEADERBOARD_MAX_PAGES = 5;

/** The global standings of one window, read once at the deepest a public
 * request may ask for and cached per window: a shallower request reads a
 * prefix of the same ranking, so `pageLimit` never reaches the cache key. */
export const listGlobalLeaderboard = async ({
	window,
	pageLimit
}: {
	window: ClearingDid.LeaderboardWindow;
	pageLimit: number;
}): Promise<{ items: ClearingDid.LeaderboardEntry[]; total: bigint }> => {
	const { items, total } = await cached({
		key: `clearing:leaderboard:${JSON.stringify(window)}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () =>
			await listLeaderboard({
				window,
				pageLimit: BigInt(GLOBAL_LEADERBOARD_PAGE_LIMIT_MAX),
				maxPages: GLOBAL_LEADERBOARD_MAX_PAGES
			})
	});

	return { items: items.slice(0, pageLimit * GLOBAL_LEADERBOARD_MAX_PAGES), total };
};
