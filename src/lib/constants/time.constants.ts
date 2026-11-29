// Kept free of imports so the backend shared-drift suite can load app modules
// that value-import it (e.g. `#lib/types/tournament.ts`) without the app's
// runtime dependencies.

export const SECOND_IN_NANOSECONDS = 1_000_000_000n;
export const MILLISECOND_IN_NANOSECONDS = 1_000_000n;

export const MINUTE_IN_MS = 60_000;
export const HOUR_IN_MS = 60 * MINUTE_IN_MS;
export const DAY_IN_MS = 24 * HOUR_IN_MS;

const MINUTE_IN_SECONDS = 60n;
const HOUR_IN_SECONDS = 60n * MINUTE_IN_SECONDS;
const DAY_IN_SECONDS = 24n * HOUR_IN_SECONDS;
export const DAY_IN_NANOSECONDS = DAY_IN_SECONDS * SECOND_IN_NANOSECONDS;
const WEEK_IN_SECONDS = 7n * DAY_IN_SECONDS;
export const WEEK_IN_NANOSECONDS = WEEK_IN_SECONDS * SECOND_IN_NANOSECONDS;

/**
 * The longest delay `setTimeout` honours: a signed 32-bit millisecond count (about 24.8 days).
 * A longer delay overflows and fires at once, so a timer aimed further out waits this long and
 * re-arms.
 */
export const MAX_TIMEOUT_DELAY_MS = 2_147_483_647;
