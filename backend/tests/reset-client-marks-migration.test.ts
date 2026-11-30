// The one-off reset of the profile fields the app used to write itself:
// points, unlocked achievements and the standings go back to nothing, so no
// client-written value seeds a mark the server only ever raises. It runs
// inside a transaction that is rolled back, so other suites' rows stay as
// they are.

import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pool } from '../src/db/client';
import { ensureMigrated } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';

const MIGRATION = readFileSync(
	join(import.meta.dir, '../src/db/migrations/0037_reset_client_written_marks.sql'),
	'utf8'
);

describe.if(dbAvailable)('migration 0037: reset client-written marks', () => {
	test('a client-written score, achievement list and standing are cleared; everything else stays', async () => {
		await ensureMigrated();

		const { userId } = await createTestProfile({ dailyStreak: 4 });
		const client = await pool.connect();

		try {
			await client.query('begin');
			await client.query(
				`update profiles set points = 29788, unlocked_achievements = '["oracle"]'::jsonb,
				   top_decile_streak = 9, last_top_decile_day = '2026-11-01',
				   sharpest_eye_best_tier = 'gold'
				 where user_id = $1`,
				[userId]
			);
			await client.query(MIGRATION);

			const { rows } = await client.query(
				`select points, unlocked_achievements, top_decile_streak, last_top_decile_day,
				   sharpest_eye_best_tier, daily_streak
				 from profiles where user_id = $1`,
				[userId]
			);

			expect(rows[0]).toEqual({
				points: 0,
				unlocked_achievements: [],
				top_decile_streak: 0,
				last_top_decile_day: null,
				sharpest_eye_best_tier: null,
				daily_streak: 4
			});
		} finally {
			await client.query('rollback');
			client.release();
		}
	});
});
