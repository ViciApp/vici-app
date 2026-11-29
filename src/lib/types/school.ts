/**
 * School registry + app runtime config: backend item B.1.
 *
 * Two server-owned shapes that back email-verified university membership:
 *
 *  - {@link SchoolDoc}: one row per verified school in the API's `schools`
 *    table, keyed by `schoolId`. Holds the running
 *    `verifiedMemberCount` and the public/pending gate. Written ONLY by
 *    the API (`backend/src/school/verification.ts`: a verified code or an
 *    admin edit); the public schools are readable so picker surfaces can
 *    list them.
 *  - {@link SchoolRelayConfig}: a `vici-courier` relay endpoint (base URL
 *    + bearer token) under {@link APP_CONFIG_SCHOOL_RELAY_KEY}. The API
 *    sends the code email itself and gates the feature on its own
 *    `school_verification` app setting, so it reads neither.
 */

/** A school goes public once this many members have email-verified. */
export const SCHOOL_VERIFIED_PUBLIC_THRESHOLD = 3;

/** Visibility of a school in the directory. */
export type SchoolStatus = 'pending' | 'public';

export interface SchoolDoc {
	/** Canonical id: directory `WorldsAffiliationOption.id` or name slug. */
	schoolId: string;
	/** Display name. */
	name: string;
	/** ISO-3166 alpha-2 home country, if known. */
	country: string | null;
	/** Verified email domains this school is reachable at. */
	domains: string[];
	/** Distinct members who have email-verified membership. */
	verifiedMemberCount: number;
	/** `public` once `verifiedMemberCount >= SCHOOL_VERIFIED_PUBLIC_THRESHOLD`. */
	status: SchoolStatus;
	/** First-verification time (ms). */
	createdAtMs: number;
	/** Last-write time (ms). */
	updatedAtMs: number;
}

/** Canonical key for a `schools` row. */
export const schoolKey = (schoolId: string): string => schoolId;

/** The single `app_config` doc holding the courier relay endpoint. */
export const APP_CONFIG_SCHOOL_RELAY_KEY = 'school_relay';

export interface SchoolRelayConfig {
	/** Base URL of the `vici-courier` service (no trailing slash). */
	url: string;
	/** Bearer token for the courier `POST /send`. */
	token: string;
	/**
	 * Kill switch for the relay: `false` disables it, omit (or `true`) to
	 * enable.
	 */
	enabled?: boolean;
}
