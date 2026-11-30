// The forward-only rename of the Economics and Sport macro ids (and their
// catch-all micros) in every stored place, its shape guards and its re-run.
//
// The migration is a table-wide backfill, so it never runs against the shared
// test tables: each case builds empty copies of the tables it rewrites in a
// throwaway schema, points `search_path` at it, and rolls the whole
// transaction back. Other suites' rows are never read or written.

import { isNullish } from '@dfinity/utils';
import { beforeAll, describe, expect, test } from 'bun:test';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pool, type TxQuery } from '../src/db/client';
import { ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const MIGRATION = readFileSync(
	join(import.meta.dir, '../src/db/migrations/0036_macro_ids_economics_sport.sql'),
	'utf8'
);

const REWRITTEN_TABLES = ['market_metadata', 'battles', 'profiles'] as const;

/** Tables the migration rewrote that a later one dropped, rebuilt with the
 * columns they had when it ran, so its re-run is still checked. */
const DROPPED_TABLES: Record<string, string> = {
	user_stats: `user_id uuid primary key,
		category_stats jsonb not null default '{}',
		recent_settlements jsonb not null default '[]',
		computed_at_ms bigint not null default 0,
		updated_at timestamptz not null default now()`,
	league_stats: `league_id text primary key,
		total_calls int not null default 0 check (total_calls >= 0),
		wins int not null default 0 check (wins >= 0),
		categories jsonb not null default '{}',
		updated_at_ms bigint not null default 0,
		check (wins <= total_calls)`
};

/** Run `fn` against isolated, empty copies of the rewritten tables (columns,
 * defaults and checks, no foreign keys), then roll everything back. */
const inIsolatedTables = async (fn: (q: TxQuery) => Promise<void>): Promise<void> => {
	const client = await pool.connect();
	const schema = `mig_0036_${randomBytes(6).toString('hex')}`;
	const q: TxQuery = async <T>(text: string, params: unknown[] = []): Promise<T[]> =>
		(await client.query(text, params)).rows as T[];

	try {
		await q('begin');

		await q(`create schema ${schema}`);

		for (const table of REWRITTEN_TABLES) {
			await q(`create table ${schema}.${table} (like public.${table} including all)`);
		}

		for (const [table, columns] of Object.entries(DROPPED_TABLES)) {
			await q(`create table ${schema}.${table} (${columns})`);
		}

		await q(`set local search_path = ${schema}`);

		await fn(q);
	} finally {
		await q('rollback');
		client.release();
	}
};

const firstRow = async <T>({
	q,
	sql,
	params
}: {
	q: TxQuery;
	sql: string;
	params: unknown[];
}): Promise<T> => {
	const [row] = await q<T>(sql, params);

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
		await inIsolatedTables(async (q) => {
			await q(
				`insert into market_metadata (series_id, tags) values
				   ('renamed', '["sports-other", "nba", "economy-other", "sports", "world-cup"]'),
				   ('merged', '["sport-other", "sports-other", "economy"]'),
				   ('malformed', '{"sports-other": true}')`
			);

			await q(MIGRATION);

			expect(await q(`select series_id, tags from market_metadata order by series_id`)).toEqual([
				{ series_id: 'malformed', tags: { 'sports-other': true } },
				{ series_id: 'merged', tags: ['sport-other', 'economics'] },
				{
					series_id: 'renamed',
					tags: ['sport-other', 'nba', 'economics-other', 'sport', 'world-cup']
				}
			]);
		});
	});

	test('user stats rename category keys and settlement tags; a new key already there wins', async () => {
		await inIsolatedTables(async (q) => {
			const [renamed, both, malformed] = [randomUUID(), randomUUID(), randomUUID()];

			await q(
				`insert into user_stats (user_id, category_stats, recent_settlements) values
				   ($1, '{"sports": {"calls": 4, "wins": 2}, "economy": {"calls": 1, "wins": 1}, "crypto": {"calls": 3, "wins": 0}}',
				    '[{"marketId": "a", "tag": "sports", "win": true}, {"marketId": "b", "tag": "crypto"}, "junk", {"marketId": "c"}]'),
				   ($2, '{"sports": {"calls": 1, "wins": 0}, "sport": {"calls": 9, "wins": 5}}', '[]'),
				   ($3, '["sports"]', '{"tag": "sports"}')`,
				[renamed, both, malformed]
			);

			await q(MIGRATION);

			const stats = (
				userId: string
			): Promise<{ category_stats: unknown; recent_settlements: unknown }> =>
				firstRow({
					q,
					sql: `select category_stats, recent_settlements from user_stats where user_id = $1`,
					params: [userId]
				});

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
	});

	test('league counters, battle scopes, Flow tags and interests follow', async () => {
		await inIsolatedTables(async (q) => {
			const [userId, otherId] = [randomUUID(), randomUUID()];

			await q(`insert into league_stats (league_id, categories) values ('lg', $1::jsonb)`, [
				JSON.stringify({ economy: { calls: 7, wins: 3 }, tech: { calls: 1, wins: 1 } })
			]);
			await q(
				`insert into battles (id, kind, side_a, side_b, proposer_user_id, state, kickoff_ms,
				   settle_ms, scope)
				 values ('bt', 'duel', $1, $2, $3, 'proposed', 1, 2, 'sports')`,
				[userId, otherId, userId]
			);
			await q(
				`insert into profiles (user_id, preferences, interests) values ($1, $2::jsonb, $3::jsonb)`,
				[
					userId,
					JSON.stringify({ flowTags: ['politics', 'economy', 'sports'], soundEnabled: false }),
					JSON.stringify(['sports', 'tech'])
				]
			);

			await q(MIGRATION);

			expect(await q(`select categories from league_stats`)).toEqual([
				{ categories: { economics: { calls: 7, wins: 3 }, tech: { calls: 1, wins: 1 } } }
			]);
			expect(await q(`select scope from battles`)).toEqual([{ scope: 'sport' }]);
			expect(await q(`select preferences, interests from profiles`)).toEqual([
				{
					preferences: { flowTags: ['politics', 'economics', 'sport'], soundEnabled: false },
					interests: ['sport', 'tech']
				}
			]);
		});
	});

	test('running the migration again writes nothing', async () => {
		await inIsolatedTables(async (q) => {
			await q(`insert into market_metadata (series_id, tags) values ('srs', '["sports-other"]')`);

			await q(MIGRATION);

			// Every write leaves a new row version, so an unchanged `ctid` means the
			// second run did not touch the row.
			const snapshot = (): Promise<unknown> =>
				firstRow({ q, sql: `select tags, ctid::text as version from market_metadata`, params: [] });
			const before = await snapshot();

			await q(MIGRATION);

			expect(await snapshot()).toEqual(before);
			expect(before).toMatchObject({ tags: ['sport-other'] });
		});
	});
});
