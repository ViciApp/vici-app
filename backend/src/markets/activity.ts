// The activity behind a market's price, for the public market detail: the
// notional traded over the last day and how many VICI accounts hold a call on
// it. Both come from the engine; the cumulative volume is not repeated here,
// the batch volumes read already serves it.

import { nonNullish } from '@dfinity/utils';
import type { Principal } from '@icp-sdk/core/principal';
import { query } from '../db/client';
import type { ClearingDid } from '../declarations';
import { cached } from '../engine/cache';
import * as clearing from '../engine/clearing';
import { ZERO } from '../lib/constants';
import { userIcIdentity } from '../lib/keys';
import { DAY_IN_MS, MINUTE_IN_MS, msToNs } from '../lib/time';

/** The span of the "24 hours" figure. */
export const MARKET_ACTIVITY_WINDOW_MS = DAY_IN_MS;

/** How long one market's figures are served before the engine is read again;
 * also the `max-age` the route answers with. */
export const MARKET_ACTIVITY_TTL_MS = MINUTE_IN_MS;

/** Accounts open slowly and the callers count is a rounded public figure, so
 * the roster is reread at most this often. */
const CALLER_ROSTER_TTL_MS = 5 * MINUTE_IN_MS;

export interface MarketActivity {
	/** Notional traded on the market in the window, in clearing's USD base
	 * units: the same scale and formula as its cumulative traded volume. */
	volume24h: bigint;
	/** VICI accounts holding a non-flat position on the market now. */
	callers: number;
}

/** One trade's notional (`qty · price`) in USD base units, truncated the way
 * clearing truncates it when it folds the trade into the cumulative volume,
 * so the day's figure never disagrees with the total. */
export const tradeNotional = ({
	trade: {
		qty,
		price: { decimal }
	},
	usdDecimals
}: {
	trade: Pick<ClearingDid.SeriesTradePoint, 'qty' | 'price'>;
	usdDecimals: number;
}): bigint => {
	const base = qty * decimal.value;
	const delta = usdDecimals - decimal.decimals;

	return delta >= 0 ? base * BigInt(10) ** BigInt(delta) : base / BigInt(10) ** BigInt(-delta);
};

// Derivation is deterministic for a fixed root secret, so a principal once
// derived never changes; bounded by the number of accounts.
const derivedPrincipals = new Map<string, Principal>();

const custodialPrincipal = (userId: string): Principal => {
	const known = derivedPrincipals.get(userId);

	if (nonNullish(known)) {
		return known;
	}

	const principal = userIcIdentity(userId).getPrincipal();

	derivedPrincipals.set(userId, principal);

	return principal;
};

/** The custodial principal of every account that is not hard-deleted: the
 * only identities a VICI call is made under. The market maker has no
 * account, so its quotes are never counted as a caller. */
const callerRoster = (): Promise<Principal[]> =>
	cached({
		key: 'markets:caller-roster',
		ttlMs: CALLER_ROSTER_TTL_MS,
		load: async () => {
			const rows = await query<{ id: string }>(
				`select id from users where hard_deleted_at is null`
			);

			return rows.map(({ id }) => custodialPrincipal(id));
		}
	});

const volumeSince = async ({
	seriesId,
	sinceNs
}: {
	seriesId: string;
	sinceNs: bigint;
}): Promise<bigint> => {
	const [trades, usdDecimals] = await Promise.all([
		clearing.listAllSeriesTrades(seriesId),
		clearing.getUsdDecimals()
	]);

	return trades
		.filter(({ timestamp }) => timestamp >= sinceNs)
		.reduce((sum, trade) => sum + tradeNotional({ trade, usdDecimals }), ZERO);
};

export const getMarketActivity = (seriesId: string): Promise<MarketActivity> =>
	cached({
		key: `markets:activity:${seriesId}`,
		ttlMs: MARKET_ACTIVITY_TTL_MS,
		load: async () => {
			const sinceNs = msToNs(Date.now() - MARKET_ACTIVITY_WINDOW_MS);
			const [volume24h, callers] = await Promise.all([
				volumeSince({ seriesId, sinceNs }),
				callerRoster().then((principals) => clearing.countSeriesHolders({ seriesId, principals }))
			]);

			return { volume24h, callers };
		}
	});
