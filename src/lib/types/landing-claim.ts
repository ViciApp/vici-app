import type { LANDING_VIEWS } from '#lib/constants/landing-markets.constants.ts';
import type { WaitlistSource, WaitlistState } from '#lib/constants/waitlist.constants.ts';
import type { HandleFormatIssue } from '#lib/utils/handle.utils.ts';

/** The landing's two views, switched from the top bar. */
export type LandingView = (typeof LANDING_VIEWS)[number];

/** The field the claim capsule shows: one at a time, then the claimed handle. */
export type LandingClaimStep = 'handle' | 'email' | 'done';

/** Where the live availability probe of the typed handle stands. */
export type LandingClaimCheck =
	| { kind: 'idle' }
	| { kind: 'checking' }
	| { kind: 'free' }
	| { kind: 'taken' }
	| { kind: 'failed' }
	| { kind: 'format'; issue: HandleFormatIssue };

/** A refusal the capsule has its own words for; anything else reads as `failed`. */
export type LandingClaimRefusal =
	| 'handle_taken'
	| 'handle_invalid'
	| 'rate_limited'
	| 'email_invalid'
	| 'email_not_accepted'
	| 'bot_check_failed'
	| 'failed';

/** What the capsule last tried and could not do, or is doing; replaces the step's own line. */
export type LandingClaimNotice =
	{ kind: 'none' } | { kind: 'busy' } | { kind: 'refused'; refusal: LandingClaimRefusal };

/** A failed waitlist call: the API's stable error code. */
export interface LandingClaimError {
	error: string;
}

/**
 * The waitlist calls the capsule makes, injected by the page. `reserve` holds
 * `handle` for `email` at once and answers the handle now held; `source` is
 * the entry point that opened the capsule. It resolves an `{ error }` with the
 * waitlist's code instead of throwing for an expected refusal; a throw reads
 * as a generic failure. `cachedHandle` is the handle this browser last
 * reserved, shown before the server is asked; `restore` asks it: the
 * reservation, or nothing once it is gone (a throw means the server could not
 * be asked, the cache stands).
 */
export interface LandingClaimSubmit {
	reserve: (params: {
		handle: string;
		email: string;
		source: WaitlistSource;
	}) => Promise<{ handle: string } | LandingClaimError>;
	cachedHandle: () => string | undefined;
	restore: () => Promise<{ handle: string; state: WaitlistState } | undefined>;
}
