import * as waitlist from '#lib/services/waitlist.services.ts';
import { localeStore } from '#lib/stores/locale.store.ts';
import type { LandingClaimSubmit } from '#lib/types/landing-claim.ts';
import { readPendingInvite } from '#lib/utils/pending-onboarding.utils.ts';
import { get } from 'svelte/store';

/**
 * The landing capsule's waitlist calls: the API's waitlist, with the page's
 * language and any referral code a link left. The one place the landing is
 * wired to the waitlist.
 */
export const landingWaitlistSubmit: LandingClaimSubmit = {
	reserve: (params) =>
		waitlist.reserve({
			...params,
			locale: get(localeStore),
			referralCode: readPendingInvite().referralCode
		}),
	cachedHandle: waitlist.cachedHandle,
	restore: waitlist.restore
};
