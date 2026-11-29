import type { PrincipalText } from '@dfinity/zod-schemas';

/**
 * Per-user, per-month gameplay stats behind the two monthly album awards:
 *
 *  - **sharpest-eye**: the month's top-3 by accuracy among users with at
 *    least {@link MONTHLY_MIN_CALLS} resolved calls (gold / silver / bronze).
 *  - **bold-caller**: the month's best accuracy among users whose *median*
 *    consensus-at-call is below {@link BOLD_CALLER_MEDIAN_THRESHOLD} (i.e.
 *    they habitually back sides the market thinks are unlikely).
 *
 * The API's `user_monthly_stats` table keeps this shape (one row per user
 * and month, `monthWins <= monthCalls` checked), but the awards do not read
 * it: `getMonthlyLeaderboard` (`backend/src/profiles/stats.ts`) scores
 * sharpest-eye on read from settled history, so no client-written counter
 * can move the podium, and serves bold-caller empty.
 */
export interface UserMonthlyStatsDoc {
	/** Owner principal: matches the first key segment. */
	owner: PrincipalText;
	/** `YYYY-MM` tag that anchors the month: matches the second key segment. */
	monthAnchor: string;
	/** Resolved calls in this month. */
	monthCalls: number;
	/** Correct calls in this month (the numerator for accuracy). */
	monthWins: number;
	/**
	 * Consensus-at-call prices (0..1) for this month's calls, bounded to
	 * {@link MONTHLY_CONSENSUS_LIMIT}. The exact median is computed on read in
	 * `getMonthlyLeaderboard` to gate the bold-caller award. Bounded so the
	 * doc payload stays tight; once the cap is reached the FE keeps the most
	 * recent values (the median of a few hundred calls is stable enough for
	 * the gate).
	 */
	monthConsensus: number[];
	/** UTC ms timestamp of the last sync. */
	updatedAtMs: number;
}

/**
 * Canonical key builder: `${owner}/${YYYY-MM}`. The prefix scan on
 * `${owner}/` naturally groups a user's months; the per-month leaderboard
 * read instead scans the whole collection and filters by the `/${anchor}`
 * suffix (a user-count-bounded scan, same shape as the affiliation-stats
 * fan-out).
 */
export const userMonthlyStatsKey = ({
	owner,
	monthAnchor
}: {
	owner: PrincipalText;
	monthAnchor: string;
}): string => `${owner}/${monthAnchor}`;

/**
 * Upper bound on the per-month consensus array. The median is robust to the
 * cap: a few hundred samples already pins it. Keeps the doc bounded so a
 * malicious or buggy writer can't bloat it (enforced by the assert).
 */
export const MONTHLY_CONSENSUS_LIMIT = 100;

/**
 * Minimum resolved calls in a month before a user is eligible for the
 * sharpest-eye podium. Below this, monthly accuracy is too noisy (a single
 * 1/1 month would otherwise top the chart). Matches the source's "≥30 calls"
 * gate for the monthly accuracy award.
 */
export const MONTHLY_MIN_CALLS = 30;

/**
 * Median consensus-at-call cutoff for the bold-caller award. A user whose
 * median backed-side consensus is strictly below this habitually takes sides
 * the market prices as unlikely. Matches the source's "median consensus
 * < 40%" gate.
 */
export const BOLD_CALLER_MEDIAN_THRESHOLD = 0.4;
