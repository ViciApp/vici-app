import { vxpBaseUnits } from '#lib/utils/vxp-amount.utils.ts';

/**
 * Total VXP granted per user as the new-user starter (onboarding reserve): a single
 * **1,500 VXP** grant at registration. Sized to ~3 daily goals so a new user can reach their
 * first prediction → resolution → payout loop before hitting any wall.
 *
 * The API grants it in full on registration (milestone `m1` in `backend/src/vxp/constants.ts`);
 * its two call-gated milestones (`m2`/`m3`) are retained at **0** and the payout path skips any
 * milestone whose amount is ≤ 0, so there is no engagement-gated drip. Making predictions is
 * rewarded by gameplay payouts, the first-call achievement, and the referral bonus instead.
 */
export const NEW_USER_VXP_TOTAL_BASE_UNITS = vxpBaseUnits(1500);
