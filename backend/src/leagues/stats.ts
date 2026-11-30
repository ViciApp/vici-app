// The per-league counter rows battles stamp as kickoff baselines. Nothing
// writes them any more: they were fanned out from the client's own profile
// figures, which are now derived from settled history on every read
// (`profiles/settled-stats.ts`). Tournament matches and battles are scored
// from settled history, never from these rows.

import { isNullish, nonNullish } from '@dfinity/utils';
import { query, type TxQuery } from '../db/client';
import { MACRO_IDS, type MacroId } from '../markets/taxonomy';

export interface CategoryBucket {
	calls: number;
	wins: number;
}

export interface LeagueStats {
	leagueId: string;
	totalCalls: number;
	wins: number;
	categories: Partial<Record<string, CategoryBucket>>;
	updatedAtMs: number;
}

interface LeagueStatsRow {
	league_id: string;
	total_calls: number;
	wins: number;
	categories: Partial<Record<string, CategoryBucket>>;
	updated_at_ms: string;
}

const shapeStats = (row: LeagueStatsRow): LeagueStats => ({
	leagueId: row.league_id,
	totalCalls: row.total_calls,
	wins: row.wins,
	categories: row.categories ?? {},
	updatedAtMs: Number(row.updated_at_ms)
});

export type BattleScope = 'all' | MacroId;

export const isBattleScope = (value: string): value is BattleScope =>
	value === 'all' || (MACRO_IDS as readonly string[]).includes(value);

export const getLeagueStats = async (
	leagueId: string,
	q: TxQuery = query
): Promise<LeagueStats | undefined> => {
	const rows = await q<LeagueStatsRow>(
		`select league_id, total_calls, wins, categories, updated_at_ms::text
		 from league_stats where league_id = $1`,
		[leagueId]
	);

	return nonNullish(rows[0]) ? shapeStats(rows[0]) : undefined;
};

/** The `(calls, wins)` bucket a battle scope reads: 'all' is the lifetime
 * aggregate, a macro id its category bucket, zero when absent. */
export const leagueStatsBucket = ({
	stats,
	scope
}: {
	stats: LeagueStats | undefined;
	scope: BattleScope;
}): CategoryBucket => {
	if (isNullish(stats)) {
		return { calls: 0, wins: 0 };
	}

	if (scope === 'all') {
		return { calls: stats.totalCalls, wins: stats.wins };
	}

	const bucket = stats.categories[scope];

	return { calls: bucket?.calls ?? 0, wins: bucket?.wins ?? 0 };
};
