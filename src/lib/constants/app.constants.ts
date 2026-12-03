import { DAY_IN_MS, MINUTE_IN_MS } from '#lib/constants/time.constants.ts';

// eslint-disable-next-line no-restricted-syntax -- This is the definition
export const ZERO = 0n;

export const PRICE_DECIMALS = 2;
/**
 * Must match `icdc-core` `shared::constants::USD_DECIMALS` (margin / equity use this scale).
 */
export const USD_DECIMALS = 4;

export const VICI_ORACLE_V1 = 'VICI_ORACLE_V1';

/** Placeholder for an absent / not-yet-served value in the UI: an en dash,
 * which code standard rule 14 allows on its own (it bans only the em dash). */
export const EMPTY_VALUE = '–';

/**
 * Retention horizon for the `resolved_results` table, in milliseconds.
 *
 * The friend-readable results feed accrues one row per participant of every
 * resolved market and would grow unbounded without a cap, so the API's
 * `prune-resolved-results` worker job deletes rows whose `resolvedAtMs` is
 * older than this, and the feed read skips them meanwhile. The API keeps its
 * own copy (`backend/src/social/resolved-results.ts`), pinned equal by the
 * shared-drift suite.
 * The horizon must not be shorter than the digest's active `StandingsWindow`
 * (the longest bounded window the consumer reads is `'month'`); it is sized at
 * 45 days (a calendar month plus a ~2-week grace margin) so a row stays
 * readable for the whole window even at the month boundary, and a slightly
 * delayed prune never drops a row the digest still needs.
 */
export const RESOLVED_RESULTS_RETENTION_MS = 45 * DAY_IN_MS;

/**
 * Recovery window for a soft-deleted account. After `deleteMyAccount` sets
 * `deletedAtMs`, the owner has this long to call `recoverMyAccount`; past it the
 * account is eligible for the admin sweep's hard-delete, and a too-late
 * `recoverMyAccount` hard-deletes it.
 */
export const ACCOUNT_RECOVERY_WINDOW_MS = 30 * DAY_IN_MS;

/** Rows per page on the `/dash/transactions` history table. */
export const TRANSACTION_HISTORY_PAGE_SIZE = 10;

/**
 * Default auto-dismiss duration for global toasts (`notificationsStore`).
 * Per-call overrides still win; this is just the implicit default.
 */
export const TOAST_DEFAULT_MS = 5_000;

/**
 * How long one price-history read of a series and window answers every chart
 * that asks for it again: a card back remounted as the deck loops, or the same
 * market opened from another surface. A deliberate refresh always reads anew.
 */
export const PRICE_HISTORY_READ_REUSE_MS = MINUTE_IN_MS;

/**
 * localStorage hint that this device has an authenticated session. Written
 * by `Authn.svelte` on every auth-state transition and read by the root gate
 * (`src/routes/+page.svelte`) to hold a resume spinner on `/` while the auth
 * handshake is still unresolved. Centralised here so the TS-side
 * writers/clearers/readers share one source of truth. Anything that fails a
 * sign-in MUST clear this, or a stale `'1'` makes the gate hold its resume
 * spinner waiting for a session that never arrives.
 */
export const SIGNED_IN_FLAG_KEY = 'vici.signed-in';

/**
 * Prefix for the per-principal, per-domain last-known holdings snapshot
 * (see `vxp-holdings.derived.ts`). Full key:
 * `vici.holdings.v1.<domain>.<principal>`.
 */
export const HOLDINGS_SNAPSHOT_STORAGE_KEY = 'vici.holdings.v1';
