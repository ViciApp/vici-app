/**
 * Churn feedback the delete-account flow collects: the leaving user picks one
 * of six reasons and may leave a short note. The API's `deleteMyAccount`
 * (`backend/src/account/lifecycle.ts`) records it once in `exit_signals`, with
 * no user id and only the start of the UTC day, so the team can read churn
 * trends while the row stays unlinkable from the account that left.
 */

/**
 * The six reason buckets the FE picker exposes. Kept in lockstep
 * with the picker labels so the catalog a future analytics
 * consumer reads agrees with what the user saw.
 */
export const EXIT_SIGNAL_REASONS = [
	'not-for-me',
	'too-busy',
	'privacy',
	'duplicate',
	'bugs',
	'other'
] as const;

export type ExitSignalReason = (typeof EXIT_SIGNAL_REASONS)[number];

/**
 * 240-char cap on the optional free-text note. Matches the
 * `maxLength` the picker textarea enforces. Long enough for a
 * Tweet-style explanation; short enough to keep the log payload
 * bounded.
 */
export const EXIT_SIGNAL_NOTE_MAX_LENGTH = 240;
