import type { ActivityType } from '#lib/enums/social.ts';
import type { PrincipalText } from '@dfinity/zod-schemas';

export interface Activity {
	type: ActivityType;
	user: PrincipalText;
	targetUser?: PrincipalText;
	marketId?: string;
	title: string;
	details?: string;
	timestamp: number;
}

/**
 * A single like on a friend-feed activity. One doc per `(activity, liker)` in the
 * `activity_reactions` collection, keyed `${actor}#${timestamp}#${type}#${liker}`: the liked
 * activity's doc key (see `logActivity`) plus the liker. `activityTitle` / `marketId` are
 * denormalized copies of the liked activity's fields, written so the like-received inbox card can
 * render without re-fetching the activity; spec A (counts + persistence) doesn't read them.
 */
export interface ActivityReaction {
	activityKey: string;
	liker: PrincipalText;
	timestamp: number;
	activityTitle: string;
	marketId?: string;
}

/**
 * Per-participant resolved-result row (the API's `resolved_results` table), one per
 * `(owner, market)` resolved call. Written by the API at resolution time from the clearing
 * settlement plan, never from a client, so a user cannot forge it. The API serves it only to the
 * owner's active friends, for the digest consumer.
 *
 * `netVxp` is the participant's realized net cashflow in `USD_DECIMALS` base units, signed (negative
 * for a loss); `outcome` mirrors its sign. `side` is the market outcome the participant held (the
 * settlement outcome id, or `YES`/`NO` derived from a binary net position). `resolvedAtMs` is the
 * resolution time in epoch milliseconds: the retention cleanup prunes on it.
 */
export interface ResolvedResult {
	owner: PrincipalText;
	marketId: string;
	title: string;
	side: string;
	outcome: 'win' | 'loss';
	netVxp: number;
	resolvedAtMs: number;
}
