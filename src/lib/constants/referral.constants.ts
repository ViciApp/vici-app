import { ZERO } from '#lib/constants/app.constants.ts';
import { DAY_IN_MS } from '#lib/constants/time.constants.ts';
import type { VxpMilestoneState } from '#lib/types/vxp-onboarding.ts';
import { vxpBaseUnits } from '#lib/utils/vxp-amount.utils.ts';

/**
 * One-time VXP bonus awarded to the **referee** (the new user redeeming a code). Flat and
 * uncapped: every eligible new sign-up gets it exactly once. Sized in VXP base units via the
 * canonical `vxpBaseUnits` helper.
 *
 * The **referrer** reward is *not* flat: it follows the diminishing curve in
 * {@link referrerRewardBaseUnits}, so the longer-term incentive to spam-share a code decays.
 */
export const REFERRAL_VXP_BONUS_VALUE = 500;

export const REFERRAL_VXP_BONUS_BASE_UNITS = vxpBaseUnits(REFERRAL_VXP_BONUS_VALUE);

/**
 * Hard lifetime cap on the number of redemptions for which a single referrer is paid. Redemptions
 * beyond this cap are still recorded in the `referrals` table (`within_referrer_cap = false`) so
 * we can monitor usage of widely-shared codes, but no transfer fires. Kept in lockstep with the
 * final bracket of {@link REFERRAL_REWARD_TIERS}: the curve yields `0` past this many prior
 * redemptions.
 */
export const REFERRAL_MAX_PAID = 1000;

/**
 * Diminishing referrer-reward curve, keyed by the referrer's count of **prior** redemptions
 * (lifetime): a redemption's place in the referrer's redemption order, whatever order the referees
 * make their first prediction in. Each tier covers an inclusive redemption-index range and pays a fixed VXP amount; the
 * reward shrinks as a code is reused, then drops to zero past {@link REFERRAL_MAX_PAID}.
 *
 * Redemption index (1-based, per referrer):
 * - 1–5      → 500 VXP
 * - 6–10     → 250 VXP
 * - 11–20    → 100 VXP
 * - 21–1000  →  50 VXP
 * - >1000    →   0 VXP (hard cap)
 *
 * Expressed as `{ throughIndex, value }` upper bounds so the lookup is a simple ascending scan.
 */
const REFERRAL_REWARD_TIERS: ReadonlyArray<{ throughIndex: number; value: string }> = [
	{ throughIndex: 5, value: '500' },
	{ throughIndex: 10, value: '250' },
	{ throughIndex: 20, value: '100' },
	// Final (floor) bracket: its upper bound IS the hard cap, so derive it from
	// `REFERRAL_MAX_PAID` to keep the two structurally in lockstep (no duplicated literal).
	{ throughIndex: REFERRAL_MAX_PAID, value: '50' }
];

const REFERRAL_REWARD_TIER_BASE_UNITS: ReadonlyArray<{ throughIndex: number; value: bigint }> =
	REFERRAL_REWARD_TIERS.map(({ throughIndex, value }) => ({
		throughIndex,
		value: vxpBaseUnits(value)
	}));

/**
 * Pure tier lookup: given how many of the referrer's redemptions came before this one (lifetime),
 * returns its VXP base-unit reward. Returns `ZERO` once the referrer has
 * reached {@link REFERRAL_MAX_PAID}, encoding the hard cap as part of the curve so callers need
 * only check for a zero reward.
 *
 * Authoritative on the server only: the API pays with its own copy of the curve
 * (`backend/src/vxp/constants.ts`, pinned equal by the shared-drift suite), fed with its own count
 * of the referrer's prior redemptions, never a figure from the client.
 */
export const referrerRewardBaseUnits = (priorRedemptions: number): bigint => {
	const redemptionIndex = priorRedemptions + 1;

	for (const { throughIndex, value } of REFERRAL_REWARD_TIER_BASE_UNITS) {
		if (redemptionIndex <= throughIndex) {
			return value;
		}
	}

	return ZERO;
};

/**
 * What a referrer has been credited across their redemption rows, in VXP base units: the amount
 * each armed referrer side carries (`owed` / `processing` / `paid`). The API arms a side with the
 * tier of its place in the redemption order and never pays more, so the sum honours the
 * diminishing curve and its hard cap. Derivable client-side from `listMyReferrals`; cosmetic only:
 * the API remains authoritative on payout.
 */
export const referrerCreditedBaseUnits = (payouts: readonly VxpMilestoneState[]): bigint =>
	payouts.reduce((total, { status, amountBaseUnits }) => {
		if (status === 'none') {
			return total;
		}

		try {
			return total + BigInt(amountBaseUnits);
		} catch {
			return total;
		}
	}, ZERO);

/**
 * Display-side twin of {@link referrerRewardBaseUnits}: given how many redemptions a referrer
 * already has (lifetime), returns the *next* redemption's reward as a whole-VXP number for copy.
 * Reads the same {@link REFERRAL_REWARD_TIERS} table so the headline figure can never drift from
 * the on-chain payout. Returns `0` once the referrer has reached {@link REFERRAL_MAX_PAID}.
 *
 * The count is every one of the caller's own redemption rows, whatever its payout state, the same
 * redemption order the API feeds its `referrerRewardBaseUnits`. Derivable client-side from
 * `listMyReferrals`, no privileged query needed. The figure is cosmetic; the API remains
 * authoritative on payout.
 */
export const referrerRewardVxp = (priorRedemptions: number): number => {
	const redemptionIndex = priorRedemptions + 1;

	for (const { throughIndex, value } of REFERRAL_REWARD_TIERS) {
		if (redemptionIndex <= throughIndex) {
			return Number(value);
		}
	}

	return 0;
};

/**
 * Length of an auto-generated referral code. 8 chars over a 32-char alphabet = 40 bits of entropy,
 * which is enough to make collisions vanishingly rare while keeping codes short enough to share.
 */
export const REFERRAL_CODE_LENGTH = 8;

/**
 * Crockford base32 alphabet (no `I`, `L`, `O`, `U`: removes ambiguity with `1`/`0` and the rude
 * vowel). The API always generates uppercase; redemption input is normalised to uppercase before
 * lookup so users can paste either case.
 */
export const REFERRAL_CODE_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/**
 * Code format, checked before a code reaches the API. Derived from {@link REFERRAL_CODE_ALPHABET}
 * and {@link REFERRAL_CODE_LENGTH} so the three stay in lockstep; the API validates with its own
 * copy (`backend/src/account/referrals.ts`), pinned equal by the shared-drift suite.
 */
export const REFERRAL_CODE_REGEX = new RegExp(
	`^[${REFERRAL_CODE_ALPHABET}]{${REFERRAL_CODE_LENGTH}}$`
);

/**
 * How long after profile creation a user is still considered "newly signed up" for referral
 * redemption purposes. After this window elapses, the API's `redeemReferralCode` refuses with
 * `existing_user_no_bonus`; the user can still use the code via `claimReferralFriendship`
 * to add the referrer as a friend, but no VXP bonus is paid.
 *
 * Sized so a user who clicks an invite, gets interrupted, and comes back the next morning
 * still gets the bonus; longer-delayed signups fall back to the friendship-only path.
 */
export const REFERRAL_SIGNUP_WINDOW_MS = DAY_IN_MS;

/**
 * Wire-level error reason returned by the API's `redeemReferralCode` when the caller's profile is
 * older than {@link REFERRAL_SIGNUP_WINDOW_MS}. The FE matches on this exact string to branch into
 * the friendship-only flow.
 */
export const REFERRAL_EXISTING_USER_REASON = 'existing_user_no_bonus';
