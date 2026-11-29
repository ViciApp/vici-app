/**
 * Social cohorts: league membership.
 *
 * One row per `(league, member)` pair in the API's `league_members`
 * table, keyed by both, so:
 *
 *   - listing a league's members is a lookup on `leagueId`
 *   - the upper bound on memberships per league is the table scan
 *     cost, not a fan-out array embedded in `LeagueDoc`
 *   - duplicate joins by the same user collide naturally
 *
 * Role transitions (`member ↔ admin`, owner transfer) are owner-only:
 * the API rejects a promotion by anyone else.
 */

export type LeagueMemberRole = 'owner' | 'admin' | 'member';

export interface LeagueMemberDoc {
	/** Parent league id (matches the prefix in the doc key). */
	leagueId: string;
	/** Member principal (text form). Matches the suffix in the doc key. */
	member: string;
	/** Join timestamp in ms since epoch. Immutable after creation. */
	joinedAtMs: number;
	/** Role inside this league. Owner is set at league creation;
	 *  admin/member is the day-2 split. */
	role: LeagueMemberRole;
}

/**
 * Canonical key for one membership, `${leagueId}/${memberPrincipal}`,
 * so every caller spells the composite the same way.
 */
export const leagueMemberKey = ({
	leagueId,
	memberPrincipal
}: {
	leagueId: string;
	memberPrincipal: string;
}): string => `${leagueId}/${memberPrincipal}`;

/**
 * Roles known to the surface; the API validates writes against its own
 * copy in `backend/src/leagues/members.ts`.
 */
export const LEAGUE_MEMBER_ROLES: ReadonlySet<LeagueMemberRole> = new Set<LeagueMemberRole>([
	'owner',
	'admin',
	'member'
]);
