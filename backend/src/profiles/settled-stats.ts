// A predictor's performance figures, derived on read from what the engine
// recorded for them (their fills and settlements) and from the league and
// battle rows the API owns. Nothing here is client-written or cached past
// the public read window, so a market that settles shows up on the next read
// of the profile, the Dash or the trophy shelf.

import { isNullish, nonNullish } from '@dfinity/utils';
import { query } from '../db/client';
import type { ClearingDid } from '../declarations';
import { cached, PUBLIC_READ_TTL_MS } from '../engine/cache';
import { getTradeHistory, getUsdDecimals } from '../engine/clearing';
import { getMyBattleStats } from '../leagues/battles';
import { listMyLeagues } from '../leagues/leagues';
import { ZERO } from '../lib/constants';
import { logger } from '../lib/logger';
import { nsToMs } from '../lib/time';
import { classificationMacros, MACRO_IDS, type MacroId } from '../markets/taxonomy';
import { isContrarianEntry, isWinningSettlement, paidSideEntryPrice } from '../vxp/achievements';
import { executedPredictionCount } from '../vxp/predictions';
import type { Profile } from './profile';

// The app holds the same four values (`src/lib/types/user-stats.ts`,
// `src/lib/constants/menagerie.constants.ts`) for its trophy copy and
// ladders; the shared-drift suite pins each pair.

/** Recent-settlements cap: keeps the Dash payload tight. */
export const USER_STATS_RECENT_LIMIT = 10;

/** Comebacks: a win that ends a run of at least this many settled losses. */
export const COMEBACK_COLD_STREAK_LOSSES = 3;

/** A category counts as won with at least this many settled calls in it... */
export const MAGPIE_MIN_CATEGORY_CALLS = 3;

/** ...at a win ratio of at least this (0 to 1). */
export const MAGPIE_MIN_CATEGORY_ACCURACY = 0.5;

export interface CategoryStatsBucket {
	calls: number;
	wins: number;
}

export interface RecentSettlementSnapshot {
	marketId: string;
	tag: MacroId | '';
	win: boolean;
	settledAtMs: number;
	vxp: number;
	contrarian: boolean;
}

/** The Dash read: per-category settled calls and the latest settlements. */
export interface UserStats {
	userId: string;
	categoryStats: Record<string, CategoryStatsBucket>;
	recentSettlements: RecentSettlementSnapshot[];
	computedAtMs: number;
}

/** The profile fields the engine history decides. */
const HISTORY_FIGURE_FIELDS = [
	'totalTrades',
	'winRate',
	'accuracy',
	'pnl',
	'streak',
	'contrarianWins',
	'bestUpsetConsensus',
	'onFireStreak',
	'comebacks',
	'winningCategories'
] as const satisfies readonly (keyof Profile)[];

/** The profile fields the league and battle rows decide. */
const LEAGUE_FIGURE_FIELDS = [
	'leaguesJoined',
	'leaguesFounded',
	'boutsWon'
] as const satisfies readonly (keyof Profile)[];

/** Every profile field derived here, never taken from a client write. Equal
 * to the app's `SETTLED_PROFILE_FIELDS`
 * (`src/lib/constants/profile.constants.ts`); the shared-drift suite pins
 * the two. */
export const SETTLED_PROFILE_FIELDS = [...HISTORY_FIGURE_FIELDS, ...LEAGUE_FIGURE_FIELDS] as const;

export type HistoryFigures = Pick<Profile, (typeof HISTORY_FIGURE_FIELDS)[number]>;

export type LeagueFigures = Pick<Profile, (typeof LEAGUE_FIGURE_FIELDS)[number]>;

export interface SettledHistoryStats {
	figures: HistoryFigures;
	categoryStats: Record<string, CategoryStatsBucket>;
	recentSettlements: RecentSettlementSnapshot[];
}

const isSettlement = ({ event_type }: ClearingDid.Event): boolean => 'Settled' in event_type;

const baseUnitsToNumber = ({ value, decimals }: { value: bigint; decimals: number }): number =>
	Number(value) / 10 ** decimals;

/** Longest run of consecutive winning settlements, oldest first. */
const longestWinRun = (chronological: readonly ClearingDid.Event[]): number => {
	let longest = 0;
	let run = 0;

	for (const settlement of chronological) {
		run = isWinningSettlement(settlement) ? run + 1 : 0;
		longest = Math.max(longest, run);
	}

	return longest;
};

/** Wins that end a cold streak of {@link COMEBACK_COLD_STREAK_LOSSES} or more
 * settled losses. A break-even settlement is neither a loss nor a recovery:
 * it ends the run without scoring. */
const coldStreakComebacks = (chronological: readonly ClearingDid.Event[]): number => {
	let comebacks = 0;
	let losses = 0;

	for (const { qty } of chronological) {
		if (qty > ZERO) {
			comebacks += losses >= COMEBACK_COLD_STREAK_LOSSES ? 1 : 0;
			losses = 0;
		} else {
			losses = qty < ZERO ? losses + 1 : 0;
		}
	}

	return comebacks;
};

const countWinningCategories = (categoryStats: Record<string, CategoryStatsBucket>): number =>
	Object.values(categoryStats).filter(
		({ calls, wins }) =>
			calls >= MAGPIE_MIN_CATEGORY_CALLS && wins / calls >= MAGPIE_MIN_CATEGORY_ACCURACY
	).length;

/**
 * Every figure a trade history decides, pure. A settlement's signed qty is
 * its realized cashflow in USD base units, so a positive one is a win and the
 * sum is the lifetime P&L. A settlement counts in the category of its
 * market's primary macro; one with no known macro counts in no category.
 */
export const deriveSettledHistoryStats = ({
	events,
	macroOfSeries,
	usdDecimals
}: {
	events: readonly ClearingDid.Event[];
	macroOfSeries: ReadonlyMap<string, MacroId>;
	usdDecimals: number;
}): SettledHistoryStats => {
	const chronological = events
		.filter(isSettlement)
		.sort((a, b) => (a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0));
	const newestFirst = [...chronological].reverse();
	const wins = chronological.filter(isWinningSettlement);
	// Each win's entry price, read once from its own series' fills: the held
	// position is rebuilt per series, never from the whole history per win.
	const eventsBySeries = new Map<string, ClearingDid.Event[]>();

	for (const event of events) {
		const seriesEvents = eventsBySeries.get(event.series_id);

		if (isNullish(seriesEvents)) {
			eventsBySeries.set(event.series_id, [event]);
		} else {
			seriesEvents.push(event);
		}
	}

	const entryPriceOfWin = new Map(
		wins.map((settlement) => [
			settlement,
			paidSideEntryPrice(eventsBySeries.get(settlement.series_id) ?? [])(settlement)
		])
	);
	const contrarian = (settlement: ClearingDid.Event): boolean =>
		isContrarianEntry(entryPriceOfWin.get(settlement));
	const firstNonWin = newestFirst.findIndex((settlement) => !isWinningSettlement(settlement));

	const categoryStats: Record<string, CategoryStatsBucket> = Object.fromEntries(
		MACRO_IDS.map((macro) => [macro, { calls: 0, wins: 0 }])
	);

	for (const settlement of chronological) {
		const bucket = categoryStats[macroOfSeries.get(settlement.series_id) ?? ''];

		if (nonNullish(bucket)) {
			bucket.calls += 1;
			bucket.wins += isWinningSettlement(settlement) ? 1 : 0;
		}
	}

	const upsetPrices = wins
		.map((settlement) => entryPriceOfWin.get(settlement))
		.filter((price): price is number => nonNullish(price) && price > 0 && price <= 1);
	const winRate = chronological.length > 0 ? (wins.length / chronological.length) * 100 : 0;

	return {
		figures: {
			totalTrades: executedPredictionCount(events),
			winRate,
			accuracy: winRate,
			pnl: baseUnitsToNumber({
				value: chronological.reduce((sum, { qty }) => sum + qty, ZERO),
				decimals: usdDecimals
			}),
			streak: firstNonWin === -1 ? newestFirst.length : firstNonWin,
			contrarianWins: wins.filter(contrarian).length,
			bestUpsetConsensus: upsetPrices.length > 0 ? Math.min(...upsetPrices) : undefined,
			onFireStreak: longestWinRun(chronological),
			comebacks: coldStreakComebacks(chronological),
			winningCategories: countWinningCategories(categoryStats)
		},
		categoryStats,
		recentSettlements: newestFirst.slice(0, USER_STATS_RECENT_LIMIT).map((settlement) => {
			const win = isWinningSettlement(settlement);

			return {
				marketId: settlement.series_id,
				tag: macroOfSeries.get(settlement.series_id) ?? '',
				win,
				settledAtMs: nsToMs(settlement.timestamp),
				vxp: win ? baseUnitsToNumber({ value: settlement.qty, decimals: usdDecimals }) : 0,
				contrarian: win && contrarian(settlement)
			};
		})
	};
};

/** The primary macro of each given series, from its stored taxonomy tags. */
const primaryMacrosOf = async (seriesIds: readonly string[]): Promise<Map<string, MacroId>> => {
	if (seriesIds.length === 0) {
		return new Map();
	}

	const rows = await query<{ series_id: string; tags: unknown }>(
		`select series_id, tags from market_metadata where series_id = any($1::text[])`,
		[[...seriesIds]]
	);

	return new Map(
		rows.flatMap(({ series_id, tags }) => {
			const macro = Array.isArray(tags)
				? classificationMacros(tags.filter((tag): tag is string => typeof tag === 'string'))[0]
				: undefined;

			return isNullish(macro) ? [] : [[series_id, macro] as const];
		})
	);
};

/** One user's history figures, shared by every read inside the public read
 * window: the owner's Dash and profile, and anyone opening their profile. */
export const getSettledHistoryStats = ({
	userId
}: {
	userId: string;
}): Promise<SettledHistoryStats> =>
	cached({
		key: `settled-stats:${userId}`,
		ttlMs: PUBLIC_READ_TTL_MS,
		load: async () => {
			const events = await getTradeHistory({ userId });
			const settledSeries = [
				...new Set(events.filter(isSettlement).map(({ series_id }) => series_id))
			];

			return deriveSettledHistoryStats({
				events,
				macroOfSeries: await primaryMacrosOf(settledSeries),
				usdDecimals: await getUsdDecimals()
			});
		}
	});

/**
 * The league trophy counters, each the highest ever seen: leaving a league or
 * a deleted battle never takes back a rung already reached. The current
 * counts come from the rosters and the resolved battles; a higher one raises
 * the stored mark in the same statement that reads it.
 */
export const readLeagueFigures = async ({ userId }: { userId: string }): Promise<LeagueFigures> => {
	const leagues = await listMyLeagues(userId);
	const { boutsWon } = await getMyBattleStats(userId);
	const leaguesFounded = leagues.filter(
		({ league, role }) => role === 'owner' && league.ownerUserId === userId
	).length;

	const current = { leaguesJoined: leagues.length, leaguesFounded, boutsWon };

	// Only a rise writes, so a profile read stays a read.
	const raised = await query<{
		leagues_joined: number;
		leagues_founded: number;
		bouts_won: number;
	}>(
		`update profiles set
		   leagues_joined = greatest(leagues_joined, $2),
		   leagues_founded = greatest(leagues_founded, $3),
		   bouts_won = greatest(bouts_won, $4)
		 where user_id = $1
		   and (leagues_joined < $2 or leagues_founded < $3 or bouts_won < $4)
		 returning leagues_joined, leagues_founded, bouts_won`,
		[userId, current.leaguesJoined, current.leaguesFounded, current.boutsWon]
	);
	const row =
		raised[0] ??
		(
			await query<{ leagues_joined: number; leagues_founded: number; bouts_won: number }>(
				`select leagues_joined, leagues_founded, bouts_won from profiles where user_id = $1`,
				[userId]
			)
		)[0];

	return isNullish(row)
		? current
		: {
				leaguesJoined: row.leagues_joined,
				leaguesFounded: row.leagues_founded,
				boutsWon: row.bouts_won
			};
};

/** The history figures of an account with nothing settled: what a list read
 * shows (none is stored) and what a profile read shows while the engine
 * cannot be read. */
export const NO_HISTORY_FIGURES: HistoryFigures = deriveSettledHistoryStats({
	events: [],
	macroOfSeries: new Map(),
	usdDecimals: 0
}).figures;

/**
 * The profile with its performance figures filled in from the server's own
 * data. When the engine cannot be read the history figures read as no record
 * for this read ({@link NO_HISTORY_FIGURES}), logged, so one unreachable canister never fails a
 * profile read the whole app waits on.
 */
export const withSettledFigures = async <P extends Profile>(profile: P): Promise<P> => {
	const { userId } = profile;
	const leagueFigures = await readLeagueFigures({ userId });

	try {
		const { figures } = await getSettledHistoryStats({ userId });

		return { ...profile, ...leagueFigures, ...figures };
	} catch (err) {
		logger.warn(`settled figures unavailable for ${userId}:`, err);

		return { ...profile, ...leagueFigures, ...NO_HISTORY_FIGURES };
	}
};

/** The Dash read for the owner, computed now. */
export const getUserStats = async ({ userId }: { userId: string }): Promise<UserStats> => {
	const { categoryStats, recentSettlements } = await getSettledHistoryStats({ userId });

	return { userId, categoryStats, recentSettlements, computedAtMs: Date.now() };
};
