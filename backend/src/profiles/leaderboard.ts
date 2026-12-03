// Global leaderboard: every non-hidden profile with enough settled calls,
// ranked by the confidence-adjusted score of its all-time settled history,
// read from the clearing canister like every accuracy-judged surface, never
// the lifetime `points` (a profile figure, never a rank). The parameters
// are the app's visible board's, so the same order backs the visible top
// slice and the rank/count pair, and they agree row-for-row. A profile that
// turned off "Show on global leaderboard" is left out of both, and the ranks
// below it close up; only its owner still reads their own place. The scored
// order is cached, the listing is read fresh on every request, so a profile
// leaves the board as soon as it opts out or is hidden.

import { isNullish } from '@dfinity/utils';
import { settledTotalsByUser } from '../auth/identity';
import { query } from '../db/client';
import { cached, PUBLIC_READ_TTL_MS } from '../engine/cache';
import {
	LEADERBOARD_OPTED_IN_SQL,
	PROFILE_COLUMNS,
	PUBLICLY_VISIBLE_PROFILE_SQL,
	shapeProfile,
	type Profile,
	type ProfileRow
} from './profile';

const LEADERBOARD_LIMIT = 50;

/** Settled calls a profile needs to be ranked at all; below it the app shows
 * the predictor as provisional. */
export const LEADERBOARD_QUALIFY_MIN = 10;

/** The accuracy a thin record shrinks toward, as a 0 to 1 fraction. */
export const LEADERBOARD_PRIOR_MEAN = 0.5;

/** The prior's strength, in virtual calls. */
export const LEADERBOARD_PRIOR_WEIGHT = 20;

const RANKED_FROM = `from profiles p
	 join users u on u.id = p.user_id
	 where ${PUBLICLY_VISIBLE_PROFILE_SQL}`;

interface RankedUser {
	userId: string;
	calls: number;
	wins: number;
	score: number;
}

/** A settled record's win rate blended with the prior, weighted by its size,
 * so a short lucky run cannot top a long proven one. */
const leaderboardScore = ({ calls, wins }: { calls: number; wins: number }): number =>
	(LEADERBOARD_PRIOR_MEAN * LEADERBOARD_PRIOR_WEIGHT + wins) / (LEADERBOARD_PRIOR_WEIGHT + calls);

/** Score desc, then more settled calls (more proof), then the user id, so a
 * user's rank is stable across reads. */
const byScore = (a: RankedUser, b: RankedUser): number => {
	if (a.score !== b.score) {
		return b.score - a.score;
	}

	if (a.calls !== b.calls) {
		return b.calls - a.calls;
	}

	return a.userId < b.userId ? -1 : a.userId > b.userId ? 1 : 0;
};

const loadRankedUsers = async (): Promise<RankedUser[]> => {
	const rows = await query<{ user_id: string }>(`select p.user_id ${RANKED_FROM}`);
	const settled = await settledTotalsByUser({
		userIds: rows.map(({ user_id }) => user_id),
		fromMs: 0,
		toMs: Date.now()
	});

	return [...settled]
		.map(([userId, { calls, wins }]): RankedUser => ({
			userId,
			calls,
			wins,
			score: leaderboardScore({ calls, wins })
		}))
		.filter(({ calls }) => calls >= LEADERBOARD_QUALIFY_MIN)
		.sort(byScore);
};

/** Every qualified profile, best first, opted out or not, so an opted-out
 * owner can still be placed among the listed ones. One roster-wide clearing
 * read serves every leaderboard request inside the public read window. */
const rankedUsers = (): Promise<RankedUser[]> =>
	cached({ key: 'leaderboard:ranked', ttlMs: PUBLIC_READ_TTL_MS, load: loadRankedUsers });

/**
 * Of `userIds`, the ones still publicly visible, each mapped to whether it
 * lets the leaderboard show it to other people. Read on every request, never
 * cached, so a cached ranking can never show a profile that has since opted
 * out or been hidden. A profile absent from the map is hidden.
 */
export const readLeaderboardListing = async (userIds: string[]): Promise<Map<string, boolean>> => {
	if (userIds.length === 0) {
		return new Map();
	}

	const rows = await query<{ user_id: string; listed: boolean }>(
		`select p.user_id, ${LEADERBOARD_OPTED_IN_SQL} as listed ${RANKED_FROM}
		 and p.user_id = any($1::uuid[])`,
		[userIds]
	);

	return new Map(rows.map(({ user_id, listed }) => [user_id, listed]));
};

/** The ranking as it stands now: the cached order, each profile with its
 * fresh listing, hidden ones dropped. */
const currentRanking = async (): Promise<(RankedUser & { listed: boolean })[]> => {
	const ranked = await rankedUsers();
	const listing = await readLeaderboardListing(ranked.map(({ userId }) => userId));

	return ranked.flatMap((user) => {
		const listed = listing.get(user.userId);

		return isNullish(listed) ? [] : [{ ...user, listed }];
	});
};

/** The ranked users' profiles in rank order, each carrying the settled
 * accuracy it was ranked on, so a row shows the record that placed it. */
const profilesOf = async (ranked: RankedUser[]): Promise<Profile[]> => {
	if (ranked.length === 0) {
		return [];
	}

	const rows = await query<ProfileRow>(
		`select ${PROFILE_COLUMNS} ${RANKED_FROM} and p.user_id = any($1::uuid[])`,
		[ranked.map(({ userId }) => userId)]
	);
	const byUser = new Map(rows.map((row) => [row.user_id, shapeProfile(row)]));

	return ranked.flatMap(({ userId, calls, wins }) => {
		const profile = byUser.get(userId);
		const accuracy = calls > 0 ? (wins / calls) * 100 : 0;

		return isNullish(profile) ? [] : [{ ...profile, winRate: accuracy, accuracy }];
	});
};

/** The top {@link LEADERBOARD_LIMIT} ranked profiles, matching what the
 * leaderboard surface displays. */
export const listLeaderboard = async (): Promise<Profile[]> =>
	await profilesOf(
		(await currentRanking()).filter(({ listed }) => listed).slice(0, LEADERBOARD_LIMIT)
	);

/**
 * Every ranked profile's own place, the one {@link getUserRankAndCount}
 * gives its owner: a listed profile among the listed ones, an opted-out one
 * placed among them and counted in. One ranking read for the whole board.
 */
export const ownRankPlaces = async (): Promise<
	{ userId: string; rank: number; count: number }[]
> => {
	const ranked = await currentRanking();
	const count = ranked.filter(({ listed }) => listed).length;
	let listedAhead = 0;

	return ranked.map(({ userId, listed }) => {
		const place = {
			userId,
			rank: listedAhead + 1,
			count: listed ? count : count + 1
		};

		listedAhead += listed ? 1 : 0;

		return place;
	});
};

/**
 * The 1-based rank of `userId` among the listed profiles and the count of
 * them. `rank` is `undefined` when the user has no profile, is hidden, or has
 * fewer than {@link LEADERBOARD_QUALIFY_MIN} settled calls. A user who opted
 * out of the leaderboard is unranked for everyone but themselves: when
 * `viewerId` is theirs, they are placed among the listed profiles and counted
 * in, as if they were on the board.
 */
export const getUserRankAndCount = async ({
	userId,
	viewerId
}: {
	userId: string;
	viewerId?: string;
}): Promise<{ rank: number | undefined; count: number }> => {
	const ranked = await currentRanking();
	const count = ranked.filter(({ listed }) => listed).length;
	const index = ranked.findIndex((user) => user.userId === userId);
	const user = ranked[index];

	if (isNullish(user)) {
		return { rank: undefined, count };
	}

	const listedAhead = ranked.slice(0, index).filter(({ listed }) => listed).length;

	if (user.listed) {
		return { rank: listedAhead + 1, count };
	}

	return viewerId === userId
		? { rank: listedAhead + 1, count: count + 1 }
		: { rank: undefined, count };
};
