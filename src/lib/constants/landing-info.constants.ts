import { FOUNDERS_EMAIL, INFO_EMAIL } from '#lib/constants/contact.constants.ts';
import { LANDING_CLAIM_PRIVACY_PATH } from '#lib/constants/landing-claim.constants.ts';
import {
	LANDING_DATA_ROOM_URL,
	LANDING_TERMS_PATH
} from '#lib/constants/landing-page.constants.ts';
import type { LandingInfoKind, LandingInfoSheetContent } from '#lib/types/landing.ts';

/**
 * The footer's information sheets. Terms and Privacy are summaries that
 * open the full documents; the full text is what applies.
 */
export const LANDING_INFO_SHEETS: Record<LandingInfoKind, LandingInfoSheetContent> = {
	contact: {
		title: 'landing.footer.contact',
		body: 'landing.contact.body',
		mail: { email: INFO_EMAIL }
	},
	investors: {
		title: 'landing.footer.investors',
		body: 'landing.investors.body',
		room: {
			href: LANDING_DATA_ROOM_URL,
			label: 'landing.investors.open',
			after: 'landing.investors.ask'
		},
		mail: { email: FOUNDERS_EMAIL, subject: 'landing.investors.subject' }
	},
	terms: {
		title: 'landing.terms.title',
		points: [
			'landing.terms.point_1',
			'landing.terms.point_2',
			'landing.terms.point_3',
			'landing.terms.point_4'
		],
		doc: { path: LANDING_TERMS_PATH, label: 'landing.terms.doc' }
	},
	privacy: {
		title: 'landing.privacy.title',
		points: [
			'landing.privacy.point_1',
			'landing.privacy.point_2',
			'landing.privacy.point_3',
			'landing.privacy.point_4'
		],
		doc: { path: LANDING_CLAIM_PRIVACY_PATH, label: 'landing.privacy.doc' }
	}
};
