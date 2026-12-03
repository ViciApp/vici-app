// Global leaderboard: ranked from each profile's all-time settled history
// (qualify gate, then the confidence-adjusted score the visible board uses),
// never the client-written points; rank/count correctness on a seeded
// population, the hidden-profile exclusion, the leaderboard opt-out (left
// out for everyone, still placed for its owner), deterministic tie-breaks
// and a record summed across every principal a user settles under.

import { isNullish } from '@dfinity/utils';
import { Principal } from '@icp-sdk/core/principal';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { clearCache } from '../src/engine/cache';
import { app } from '../src/index';
import {
	getUserRankAndCount,
	LEADERBOARD_QUALIFY_MIN,
	listLeaderboard
} from '../src/profiles/leaderboard';
import { createTestUser, ensureMigrated } from './helpers/auth';
import {
	createTestProfile,
	hibernateProfile,
	optOutOfLeaderboard,
	softDeleteProfile
} from './helpers/profiles';
import { stubSettledHistory, type SettledHistoryStub } from './helpers/settlements';
import { dbAvailable } from './helpers/setup';

// Well past anything a client could reach on the points it writes, so a
// ranking that read points would put this profile first.
const HUGE_POINTS = 900_000_000;

describe.if(dbAvailable)('leaderboard', () => {
	let settled: SettledHistoryStub | undefined;
	let first: string;
	let second: string;
	let third: string;
	let pointsOnly: string;
	let belowGate: string;
	let hiddenDeleted: string;
	let hiddenHibernated: string;
	let optedOut: string;

	/** A profile with `calls` settled calls, `wins` of them won, and the given points. */
	const rankedProfile = async ({
		calls,
		wins,
		points = 0
	}: {
		calls: number;
		wins: number;
		points?: number;
	}): Promise<string> => {
		const { userId } = await createTestProfile({ points });

		settled?.settle({ userId, atMs: Date.UTC(2026, 0, 1), calls, wins });

		return userId;
	};

	beforeAll(async () => {
		await ensureMigrated();

		// Only this suite's profiles have settled history in the stub, so they
		// are the whole ranked population whatever other suites seed.
		settled = stubSettledHistory();

		first = await rankedProfile({ calls: 200, wins: 190 });
		second = await rankedProfile({ calls: 50, wins: 45 });
		// 10/11 is a higher raw rate than 45/50 but a thinner record: the
		// confidence-adjusted score ranks it below.
		third = await rankedProfile({ calls: 11, wins: 10, points: HUGE_POINTS });

		pointsOnly = (await createTestProfile({ points: HUGE_POINTS })).userId;
		belowGate = await rankedProfile({
			calls: LEADERBOARD_QUALIFY_MIN - 1,
			wins: LEADERBOARD_QUALIFY_MIN - 1,
			points: HUGE_POINTS
		});

		hiddenDeleted = await rankedProfile({ calls: 100, wins: 99 });
		await softDeleteProfile(hiddenDeleted);

		hiddenHibernated = await rankedProfile({ calls: 100, wins: 98 });
		await hibernateProfile(hiddenHibernated);

		// Scores between `first` and `second`, so leaving it out shows as no gap.
		optedOut = await rankedProfile({ calls: 100, wins: 95 });
		await optOutOfLeaderboard(optedOut);
	});

	beforeEach(() => {
		clearCache();
	});

	afterAll(() => {
		settled?.restore();
		clearCache();
	});

	test('orders by settled history, ignores points and excludes hidden and opted-out profiles', async () => {
		const ids = (await listLeaderboard()).map((item) => item.userId);

		expect(ids).toEqual([first, second, third]);
	});

	test('rank and count agree with the visible ordering', async () => {
		expect(await getUserRankAndCount({ userId: first })).toEqual({ rank: 1, count: 3 });
		expect(await getUserRankAndCount({ userId: second })).toEqual({ rank: 2, count: 3 });
		expect(await getUserRankAndCount({ userId: third })).toEqual({ rank: 3, count: 3 });
	});

	test('points alone, or settled calls below the qualify gate, leave a profile unranked', async () => {
		expect(await getUserRankAndCount({ userId: pointsOnly })).toEqual({
			rank: undefined,
			count: 3
		});
		expect(await getUserRankAndCount({ userId: belowGate })).toEqual({
			rank: undefined,
			count: 3
		});
	});

	test('a hidden profile is unranked and does not shift the ranks below it', async () => {
		expect((await getUserRankAndCount({ userId: hiddenDeleted })).rank).toBeUndefined();
		expect((await getUserRankAndCount({ userId: hiddenHibernated })).rank).toBeUndefined();
		expect((await getUserRankAndCount({ userId: second })).rank).toBe(2);
	});

	test('an opted-out profile is unranked for others and placed for its owner', async () => {
		expect(await getUserRankAndCount({ userId: optedOut })).toEqual({
			rank: undefined,
			count: 3
		});
		expect(await getUserRankAndCount({ userId: optedOut, viewerId: first })).toEqual({
			rank: undefined,
			count: 3
		});
		// Placed among the listed profiles as if it were on the board, and
		// counted in: second without moving `second` down for anyone else.
		expect(await getUserRankAndCount({ userId: optedOut, viewerId: optedOut })).toEqual({
			rank: 2,
			count: 4
		});
		expect(await getUserRankAndCount({ userId: second, viewerId: optedOut })).toEqual({
			rank: 2,
			count: 3
		});
	});

	test('the rank route places an opted-out profile only for its own session', async () => {
		const rankOf = async (cookie?: string): Promise<unknown> => {
			const res = await app.handle(
				new Request(`http://localhost/api/v1/leaderboard/rank/${optedOut}`, {
					headers: isNullish(cookie) ? {} : { cookie }
				})
			);

			expect(res.status).toBe(200);

			return await res.json();
		};

		const ownToken = await createSession(optedOut);
		const otherToken = await createSession(await createTestUser());

		expect(await rankOf()).toEqual({ rank: null, count: 3 });
		expect(await rankOf(`vici_session=${otherToken}`)).toEqual({ rank: null, count: 3 });
		expect(await rankOf(`vici_session=${ownToken}`)).toEqual({ rank: 2, count: 4 });
	});

	test('equal scores break by settled calls, then by user id ascending', async () => {
		// Against a weight-20 prior at 0.5, 30 wins in 40 calls and 10 in 10
		// both score exactly 2/3.
		const moreCalls = await rankedProfile({ calls: 40, wins: 30 });
		const fewerCalls = await rankedProfile({ calls: 10, wins: 10 });
		const twinA = await rankedProfile({ calls: 12, wins: 6 });
		const twinB = await rankedProfile({ calls: 12, wins: 6 });
		const [low, high] = [twinA, twinB].sort();

		const ids = (await listLeaderboard()).map((item) => item.userId);

		expect(ids.indexOf(moreCalls) + 1).toBe(ids.indexOf(fewerCalls));
		expect(ids.slice(-2)).toEqual([low ?? twinA, high ?? twinB]);
	});

	test('a record split across the custodial and a linked principal ranks on its sum', async () => {
		// Neither half reaches the qualify gate alone; together 16 wins in 16
		// calls score 26/36, between `second` (55/70) and the 2/3 pair above.
		const half = 8;

		expect(half).toBeLessThan(LEADERBOARD_QUALIFY_MIN);

		const split = await rankedProfile({ calls: half, wins: half });
		const legacy = Principal.fromUint8Array(randomBytes(29)).toText();

		await query(
			`insert into legacy_principals (principal, user_id, matched_via) values ($1, $2, 'claim')`,
			[legacy, split]
		);
		settled?.settlePrincipal({
			principal: legacy,
			atMs: Date.UTC(2026, 0, 1),
			calls: half,
			wins: half
		});

		const ids = (await listLeaderboard()).map((item) => item.userId);

		expect(ids.indexOf(split)).toBe(ids.indexOf(second) + 1);
		expect((await getUserRankAndCount({ userId: split })).rank).toBe(ids.indexOf(split) + 1);
	});

	test('opting out takes effect at once, even while the ranking is cached', async () => {
		const late = await rankedProfile({ calls: 300, wins: 290 });

		expect((await listLeaderboard()).map((item) => item.userId)).toContain(late);
		expect((await getUserRankAndCount({ userId: late })).rank).toBe(1);

		await optOutOfLeaderboard(late);

		expect((await listLeaderboard()).map((item) => item.userId)).not.toContain(late);
		expect((await getUserRankAndCount({ userId: late })).rank).toBeUndefined();
	});
});
