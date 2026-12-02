// Worlds standings. Two windows per affiliation, both recomputed on read
// over the CURRENT opted-in roster from settled history (each member's
// settled calls, read from the clearing canister, never a client-written
// counter, and reused for a few minutes across reads): the lifetime window
// over all time (a joining member brings their full record; a leaver takes
// it away) and the monthly window over the month so far. Both are views. A CLOSED month is different: its ranking is
// computed once from the same settled history and frozen as immutable
// snapshot rows (write-once by primary key plus the all-or-nothing month
// gate, a per-month marker that also records a month with no podium), so
// podium awards and champion cups can never drift as the roster later
// churns.

import { isNullish, nonNullish } from '@dfinity/utils';
import { settledTotalsByUser } from '../auth/identity';
import { query, tx } from '../db/client';
import { cached, SETTLED_STANDINGS_TTL_MS } from '../engine/cache';
import { logger } from '../lib/logger';
import {
	MONTH_ANCHOR_RE,
	monthAnchorFromMs,
	monthWindowSoFar,
	previousMonthAnchor,
	recentMonthWindowSoFar
} from '../lib/time';
import { WORLDS_OPTED_IN_SQL } from '../profiles/profile';
import { AFFILIATION_KINDS, type AffiliationKind } from './affiliations';

export class AffiliationStatsError extends Error {}

/** Minimum resolved calls before an affiliation can rank; below this the
 * accuracy is too noisy to compare. */
export const MIN_CALLS_FOR_RANK = 50;

export interface AffiliationStats {
	affiliationIdentifier: string;
	kind: AffiliationKind;
	totalCalls: number;
	wins: number;
	monthAnchor: string;
	monthTotalCalls: number;
	monthWins: number;
	updatedAtMs: number;
}

/**
 * Shared rank comparator: accuracy desc, calls desc (rewards depth),
 * identifier asc as the deterministic tie-break. The leaderboard, the podium
 * and the champion history all rank through this so they can never diverge.
 */
const compareAffiliationRank =
	({
		accuracyOf,
		callsOf
	}: {
		accuracyOf: (doc: AffiliationStats) => number;
		callsOf: (doc: AffiliationStats) => number;
	}) =>
	(a: AffiliationStats, b: AffiliationStats): number => {
		const accuracyDelta = accuracyOf(b) - accuracyOf(a);

		if (accuracyDelta !== 0) {
			return accuracyDelta;
		}

		const callsDelta = callsOf(b) - callsOf(a);

		if (callsDelta !== 0) {
			return callsDelta;
		}

		return a.affiliationIdentifier < b.affiliationIdentifier
			? -1
			: a.affiliationIdentifier > b.affiliationIdentifier
				? 1
				: 0;
	};

const monthlyComparator = compareAffiliationRank({
	accuracyOf: (doc) => (doc.monthTotalCalls > 0 ? doc.monthWins / doc.monthTotalCalls : 0),
	callsOf: (doc) => doc.monthTotalCalls
});

/** Lifetime settled calls and wins per affiliation identifier. */
type LifetimeTallies = Map<string, { totalCalls: number; wins: number }>;

/**
 * Lifetime tally per affiliation of a kind over the current opted-in roster:
 * each member contributes their settled calls and wins over all time, read
 * from the clearing canister like the month window, so a joining member
 * brings their full record and a leaver takes it away. Members who opted out
 * of Worlds sharing (preferences.sharing.worldsOptIn === false) or have
 * settled nothing contribute nothing. Shared by every read of the kind for
 * {@link SETTLED_STANDINGS_TTL_MS}.
 */
const lifetimeTallies = ({
	kind,
	nowMs
}: {
	kind: AffiliationKind;
	nowMs: number;
}): Promise<LifetimeTallies> =>
	cached({
		key: `worlds-lifetime:${kind}`,
		ttlMs: SETTLED_STANDINGS_TTL_MS,
		load: async () => {
			const members = await query<{ member_user_id: string; affiliation_identifier: string }>(
				`select a.member_user_id, a.affiliation_identifier
				 from affiliations a
				 left join profiles p on p.user_id = a.member_user_id
				 where a.kind = $1
				   and ${WORLDS_OPTED_IN_SQL}`,
				[kind]
			);
			const settled = await settledTotalsByUser({
				userIds: members.map((m) => m.member_user_id),
				fromMs: 0,
				toMs: nowMs
			});
			const tallies: LifetimeTallies = new Map();

			for (const { member_user_id, affiliation_identifier } of members) {
				const totals = settled.get(member_user_id);

				if (nonNullish(totals)) {
					const bucket = tallies.get(affiliation_identifier) ?? { totalCalls: 0, wins: 0 };

					bucket.totalCalls += totals.calls;
					bucket.wins += totals.wins;
					tallies.set(affiliation_identifier, bucket);
				}
			}

			return tallies;
		}
	});

type MonthTallies = Map<string, { monthTotalCalls: number; monthWins: number }>;

/**
 * Each affiliation's settled calls and wins over the month so far (see
 * {@link monthWindowSoFar}), read from the clearing canister through the
 * helper league battles are scored with. A member counts when opted in to
 * Worlds sharing and holding a slot joined before the window ends, so a join
 * after close can neither collect the prize nor lift the ranking.
 */
const settledMonthTallies = async ({
	kind,
	monthAnchor,
	nowMs
}: {
	kind: AffiliationKind;
	monthAnchor: string;
	nowMs: number;
}): Promise<MonthTallies> => {
	const tallies: MonthTallies = new Map();
	const window = monthWindowSoFar({ monthAnchor, nowMs });

	if (isNullish(window)) {
		return tallies;
	}

	const members = await query<{ member_user_id: string; affiliation_identifier: string }>(
		`select a.member_user_id, a.affiliation_identifier
		 from affiliations a
		 left join profiles p on p.user_id = a.member_user_id
		 where a.kind = $1
		   and a.joined_at_ms < $2
		   and ${WORLDS_OPTED_IN_SQL}`,
		[kind, window.toMs]
	);
	const settled = await settledTotalsByUser({
		userIds: members.map((m) => m.member_user_id),
		fromMs: window.fromMs,
		toMs: window.toMs
	});

	for (const { member_user_id, affiliation_identifier } of members) {
		const totals = settled.get(member_user_id);

		if (nonNullish(totals)) {
			const bucket = tallies.get(affiliation_identifier) ?? { monthTotalCalls: 0, monthWins: 0 };

			bucket.monthTotalCalls += totals.calls;
			bucket.monthWins += totals.wins;
			tallies.set(affiliation_identifier, bucket);
		}
	}

	return tallies;
};

/**
 * {@link settledMonthTallies} for display, shared by every read of the same
 * kind and month for {@link SETTLED_STANDINGS_TTL_MS}, and only for the months
 * {@link recentMonthWindowSoFar} scores. The open and the
 * closed month are cached apart, so a tally read just before the close is
 * never served as the closed month's. The freeze never reads through this.
 */
const displayMonthTallies = async ({
	kind,
	monthAnchor,
	nowMs
}: {
	kind: AffiliationKind;
	monthAnchor: string;
	nowMs: number;
}): Promise<MonthTallies> => {
	const window = recentMonthWindowSoFar({ monthAnchor, nowMs });

	if (isNullish(window)) {
		return new Map();
	}

	return await cached({
		key: `worlds-month:${kind}:${monthAnchor}:${window.closed ? 'closed' : 'open'}`,
		ttlMs: SETTLED_STANDINGS_TTL_MS,
		load: async () => await settledMonthTallies({ kind, monthAnchor, nowMs })
	});
};

/**
 * Single-affiliation stats for the detail page: both windows recomputed live
 * over the current opted-in roster. Undefined when the affiliation has
 * neither lifetime nor current-month activity ("unranked / no data").
 */
export const getAffiliationStats = async ({
	kind,
	affiliationIdentifier,
	nowMs = Date.now()
}: {
	kind: AffiliationKind;
	affiliationIdentifier: string;
	nowMs?: number;
}): Promise<AffiliationStats | undefined> => {
	const anchor = monthAnchorFromMs(nowMs);
	const lifetime = (await lifetimeTallies({ kind, nowMs })).get(affiliationIdentifier);
	const month = (await displayMonthTallies({ kind, monthAnchor: anchor, nowMs })).get(
		affiliationIdentifier
	);

	if (isNullish(lifetime) && isNullish(month)) {
		return;
	}

	return {
		kind,
		affiliationIdentifier,
		totalCalls: lifetime?.totalCalls ?? 0,
		wins: lifetime?.wins ?? 0,
		monthAnchor: anchor,
		monthTotalCalls: month?.monthTotalCalls ?? 0,
		monthWins: month?.monthWins ?? 0,
		updatedAtMs: nowMs
	};
};

/**
 * Ranked all-time leaderboard for a kind over the current opted-in roster;
 * an affiliation surfaces once its roster's combined lifetime clears
 * MIN_CALLS_FOR_RANK. Sort: lifetime accuracy desc, calls desc, id asc.
 */
export const listAffiliationStats = async ({
	kind,
	limit,
	nowMs = Date.now()
}: {
	kind: AffiliationKind;
	limit?: number;
	nowMs?: number;
}): Promise<AffiliationStats[]> => {
	const anchor = monthAnchorFromMs(nowMs);
	const lifetime = await lifetimeTallies({ kind, nowMs });
	const monthly = await displayMonthTallies({ kind, monthAnchor: anchor, nowMs });

	const stats: AffiliationStats[] = [];

	for (const [affiliationIdentifier, life] of lifetime) {
		if (life.totalCalls >= MIN_CALLS_FOR_RANK) {
			const month = monthly.get(affiliationIdentifier);

			stats.push({
				kind,
				affiliationIdentifier,
				totalCalls: life.totalCalls,
				wins: life.wins,
				monthAnchor: anchor,
				monthTotalCalls: month?.monthTotalCalls ?? 0,
				monthWins: month?.monthWins ?? 0,
				updatedAtMs: nowMs
			});
		}
	}

	stats.sort(
		compareAffiliationRank({
			accuracyOf: (doc) => (doc.totalCalls > 0 ? doc.wins / doc.totalCalls : 0),
			callsOf: (doc) => doc.totalCalls
		})
	);

	return nonNullish(limit) && limit > 0 ? stats.slice(0, limit) : stats;
};

/** Month-scoped rows for the affiliations clearing MIN_CALLS_FOR_RANK. The
 * lifetime fields mirror the monthly window (the podium reads only that). */
const rankEligibleMonthlyRows = ({
	kind,
	monthAnchor,
	nowMs,
	monthly
}: {
	kind: AffiliationKind;
	monthAnchor: string;
	nowMs: number;
	monthly: MonthTallies;
}): AffiliationStats[] => {
	const rows: AffiliationStats[] = [];

	for (const [affiliationIdentifier, m] of monthly) {
		if (m.monthTotalCalls >= MIN_CALLS_FOR_RANK) {
			rows.push({
				kind,
				affiliationIdentifier,
				totalCalls: m.monthTotalCalls,
				wins: m.monthWins,
				monthAnchor,
				monthTotalCalls: m.monthTotalCalls,
				monthWins: m.monthWins,
				updatedAtMs: nowMs
			});
		}
	}

	return rows;
};

/**
 * The rank-eligible rows of a closed month computed from settled history:
 * what the freeze captures and the podium pays from, over [month start,
 * month close). Read straight from clearing, never from the display cache.
 */
export const settledMonthlyRows = async ({
	kind,
	monthAnchor,
	nowMs
}: {
	kind: AffiliationKind;
	monthAnchor: string;
	nowMs: number;
}): Promise<AffiliationStats[]> =>
	rankEligibleMonthlyRows({
		kind,
		monthAnchor,
		nowMs,
		monthly: await settledMonthTallies({ kind, monthAnchor, nowMs })
	});

interface AffiliationStatsRow {
	kind: AffiliationKind;
	affiliation_identifier: string;
	month_anchor: string;
	total_calls: number;
	wins: number;
	month_total_calls: number;
	month_wins: number;
	updated_at_ms: string;
}

const shapeSnapshot = (row: AffiliationStatsRow): AffiliationStats => ({
	kind: row.kind,
	affiliationIdentifier: row.affiliation_identifier,
	monthAnchor: row.month_anchor,
	totalCalls: row.total_calls,
	wins: row.wins,
	monthTotalCalls: row.month_total_calls,
	monthWins: row.month_wins,
	updatedAtMs: Number(row.updated_at_ms)
});

/** Whether a closed month is already frozen for a kind: the all-or-nothing
 * gate the freeze checks before it reads clearing. The month's freeze marker
 * answers for a month frozen with no rank-eligible affiliation; snapshot rows
 * without a marker were frozen by a release that wrote none. */
export const hasFrozenMonthlySnapshot = async ({
	kind,
	monthAnchor
}: {
	kind: AffiliationKind;
	monthAnchor: string;
}): Promise<boolean> => {
	const rows = await query<{ ok: number }>(
		`select 1 as ok from affiliation_month_freezes where kind = $1 and month_anchor = $2
		 union all
		 select 1 as ok from affiliation_stats where kind = $1 and month_anchor = $2
		 limit 1`,
		[kind, monthAnchor]
	);

	return nonNullish(rows[0]);
};

/**
 * Freeze a closed month's ranking for a kind. The first freeze records the
 * month and writes the whole rank-eligible set as immutable rows, an empty
 * set included; every later call sees the month frozen and leaves it
 * untouched without reading clearing again, so the frozen ranking never
 * grows or drifts. Only closed months can freeze.
 */
export const freezeMonthlySnapshots = async ({
	kind,
	monthAnchor,
	nowMs = Date.now()
}: {
	kind: AffiliationKind;
	monthAnchor: string;
	nowMs?: number;
}): Promise<{ frozen: number; alreadyFrozen: boolean }> => {
	if (!MONTH_ANCHOR_RE.test(monthAnchor)) {
		throw new AffiliationStatsError(`invalid monthAnchor "${monthAnchor}" (expected YYYY-MM).`);
	}

	if (monthAnchor >= monthAnchorFromMs(nowMs)) {
		throw new AffiliationStatsError(`month ${monthAnchor} is not yet closed.`);
	}

	if (await hasFrozenMonthlySnapshot({ kind, monthAnchor })) {
		return { frozen: 0, alreadyFrozen: true };
	}

	const rows = await settledMonthlyRows({ kind, monthAnchor, nowMs });

	// One transaction for the marker and the whole set. The marker goes first:
	// a racing freeze waits on it, then finds the month taken and writes
	// nothing, so whoever commits first owns the month.
	return await tx(async (q) => {
		const claimed = await q<{ ok: number }>(
			`insert into affiliation_month_freezes (kind, month_anchor, frozen_at_ms)
			 values ($1, $2, $3)
			 on conflict (kind, month_anchor) do nothing
			 returning 1 as ok`,
			[kind, monthAnchor, nowMs]
		);

		if (claimed.length === 0) {
			return { frozen: 0, alreadyFrozen: true };
		}

		let frozen = 0;

		for (const row of rows) {
			const inserted = await q<{ ok: number }>(
				`insert into affiliation_stats (kind, affiliation_identifier, month_anchor,
				   total_calls, wins, month_total_calls, month_wins, updated_at_ms)
				 values ($1, $2, $3, $4, $5, $6, $7, $8)
				 on conflict (kind, affiliation_identifier, month_anchor) do nothing
				 returning 1 as ok`,
				[
					kind,
					row.affiliationIdentifier,
					monthAnchor,
					row.totalCalls,
					row.wins,
					row.monthTotalCalls,
					row.monthWins,
					nowMs
				]
			);

			frozen += inserted.length;
		}

		return { frozen, alreadyFrozen: false };
	});
};

/** A closed month's frozen ranking: the immutable rows the freeze wrote from
 * settled history, ranked by the leaderboard's rule. Empty until the month
 * is frozen; the podium pays from this and nothing else. */
export const frozenMonthlyRanking = async ({
	kind,
	monthAnchor
}: {
	kind: AffiliationKind;
	monthAnchor: string;
}): Promise<AffiliationStats[]> => {
	const rows = await query<AffiliationStatsRow>(
		`select kind, affiliation_identifier, month_anchor, total_calls, wins,
		        month_total_calls, month_wins, updated_at_ms::text
		 from affiliation_stats
		 where kind = $1 and month_anchor = $2 and month_total_calls >= $3`,
		[kind, monthAnchor, MIN_CALLS_FOR_RANK]
	);

	return rows.map(shapeSnapshot).sort(monthlyComparator);
};

export interface AffiliationChampionship {
	monthAnchor: string;
	accuracy: number;
	monthTotalCalls: number;
}

/**
 * Champion history for one affiliation: every frozen month in which it
 * finished first in its kind's ranking. Only frozen months confer a cup; a
 * month with no freeze yet contributes nothing.
 */
export const listAffiliationChampionships = async ({
	kind,
	affiliationIdentifier
}: {
	kind: AffiliationKind;
	affiliationIdentifier: string;
}): Promise<AffiliationChampionship[]> => {
	const rows = await query<AffiliationStatsRow>(
		`select kind, affiliation_identifier, month_anchor, total_calls, wins,
		        month_total_calls, month_wins, updated_at_ms::text
		 from affiliation_stats
		 where kind = $1 and month_total_calls >= $2`,
		[kind, MIN_CALLS_FOR_RANK]
	);

	const byMonth = new Map<string, AffiliationStats[]>();

	for (const row of rows) {
		const doc = shapeSnapshot(row);
		const bucket = byMonth.get(doc.monthAnchor);

		if (nonNullish(bucket)) {
			bucket.push(doc);
		} else {
			byMonth.set(doc.monthAnchor, [doc]);
		}
	}

	const championships: AffiliationChampionship[] = [];

	for (const [monthAnchor, bucket] of byMonth) {
		bucket.sort(monthlyComparator);

		const [winner] = bucket;

		if (nonNullish(winner) && winner.affiliationIdentifier === affiliationIdentifier) {
			championships.push({
				monthAnchor,
				accuracy: winner.monthWins / winner.monthTotalCalls,
				monthTotalCalls: winner.monthTotalCalls
			});
		}
	}

	return championships.sort((a, b) =>
		a.monthAnchor < b.monthAnchor ? 1 : a.monthAnchor > b.monthAnchor ? -1 : 0
	);
};

/**
 * Worker job: freeze the just-closed month for both kinds. Real scheduling
 * replaces the lazy claim-time freeze, but stays idempotent with it (both
 * paths share the all-or-nothing month gate), so whichever runs first owns
 * the month and the other is a no-op. Each kind freezes on its own: one that
 * fails is logged and reported, retried on the next run, and never keeps the
 * other kind from freezing.
 */
export const freezeClosedMonth = async (
	nowMs = Date.now()
): Promise<{ monthAnchor: string; frozen: number; failedKinds: AffiliationKind[] }> => {
	const monthAnchor = previousMonthAnchor(nowMs);
	const failedKinds: AffiliationKind[] = [];
	let frozen = 0;

	for (const kind of AFFILIATION_KINDS) {
		try {
			const result = await freezeMonthlySnapshots({ kind, monthAnchor, nowMs });

			frozen += result.frozen;
		} catch (err) {
			logger.error(`worlds month ${monthAnchor} freeze failed for ${kind}:`, err);
			failedKinds.push(kind);
		}
	}

	return { monthAnchor, frozen, failedKinds };
};
