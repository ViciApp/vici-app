/**
 * Categories of server-fired VXP award. Each maps to a separate API
 * trigger (`backend/src/vxp/`):
 *
 *  - `streak`: daily-call streak hits a milestone (3 / 7 / 14 / 30).
 *  - `calibration`: recovering user (available balance below the
 *                      recovery floor) correctly called a finalised Vici
 *                      binary market. One reward per market.
 *  - `referral`: redemption leaves the referee bonus `owed`; the
 *                      referee's first prediction pays it and the
 *                      referrer's share, on a diminishing curve up to a
 *                      lifetime cap (`REFERRAL_MAX_PAID`); no monthly cap.
 *  - `worlds_podium`: recipient's school finished top-3 in the monthly
 *                      battle. Awarded at month rollover.
 *  - `achievement`: an Album achievement was unlocked for the first
 *                      time; mints the achievement's catalog XP value as
 *                      real VXP. One-time per account (the
 *                      `unlockedAchievements` array is append-only).
 *  - `comeback`: one-time top-up for a returning user whose stack
 *                      ran dry (away ≥ N days, balance below the floor).
 *  - `flow_milestone`: user's lifetime call count crossed a volume
 *                      milestone (10 / 100 / 500 / 1000). Once per
 *                      threshold ever.
 *  - `flow_overtime`: user reached the Flow daily hard cap (overtime
 *                      finish). Once per local day; bounded by a rolling wall-clock cap.
 *  - `league_founder`: user founded a league. One reward per league they
 *                      own (keyed by league id), capped per account.
 */
export type VxpAwardType =
	| 'streak'
	| 'calibration'
	| 'referral'
	| 'worlds_podium'
	| 'tournament_prize'
	| 'achievement'
	| 'comeback'
	| 'flow_milestone'
	| 'flow_overtime'
	| 'league_founder';

/**
 * The award types collected again under the same key: `flow_overtime` is once per day key,
 * bounded by its rolling cap. Every other type is one-time per key, so an account's purge leaves an
 * anonymous marker of each one it was paid (`vxp_award_markers`), and the same identity signing up
 * again cannot collect it a second time. The API keeps the same list, pinned by its drift test.
 */
export const REPEATABLE_VXP_AWARD_TYPES: readonly VxpAwardType[] = ['flow_overtime'];
