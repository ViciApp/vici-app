// The forward-only rename of the Economics and Sport macro ids (and their
// catch-all micros) in every stored place, its shape guards and its re-run.

import { isNullish } from '@dfinity/utils';
import { beforeAll, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { query } from '../src/db/client';
import { createLeague } from '../src/leagues/leagues';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const MIGRATION = readFileSync(
	join(import.meta.dir, '../src/db/migrations/0036_macro_ids_economics_sport.sql'),
	'utf8'
);

const runMigration = async (): Promise<void> => {
	await query(MIGRATION);
};

const uniqueId = (prefix: string): string => `${prefix}-${randomBytes(6).toString('hex')}`;

const firstRow = async <T>(sql: string, params: unknown[]): Promise<T> => {
	const [row] = await query<T>(sql, params);

	if (isNullish(row)) {
		throw new Error('expected a row');
	}

	return row;
};

describe.if(dbAvailable)('migration 0036: economics and sport macro ids', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('market tags rename the catch-all micros and bare macro ids, keeping order', async () => {
		const renamed = uniqueId('srs');
		const merged = uniqueId('srs');
		const malformed = uniqueId('srs');

		await query(
			`insert into market_metadata (series_id, tags) values
			   ($1, '["sports-other", "nba", "economy-other", "sports", "world-cup"]'),
			   ($2, '["sport-other", "sports-other", "economy"]'),
			   ($3, '{"sports-other": true}')`,
			[renamed, merged, malformed]
		);

		await runMigration();

		const tags = async (seriesId: string): Promise<unknown> =>
			(
				await firstRow<{ tags: unknown }>(`select tags from market_metadata where series_id = $1`, [
					seriesId
				])
			).tags;

		expect(await tags(renamed)).toEqual([
			'sport-other',
			'nba',
			'economics-other',
			'sport',
			'world-cup'
		]);
		expect(await tags(merged)).toEqual(['sport-other', 'economics']);
		expect(await tags(malformed)).toEqual({ 'sports-other': true });
	});

	test('user stats rename category keys and settlement tags; a new key already there wins', async () => {
		const renamed = await createTestUser();
		const both = await createTestUser();
		const malformed = await createTestUser();

		await query(
			`insert into user_stats (user_id, category_stats, recent_settlements) values
			   ($1, '{"sports": {"calls": 4, "wins": 2}, "economy": {"calls": 1, "wins": 1}, "crypto": {"calls": 3, "wins": 0}}',
			    '[{"marketId": "a", "tag": "sports", "win": true}, {"marketId": "b", "tag": "crypto"}, "junk", {"marketId": "c"}]'),
			   ($2, '{"sports": {"calls": 1, "wins": 0}, "sport": {"calls": 9, "wins": 5}}', '[]'),
			   ($3, '["sports"]', '{"tag": "sports"}')`,
			[renamed, both, malformed]
		);

		await runMigration();

		const stats = (
			userId: string
		): Promise<{ category_stats: unknown; recent_settlements: unknown }> =>
			firstRow(`select category_stats, recent_settlements from user_stats where user_id = $1`, [
				userId
			]);

		expect(await stats(renamed)).toEqual({
			category_stats: {
				sport: { calls: 4, wins: 2 },
				economics: { calls: 1, wins: 1 },
				crypto: { calls: 3, wins: 0 }
			},
			recent_settlements: [
				{ marketId: 'a', tag: 'sport', win: true },
				{ marketId: 'b', tag: 'crypto' },
				'junk',
				{ marketId: 'c' }
			]
		});
		expect((await stats(both)).category_stats).toEqual({ sport: { calls: 9, wins: 5 } });
		expect(await stats(malformed)).toEqual({
			category_stats: ['sports'],
			recent_settlements: { tag: 'sports' }
		});
	});

	test('league counters, battle scopes, Flow tags and interests follow', async () => {
		const ownerId = await createTestUser();
		const league = await createLeague({
			id: uniqueId('lg'),
			name: 'Rename League',
			ownerUserId: ownerId
		});
		const battleId = uniqueId('bt');
		const other = await createTestUser();

		await query(
			`insert into league_stats (league_id, categories) values ($1, $2::jsonb)
			 on conflict (league_id) do update set categories = excluded.categories`,
			[league.id, JSON.stringify({ economy: { calls: 7, wins: 3 }, tech: { calls: 1, wins: 1 } })]
		);
		await query(
			`insert into battles (id, kind, side_a, side_b, proposer_user_id, state, kickoff_ms,
			   settle_ms, scope)
			 values ($1, 'duel', $2, $3, $4, 'proposed', 1, 2, 'sports')`,
			[battleId, ownerId, other, ownerId]
		);
		await query(
			`insert into profiles (user_id, preferences, interests) values ($1, $2::jsonb, $3::jsonb)
			 on conflict (user_id) do update set preferences = excluded.preferences,
			   interests = excluded.interests`,
			[
				ownerId,
				JSON.stringify({ flowTags: ['politics', 'economy', 'sports'], soundEnabled: false }),
				JSON.stringify(['sports', 'tech'])
			]
		);

		await runMigration();

		expect(
			await firstRow(`select categories from league_stats where league_id = $1`, [league.id])
		).toEqual({ categories: { economics: { calls: 7, wins: 3 }, tech: { calls: 1, wins: 1 } } });
		expect(await firstRow(`select scope from battles where id = $1`, [battleId])).toEqual({
			scope: 'sport'
		});
		expect(
			await firstRow(`select preferences, interests from profiles where user_id = $1`, [ownerId])
		).toEqual({
			preferences: { flowTags: ['politics', 'economics', 'sport'], soundEnabled: false },
			interests: ['sport', 'tech']
		});
	});

	test('running the migration again changes nothing', async () => {
		const seriesId = uniqueId('srs');

		await query(
			`insert into market_metadata (series_id, tags, updated_at_ms) values ($1, '["sports-other"]', 5)`,
			[seriesId]
		);

		await runMigration();

		const snapshot = (): Promise<unknown> =>
			firstRow(`select tags, xmin::text as version from market_metadata where series_id = $1`, [
				seriesId
			]);
		const before = await snapshot();

		await runMigration();

		expect(await snapshot()).toEqual(before);
		expect(before).toMatchObject({ tags: ['sport-other'] });
	});
});
