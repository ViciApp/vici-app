// A predictor's performance figures, derived on read from what the engine
// recorded for them (their fills and settlements) and from the league and
// battle rows the API owns. Nothing here is client-written or cached past
// the public read window, so a market that settles shows up on the next read
// of the profile, the Dash or the trophy shelf.

import { isNullish, nonNullish } from '@dfinity/utils';
import type { ClearingDid } from '../../../declarations';
import { query } from '../db/client';
import { cachedByInput, PUBLIC_READ_TTL_MS } from '../engine/cache';
import { getTradeHistory, getUsdDecimals } from '../engine/clearing';
import { getMyBattleStats } from '../leagues/battles';
import { listMyLeagues } from '../leagues/leagues';
import { ZERO } from '../lib/constants';
import { logger } from '../lib/logger';
import { nsToMs } from '../lib/time';
import { classificationMacros, MACRO_IDS, type MacroId } from '../markets/taxonomy';
import {
	activityVerifiedAchievements,
	engineVerifiedAchievements,
	isContrarianEntry,
	isWinningSettlement,
	ownsQualifyingLeague,
	paidSideEntryPrice
} from '../vxp/achievements';
import { dailyStreakOf, listActivityDays } from '../vxp/activity-days';
import { mintedAchievementIds, paidAwardsBaseUnits } from '../vxp/awards';
import { TOP_DECILE_STREAK_TARGET, vxpFromBaseUnits } from '../vxp/constants';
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

/** The marks the server raises and never lowers: the league counters, the
 * earned points and the level they give, the unlocked achievements. */
const MARK_FIELDS = [
	'leaguesJoined',
	'leaguesFounded',
	'boutsWon',
	'points',
	'level',
	'unlockedAchievements'
] as const satisfies readonly (keyof Profile)[];

/** The leaderboard standings the daily job records (`standings.ts`). */
const STANDING_FIELDS = [
	'topDecileStreak',
	'lastTopDecileDay',
	'sharpestEyeBestTier'
] as const satisfies readonly (keyof Profile)[];

/** Every profile field the server derives, never taken from a client write.
 * Equal to the app's `DERIVED_PROFILE_FIELDS`
 * (`src/lib/constants/profile.constants.ts`); the shared-drift suite pins
 * the two. */
export const DERIVED_PROFILE_FIELDS = [
	...HISTORY_FIGURE_FIELDS,
	...MARK_FIELDS,
	...STANDING_FIELDS
] as const;

export type HistoryFigures = Pick<Profile, (typeof HISTORY_FIGURE_FIELDS)[number]>;

export type ProfileMarks = Pick<Profile, (typeof MARK_FIELDS)[number]>;

/** Points that lift a profile one level. */
export const POINTS_PER_LEVEL = 500;

/** The level a lifetime points score gives. */
export const levelOf = (points: number): number => Math.floor(points / POINTS_PER_LEVEL) + 1;

export interface SettledHistoryStats {
	figures: HistoryFigures;
	categoryStats: Record<string, CategoryStatsBucket>;
	recentSettlements: RecentSettlementSnapshot[];
	/** What the winning settlements paid out, in whole VXP. */
	winnings: number;
	/** The achievements the engine history unlocks (`engineVerifiedAchievements`). */
	engineAchievements: string[];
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
	const totalTrades = executedPredictionCount(events);
	const streak = firstNonWin === -1 ? newestFirst.length : firstNonWin;
	const contrarianWins = wins.filter(contrarian).length;

	return {
		winnings: baseUnitsToNumber({
			value: wins.reduce((sum, { qty }) => sum + qty, ZERO),
			decimals: usdDecimals
		}),
		engineAchievements: engineVerifiedAchievements({
			executedPredictions: totalTrades,
			settledCount: chronological.length,
			wins: wins.length,
			currentWinStreak: streak,
			contrarianWins
		}),
		figures: {
			totalTrades,
			winRate,
			accuracy: winRate,
			pnl: baseUnitsToNumber({
				value: chronological.reduce((sum, { qty }) => sum + qty, ZERO),
				decimals: usdDecimals
			}),
			streak,
			contrarianWins,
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
 * window: the owner's Dash and profile, and anyone opening their profile. The
 * user is the one a public profile read names, so the key is request input. */
export const getSettledHistoryStats = ({
	userId
}: {
	userId: string;
}): Promise<SettledHistoryStats> =>
	cachedByInput({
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

/** The achievements the profile's recorded standings unlock: display only,
 * these never mint (`docs/ai/economy.md`). */
const standingAchievements = ({
	topDecileStreak,
	sharpestEyeBestTier
}: Pick<Profile, 'topDecileStreak' | 'sharpestEyeBestTier'>): string[] => [
	...(topDecileStreak >= TOP_DECILE_STREAK_TARGET ? ['top-decile'] : []),
	...(nonNullish(sharpestEyeBestTier) ? ['sharpest-eye'] : [])
];

interface MarksRow {
	leagues_joined: number;
	leagues_founded: number;
	bouts_won: number;
	points: number;
	unlocked_achievements: string[];
}

/**
 * The marks of a profile, each the highest ever reached, so leaving a league,
 * a broken win run or an engine that cannot be read never takes back a rung,
 * a point or an achievement. The current values come from the server's own
 * data: the rosters and resolved battles, the VXP really paid to the account
 * plus what its winning settlements paid out, and every achievement the
 * engine history, the activity days, the rosters, the recorded standings or a
 * mint already proves. A higher value raises the stored mark in the same
 * statement that reads it; only a rise writes, so a profile read stays a read.
 */
export const readProfileMarks = async ({
	profile,
	history
}: {
	profile: Profile;
	history: Pick<SettledHistoryStats, 'winnings' | 'engineAchievements'> | undefined;
}): Promise<ProfileMarks> => {
	const { userId } = profile;
	const leagues = await listMyLeagues(userId);
	const { boutsWon } = await getMyBattleStats(userId);
	const leaguesFounded = leagues.filter(
		({ league, role }) => role === 'owner' && league.ownerUserId === userId
	).length;
	const paid = await paidAwardsBaseUnits({ userId });
	const points = Math.floor(vxpFromBaseUnits(paid) + (history?.winnings ?? 0));
	const achievements = [
		...(history?.engineAchievements ?? []),
		...activityVerifiedAchievements({
			dailyStreak: dailyStreakOf(await listActivityDays({ userId })),
			ownsQualifyingLeague: await ownsQualifyingLeague({ userId })
		}),
		...standingAchievements(profile),
		...(await mintedAchievementIds({ userId }))
	];
	const unlocked = [...new Set(achievements)];

	const raised = await query<MarksRow>(
		`update profiles set
		   leagues_joined = greatest(leagues_joined, $2),
		   leagues_founded = greatest(leagues_founded, $3),
		   bouts_won = greatest(bouts_won, $4),
		   points = greatest(points, $5),
		   unlocked_achievements = unlocked_achievements || coalesce((
		     select jsonb_agg(t.id order by t.n)
		     from jsonb_array_elements($6::jsonb) with ordinality as t(id, n)
		     where not unlocked_achievements @> jsonb_build_array(t.id)
		   ), '[]'::jsonb)
		 where user_id = $1
		   and (leagues_joined < $2 or leagues_founded < $3 or bouts_won < $4 or points < $5
		     or not unlocked_achievements @> $6::jsonb)
		 returning leagues_joined, leagues_founded, bouts_won, points, unlocked_achievements`,
		[userId, leagues.length, leaguesFounded, boutsWon, points, JSON.stringify(unlocked)]
	);
	const row =
		raised[0] ??
		(
			await query<MarksRow>(
				`select leagues_joined, leagues_founded, bouts_won, points, unlocked_achievements
				 from profiles where user_id = $1`,
				[userId]
			)
		)[0];
	const marks = isNullish(row)
		? {
				leaguesJoined: leagues.length,
				leaguesFounded,
				boutsWon,
				points,
				unlockedAchievements: unlocked
			}
		: {
				leaguesJoined: row.leagues_joined,
				leaguesFounded: row.leagues_founded,
				boutsWon: row.bouts_won,
				points: row.points,
				unlockedAchievements: row.unlocked_achievements
			};

	return { ...marks, level: levelOf(marks.points) };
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
 * The profile with its performance figures and marks filled in from the
 * server's own data. When the engine cannot be read the history figures read
 * as no record for this read ({@link NO_HISTORY_FIGURES}), logged, and the
 * marks keep their stored highs, so one unreachable canister never fails a
 * profile read the whole app waits on nor takes a point back.
 */
export const withSettledFigures = async <P extends Profile>(profile: P): Promise<P> => {
	const { userId } = profile;
	let history: SettledHistoryStats | undefined;

	try {
		history = await getSettledHistoryStats({ userId });
	} catch (err) {
		logger.warn(`settled figures unavailable for ${userId}:`, err);
	}

	return {
		...profile,
		...(history?.figures ?? NO_HISTORY_FIGURES),
		...(await readProfileMarks({ profile, history }))
	};
};

/** The Dash read for the owner, computed now. */
export const getUserStats = async ({ userId }: { userId: string }): Promise<UserStats> => {
	const { categoryStats, recentSettlements } = await getSettledHistoryStats({ userId });

	return { userId, categoryStats, recentSettlements, computedAtMs: Date.now() };
};
