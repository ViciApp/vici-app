// The monthly sharpest-eye podium, scored on read from settled history (the
// clearing canister), never from a client-written counter. One user's own
// figures are in `settled-stats.ts`.

import { isNullish } from '@dfinity/utils';
import { settledTotalsByUser } from '../auth/identity';
import { query } from '../db/client';
import { cached, SETTLED_STANDINGS_TTL_MS } from '../engine/cache';
import { recentMonthWindowSoFar } from '../lib/time';
import { readLeaderboardListing } from './leaderboard';
import { PUBLICLY_VISIBLE_PROFILE_SQL } from './profile';

/** Minimum resolved calls in a month before a user is eligible for the
 * sharpest-eye podium; below this, monthly accuracy is too noisy. */
export const MONTHLY_MIN_CALLS = 30;

/** One sharpest-eye podium entry: placement 1 (gold) / 2 (silver) /
 * 3 (bronze), accuracy as a 0..100 percentage. */
export interface MonthlyLeaderboardEntry {
	userId: string;
	monthCalls: number;
	monthWins: number;
	accuracy: number;
	placement: number;
}

const accuracyOf = (doc: { monthWins: number; monthCalls: number }): number =>
	doc.monthCalls > 0 ? (doc.monthWins / doc.monthCalls) * 100 : 0;

type MonthlyCandidate = Omit<MonthlyLeaderboardEntry, 'accuracy' | 'placement'>;

/**
 * The sharpest-eye contenders over a month so far: public accounts with at
 * least {@link MONTHLY_MIN_CALLS} settled calls, best settled accuracy first,
 * ties broken by calls descending then user id ascending so the placement is
 * deterministic. Opted-out accounts stay in, so the cached order can be
 * filtered by the listing read fresh at each request.
 */
const sharpestEyeCandidates = async ({
	fromMs,
	toMs
}: {
	fromMs: number;
	toMs: number;
}): Promise<MonthlyCandidate[]> => {
	const users = await query<{ user_id: string }>(
		`select p.user_id from profiles p where ${PUBLICLY_VISIBLE_PROFILE_SQL}`
	);
	const settled = await settledTotalsByUser({
		userIds: users.map((row) => row.user_id),
		fromMs,
		toMs
	});

	return [...settled]
		.map(([userId, { calls, wins }]) => ({ userId, monthCalls: calls, monthWins: wins }))
		.filter((doc) => doc.monthCalls >= MONTHLY_MIN_CALLS)
		.sort((a, b) => {
			const accDelta = accuracyOf(b) - accuracyOf(a);

			if (accDelta !== 0) {
				return accDelta;
			}

			const callsDelta = b.monthCalls - a.monthCalls;

			if (callsDelta !== 0) {
				return callsDelta;
			}

			return a.userId < b.userId ? -1 : a.userId > b.userId ? 1 : 0;
		});
};

/** The top-3 of the contenders the global leaderboard shows right now: no
 * soft-deleted, hibernated, purged or opted-out account is placed. */
const sharpestEyePodium = async (
	candidates: MonthlyCandidate[]
): Promise<MonthlyLeaderboardEntry[]> => {
	const listing = await readLeaderboardListing(candidates.map(({ userId }) => userId));

	return candidates
		.filter(({ userId }) => listing.get(userId) === true)
		.slice(0, 3)
		.map((doc, index) => ({ ...doc, accuracy: accuracyOf(doc), placement: index + 1 }));
};

/**
 * The monthly awards for `monthAnchor`, over the month so far: the scored
 * contenders are shared by every read of the same month for
 * {@link SETTLED_STANDINGS_TTL_MS}, the podium is picked from them on each
 * read with the current leaderboard listing. Only the
 * current and the previous month are scored ({@link recentMonthWindowSoFar});
 * any other month reads empty.
 * `boldCaller` stays in the shape but is always empty: it is judged on the
 * consensus price at each call, which settled history does not carry.
 */
export const getMonthlyLeaderboard = async ({
	monthAnchor,
	nowMs = Date.now()
}: {
	monthAnchor: string;
	nowMs?: number;
}): Promise<{ sharpestEye: MonthlyLeaderboardEntry[]; boldCaller: [] }> => {
	const window = recentMonthWindowSoFar({ monthAnchor, nowMs });

	if (isNullish(window)) {
		return { sharpestEye: [], boldCaller: [] };
	}

	const candidates = await cached({
		key: `monthly-podium:${monthAnchor}:${window.closed ? 'closed' : 'open'}`,
		ttlMs: SETTLED_STANDINGS_TTL_MS,
		load: async () => await sharpestEyeCandidates(window)
	});

	return { sharpestEye: await sharpestEyePodium(candidates), boldCaller: [] };
};
