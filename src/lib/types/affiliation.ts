import { DAY_IN_MS } from '#lib/constants/time.constants.ts';

/**
 * Worlds affiliations: a user's self-selected university and /
 * or country. Carries the signature 90-day lock: once you pick an
 * affiliation, you can't switch for 90 days. This
 * prevents users from chasing the Worlds leaderboard by hopping
 * between schools / nations mid-season.
 *
 * Distinct table from `league_members` so the lock doesn't leak into
 * user-created leagues (those have free leave + kick).
 *
 * A user holds one university + one country row simultaneously (the
 * API's `affiliations` table is keyed by member + kind). Switching
 * identifiers is a leave-then-join of that slot, so the API rejects
 * it, like a plain leave, until the lock expires (`setAffiliation` /
 * `removeAffiliation` in `backend/src/worlds/affiliations.ts`).
 *
 * Field naming note: `affiliationIdentifier` (not `affiliationId`)
 * matches the API's wire field and its `affiliation_identifier`
 * column.
 */

/** The Worlds slots: a user holds at most one affiliation of each kind. */
export const AFFILIATION_KINDS = ['university', 'country'] as const;

export type AffiliationKind = (typeof AFFILIATION_KINDS)[number];

export const isAffiliationKind = (value: string): value is AffiliationKind =>
	(AFFILIATION_KINDS as readonly string[]).includes(value);

export interface AffiliationDoc {
	/** Member principal text. Matches the prefix in the doc key. */
	member: string;
	/** Which slot. Part of the doc key so a user can hold one of each
	 *  kind at once. */
	kind: AffiliationKind;
	/** External identifier: university slug (`mit`, `usp`) or
	 *  ISO-3166 alpha-2 country code. */
	affiliationIdentifier: string;
	/** Join timestamp (ms since epoch). Immutable. */
	joinedAtMs: number;
	/** Server-computed `joinedAtMs + AFFILIATION_LOCK_MS`, never client
	 *  input. The API rejects an early leave or switch against it. */
	lockedUntilMs: number;
}

/**
 * Lock window: 90 days.
 */
export const AFFILIATION_LOCK_MS = 90 * DAY_IN_MS;

/**
 * Canonical key for one affiliation: member, slot and identifier, so
 * every caller spells the composite the same way.
 */
export const affiliationKey = ({
	memberPrincipal,
	kind,
	affiliationIdentifier
}: {
	memberPrincipal: string;
	kind: AffiliationKind;
	affiliationIdentifier: string;
}): string => `${memberPrincipal}/${kind}/${affiliationIdentifier}`;
