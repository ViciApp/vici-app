import type { AffiliationKind } from '#lib/types/affiliation.ts';

/**
 * A single affiliation's standings row for a Worlds kind: two parallel
 * windows, lifetime and monthly.
 *
 * The API recomputes both on read over the affiliation's current opted-in
 * roster (`backend/src/worlds/affiliation-stats.ts`), so a member who leaves
 * or opts out drops out of the next read. A closed month is ranked once from
 * settled history and frozen, so podium awards and champion cups stay stable
 * as the roster churns; on a frozen row the lifetime fields mirror the
 * monthly ones (the row is scoped to that month).
 */
export interface AffiliationStatsDoc {
	/** External id: matches `AffiliationDoc.affiliationIdentifier`. */
	affiliationIdentifier: string;
	/** Same kind as `AffiliationDoc.kind`. */
	kind: AffiliationKind;
	/** Lifetime resolved-call count across the current roster. */
	totalCalls: number;
	/** Lifetime correct calls (the lifetime numerator). */
	wins: number;
	/** YYYY-MM tag that anchors the monthly window. */
	monthAnchor: string;
	/** Resolved calls in `monthAnchor`. */
	monthTotalCalls: number;
	/** Correct calls in `monthAnchor`. */
	monthWins: number;
	/** Last write / recompute timestamp (ms). */
	updatedAtMs: number;
}

/**
 * Real per-affiliation member tally for a Worlds kind. Returned by
 * the `listWorldsMemberCounts` aggregate so a surface that only needs
 * "N members" doesn't page the full roster.
 */
export interface AffiliationMemberCount {
	affiliationIdentifier: string;
	kind: AffiliationKind;
	memberCount: number;
}

/**
 * A single past month an affiliation finished first in its kind:
 * one champion "cup". Derived from the frozen monthly snapshots, so
 * this list grows one entry per closed month with a ranked leader
 * (there is no scheduled season-conclusion job: see
 * `listAffiliationChampionships` in the API).
 */
export interface AffiliationChampionship {
	/** YYYY-MM of the month the affiliation topped its kind. */
	monthAnchor: string;
	/** Frozen month accuracy at the time of the win (0..1). */
	accuracy: number;
	/** Resolved calls behind that month's win. */
	monthTotalCalls: number;
}

/**
 * Minimum resolved-call count before an affiliation appears on the
 * ranked leaderboard. Below this, accuracy is too noisy to be
 * meaningful (a single-member school at 1/1 = 100% would otherwise
 * top the chart). A product decision: a low bar for the first launch
 * keeps the leaderboard populated as activity ramps.
 */
export const MIN_CALLS_FOR_RANK = 50;
