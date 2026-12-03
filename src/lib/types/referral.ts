import type { VxpMilestoneState } from '#lib/types/vxp-onboarding.ts';
import type { PrincipalText } from '@dfinity/zod-schemas';

/**
 * One redemption of the caller's referral code, as the API's `referrals` table records it: one row
 * per referee, so a user redeems a code at most once. Each side's payout is a
 * {@link VxpMilestoneState}.
 */
export interface ReferralDoc {
	version: 1;
	referrer: PrincipalText;
	code: string;
	redeemedAtMs: number;
	/**
	 * `true` if this redemption earned the referrer a positive (tiered) reward, i.e. the referrer was
	 * still within the lifetime hard cap ({@link REFERRAL_MAX_PAID}). `false` for monitoring-only rows
	 * (over the cap, no transfer fires).
	 */
	withinReferrerCap: boolean;
	/**
	 * One-time VXP payout to the new user (referee). Always attempted (the referee bonus is not
	 * capped: every redeemed user gets it once).
	 */
	refereePayout: VxpMilestoneState;
	/**
	 * VXP payout to the referrer. Only transitions out of `none` when `withinReferrerCap` is
	 * `true`.
	 */
	referrerPayout: VxpMilestoneState;
}

/**
 * Row shape returned by `listMyReferrals`: a {@link ReferralDoc} with its referee, so the FE can
 * render the per-friend list without a second lookup. The API's `/referrals/mine` route returns
 * each row with its referee, and the service restores the referrer from the session.
 */
export interface ReferralListItem extends ReferralDoc {
	referee: PrincipalText;
}
