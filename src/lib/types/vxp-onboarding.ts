/**
 * Onboarding milestones, in award order:
 * - `m1`: registration (profile created)
 * - `m2`: first trade
 * - `m3`: fifth trade
 *
 * Splits live in `vxp-onboarding.constants.ts`.
 */
export type VxpNewUserMilestoneKey = 'm1' | 'm2' | 'm3';

export type VxpMilestonePayoutStatus = 'none' | 'owed' | 'processing' | 'paid';

export interface VxpMilestoneState {
	status: VxpMilestonePayoutStatus;
	/**
	 * Amount owed or paid, in ICRC base units (smallest indivisible).
	 */
	amountBaseUnits: string;
	/**
	 * ICRC ledger block index of the successful transfer. Present only when
	 * `status === 'paid'`.
	 */
	blockIndex?: string;
	/**
	 * Last ledger error when status is `owed` (retry on next trade).
	 */
	lastError?: string;
}

/**
 * Per-user new-user VXP ladder. The API stores no such doc: the starter is a `vxp_awards` row
 * (`onboarding`, keyed `m1`) granted at registration by `backend/src/vxp/onboarding.ts`. The m2 /
 * m3 thresholds (first and fifth trade) are kept, but their amounts are zero
 * (`ONBOARDING_MILESTONE_AMOUNTS` in `backend/src/vxp/constants.ts`), so no row is recorded for
 * them.
 */
export interface VxpOnboardingDoc {
	version: 1;
	tradeCount: number;
	milestones: Record<VxpNewUserMilestoneKey, VxpMilestoneState>;
	/**
	 * After the first full scan of `profiles` + `activities`, we only increment `tradeCount`
	 * on new trades (avoids recounting on every request).
	 */
	legacyOnboardingSynced?: boolean;
}
