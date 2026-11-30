// The daily standings pass: a profile in the global leaderboard's top tenth
// extends its top-decile run once per UTC day, a missed day starts it again
// and a profile outside resets to zero; a closed month's sharpest-eye podium
// raises each placed profile's best tier and never lowers one.

import { afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { query } from '../src/db/client';
import { clearCache } from '../src/engine/cache';
import { DAY_IN_MS, monthStartMs, previousMonthAnchor } from '../src/lib/time';
import { LEADERBOARD_QUALIFY_MIN } from '../src/profiles/leaderboard';
import { isTopDecile, recordDailyStandings } from '../src/profiles/standings';
import { MONTHLY_MIN_CALLS } from '../src/profiles/stats';
import { ensureMigrated } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { stubSettledHistory, type SettledHistoryStub } from './helpers/settlements';
import { dbAvailable } from './helpers/setup';

describe('top decile', () => {
	test('admits the best tenth of a board of ten or more, nobody on a smaller one', () => {
		expect(isTopDecile({ rank: 1, count: 10 })).toBe(true);
		expect(isTopDecile({ rank: 2, count: 19 })).toBe(false);
		expect(isTopDecile({ rank: 2, count: 20 })).toBe(true);
		expect(isTopDecile({ rank: 1, count: 9 })).toBe(false);
	});
});

describe.if(dbAvailable)('daily standings', () => {
	let settled: SettledHistoryStub | undefined;

	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		clearCache();
		settled = stubSettledHistory();
	});

	afterEach(() => {
		settled?.restore();
		settled = undefined;
	});

	const standing = async (
		userId: string
	): Promise<{ streak: number; day: string | null; tier: string | null }> => {
		const [row] = await query<{
			top_decile_streak: number;
			last_top_decile_day: string | null;
			sharpest_eye_best_tier: string | null;
		}>(
			`select top_decile_streak, last_top_decile_day, sharpest_eye_best_tier
			 from profiles where user_id = $1`,
			[userId]
		);

		return {
			streak: row?.top_decile_streak ?? -1,
			day: row?.last_top_decile_day ?? null,
			tier: row?.sharpest_eye_best_tier ?? null
		};
	};

	/** Ten ranked profiles, the first with the best record, so a board of ten
	 * puts only it in the top tenth. Settled far in the past, so no month
	 * window of the test clock counts them. */
	const seedBoard = async (): Promise<string[]> => {
		const users: string[] = [];

		for (let place = 0; place < 10; place += 1) {
			const { userId } = await createTestProfile();

			settled?.settle({
				userId,
				atMs: Date.UTC(2001, 0, 15),
				calls: LEADERBOARD_QUALIFY_MIN * 10,
				wins: place === 0 ? LEADERBOARD_QUALIFY_MIN * 10 : LEADERBOARD_QUALIFY_MIN
			});
			users.push(userId);
		}

		return users;
	};

	test('the top tenth extends its run once a day, a missed day restarts it, the rest resets', async () => {
		const [best, other] = await seedBoard();
		const dayMs = Date.UTC(3101, 0, 10, 12);

		await query(`update profiles set top_decile_streak = 5 where user_id = $1`, [other]);
		await recordDailyStandings({ nowMs: dayMs });

		expect(await standing(best ?? '')).toMatchObject({ streak: 1, day: '3101-01-10' });
		expect(await standing(other ?? '')).toMatchObject({ streak: 0, day: '3101-01-10' });

		await recordDailyStandings({ nowMs: dayMs + 60_000 });

		expect((await standing(best ?? '')).streak).toBe(1);

		await recordDailyStandings({ nowMs: dayMs + DAY_IN_MS });

		expect((await standing(best ?? '')).streak).toBe(2);

		await recordDailyStandings({ nowMs: dayMs + 3 * DAY_IN_MS });

		expect(await standing(best ?? '')).toMatchObject({ streak: 1, day: '3101-01-13' });
	});

	test("a closed month's podium raises the best tier and never lowers it", async () => {
		const nowMs = Date.UTC(3102, 5, 10);
		const monthAtMs = monthStartMs(previousMonthAnchor(nowMs)) + DAY_IN_MS;
		const { userId: gold } = await createTestProfile();
		const { userId: silver } = await createTestProfile();

		settled?.settle({
			userId: gold,
			atMs: monthAtMs,
			calls: MONTHLY_MIN_CALLS,
			wins: MONTHLY_MIN_CALLS
		});
		settled?.settle({
			userId: silver,
			atMs: monthAtMs,
			calls: MONTHLY_MIN_CALLS,
			wins: MONTHLY_MIN_CALLS - 1
		});
		await query(`update profiles set sharpest_eye_best_tier = 'gold' where user_id = $1`, [silver]);

		await recordDailyStandings({ nowMs });
		await recordDailyStandings({ nowMs: nowMs + 60_000 });

		expect((await standing(gold)).tier).toBe('gold');
		expect((await standing(silver)).tier).toBe('gold');
	});
});
