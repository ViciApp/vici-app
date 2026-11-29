/**
 * Gates of the two monthly album awards:
 *
 *  - **sharpest-eye**: the month's top-3 by accuracy among users with at
 *    least {@link MONTHLY_MIN_CALLS} resolved calls (gold / silver / bronze).
 *  - **bold-caller**: the month's best accuracy among users whose *median*
 *    consensus-at-call is below {@link BOLD_CALLER_MEDIAN_THRESHOLD} (i.e.
 *    they habitually back sides the market thinks are unlikely).
 *
 * `getMonthlyLeaderboard` (`backend/src/profiles/stats.ts`) scores
 * sharpest-eye on read from settled history, so no client-written counter
 * can move the podium, and serves bold-caller empty: settled history does not
 * carry the consensus price at each call.
 */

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
