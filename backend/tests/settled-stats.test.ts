// A predictor's performance figures come from what the engine settled for
// them, on every read: the profile (own and public) and the Dash stats show
// the settled record, a profile write cannot set any of it, and the league
// trophy counters never fall back once reached.

import { isNullish } from '@dfinity/utils';
import { Principal } from '@icp-sdk/core/principal';
import { afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import type { ClearingDid, ClearingService, RegistryService } from '../src/declarations';
import { setEngineActorProvider } from '../src/engine/actors';
import { clearCache } from '../src/engine/cache';
import { app } from '../src/index';
import { createLeague } from '../src/leagues/leagues';
import { userIcPrincipalText } from '../src/lib/keys';
import type { MacroId } from '../src/markets/taxonomy';
import {
	COMEBACK_COLD_STREAK_LOSSES,
	deriveSettledHistoryStats,
	USER_STATS_RECENT_LIMIT
} from '../src/profiles/settled-stats';
import { parseVxp, TOP_DECILE_STREAK_TARGET } from '../src/vxp/constants';
import { ensureMigrated } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';

const USD_DECIMALS = 2;

let nextEventId = 1;

const event = ({
	eventType,
	qty,
	atMs,
	price,
	seriesId
}: {
	eventType: ClearingDid.EventType;
	qty: number;
	atMs: number;
	price: number;
	seriesId: string;
}): ClearingDid.Event => ({
	event_id: BigInt(nextEventId++),
	series_id: seriesId,
	user: Principal.anonymous(),
	clearing_id: Principal.anonymous(),
	qty: BigInt(qty),
	timestamp: BigInt(atMs) * BigInt(1_000_000),
	price: {
		timestamp: [],
		oracle_id: [],
		decimal: { value: BigInt(Math.round(price * 100)), decimals: 2 }
	},
	event_type: eventType
});

/** A YES call at `price`, then its settlement: a win pays `cashflow` (in USD
 * base units) when YES resolves, a loss takes it when NO does. */
const settledCall = ({
	seriesId,
	atMs,
	price = 0.5,
	cashflow
}: {
	seriesId: string;
	atMs: number;
	price?: number;
	cashflow: number;
}): ClearingDid.Event[] => [
	event({ eventType: { Executed: null }, qty: 10, atMs, price, seriesId }),
	event({
		eventType: { Settled: null },
		qty: cashflow,
		atMs: atMs + 1,
		price: cashflow > 0 ? 1 : 0,
		seriesId
	})
];

/** Calls settled one after another, oldest first, each in its own series. */
const settledRun = ({
	cashflows,
	startMs = 1_000,
	prefix = `srs-${randomBytes(4).toString('hex')}`
}: {
	cashflows: number[];
	startMs?: number;
	prefix?: string;
}): ClearingDid.Event[] =>
	cashflows.flatMap((cashflow, index) =>
		settledCall({ seriesId: `${prefix}-${index}`, atMs: startMs + index * 10, cashflow })
	);

const derive = (
	events: ClearingDid.Event[],
	macroOfSeries: ReadonlyMap<string, MacroId> = new Map()
): ReturnType<typeof deriveSettledHistoryStats> =>
	deriveSettledHistoryStats({ events, macroOfSeries, usdDecimals: USD_DECIMALS });

describe('settled history figures', () => {
	test('an empty history reads as no record', () => {
		const { figures, recentSettlements } = derive([]);

		expect(figures).toEqual({
			totalTrades: 0,
			winRate: 0,
			accuracy: 0,
			pnl: 0,
			streak: 0,
			contrarianWins: 0,
			bestUpsetConsensus: undefined,
			onFireStreak: 0,
			comebacks: 0,
			winningCategories: 0
		});
		expect(recentSettlements).toEqual([]);
	});

	test('calls, accuracy and P&L follow the settlements', () => {
		const { figures } = derive(settledRun({ cashflows: [250, -100, 50, -100] }));

		expect(figures.totalTrades).toBe(4);
		expect(figures.winRate).toBe(50);
		expect(figures.accuracy).toBe(50);
		expect(figures.pnl).toBe(1);
	});

	test('the current streak counts the latest wins, the longest run the best ever', () => {
		const { figures } = derive(settledRun({ cashflows: [10, 10, 10, -10, 10, 10] }));

		expect(figures.streak).toBe(2);
		expect(figures.onFireStreak).toBe(3);
	});

	test(`a comeback is a win after ${COMEBACK_COLD_STREAK_LOSSES} losses; a break-even ends the run`, () => {
		const losses = Array.from({ length: COMEBACK_COLD_STREAK_LOSSES }, () => -10);

		expect(derive(settledRun({ cashflows: [...losses, 10] })).figures.comebacks).toBe(1);
		expect(derive(settledRun({ cashflows: [...losses.slice(1), 10] })).figures.comebacks).toBe(0);
		expect(derive(settledRun({ cashflows: [...losses, 0, 10] })).figures.comebacks).toBe(0);
	});

	test('a long-shot win is contrarian and the rarest one is the best upset', () => {
		const prefix = `srs-${randomBytes(4).toString('hex')}`;
		const events = [
			...settledCall({ seriesId: `${prefix}-a`, atMs: 1_000, price: 0.2, cashflow: 80 }),
			...settledCall({ seriesId: `${prefix}-b`, atMs: 2_000, price: 0.1, cashflow: 90 }),
			...settledCall({ seriesId: `${prefix}-c`, atMs: 3_000, price: 0.8, cashflow: 20 })
		];
		const { figures, recentSettlements } = derive(events);

		expect(figures.contrarianWins).toBe(2);
		expect(figures.bestUpsetConsensus).toBe(0.1);
		expect(recentSettlements.map(({ contrarian }) => contrarian)).toEqual([false, true, true]);
	});

	test('settlements land in the category of their market, and winning categories count', () => {
		const prefix = `srs-${randomBytes(4).toString('hex')}`;
		const events = settledRun({ cashflows: [10, 10, -10, 10], prefix });
		const macroOfSeries = new Map<string, MacroId>([
			[`${prefix}-0`, 'sport'],
			[`${prefix}-1`, 'sport'],
			[`${prefix}-2`, 'sport'],
			[`${prefix}-3`, 'economics']
		]);
		const { figures, categoryStats } = derive(events, macroOfSeries);

		expect(categoryStats.sport).toEqual({ calls: 3, wins: 2 });
		expect(categoryStats.economics).toEqual({ calls: 1, wins: 1 });
		expect(figures.winningCategories).toBe(1);
	});

	test('the recent list is newest first, capped, with the payout of each win', () => {
		const events = settledRun({
			cashflows: Array.from({ length: USER_STATS_RECENT_LIMIT + 2 }, (_, index) =>
				index % 2 === 0 ? 150 : -50
			)
		});
		const { recentSettlements } = derive(events);

		expect(recentSettlements).toHaveLength(USER_STATS_RECENT_LIMIT);
		expect(recentSettlements[0]?.settledAtMs).toBeGreaterThan(
			recentSettlements[1]?.settledAtMs ?? Infinity
		);
		expect(recentSettlements.map(({ win, vxp }) => (win ? vxp : -1)).slice(0, 2)).toEqual([
			-1, 1.5
		]);
	});
});

describe.if(dbAvailable)('settled figures on read', () => {
	const history = new Map<string, ClearingDid.Event[]>();
	let failing = false;
	let restoreEngine: (() => void) | undefined;

	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		clearCache();
		failing = false;
		restoreEngine = setEngineActorProvider({
			clearing: (identity) =>
				Promise.resolve({
					get_trade_history: () =>
						failing
							? Promise.reject(new Error('clearing unavailable'))
							: Promise.resolve(history.get(identity.getPrincipal().toText()) ?? []),
					get_usd_decimals: () => Promise.resolve(USD_DECIMALS)
				} as unknown as ClearingService),
			registry: () => Promise.resolve({} as unknown as RegistryService)
		});
	});

	afterEach(() => {
		restoreEngine?.();
		restoreEngine = undefined;
	});

	const settleFor = (userId: string, events: ClearingDid.Event[]): void => {
		history.set(userIcPrincipalText(userId), events);
	};

	const read = async ({
		path,
		userId,
		method = 'GET',
		body
	}: {
		path: string;
		userId: string;
		method?: 'GET' | 'PUT';
		body?: Record<string, unknown>;
	}): Promise<Record<string, unknown>> => {
		const response = await app.handle(
			new Request(`http://localhost${path}`, {
				method,
				headers: {
					cookie: `vici_session=${await createSession(userId)}`,
					'content-type': 'application/json'
				},
				...(isNullish(body) ? {} : { body: JSON.stringify(body) })
			})
		);

		expect(response.status).toBe(200);

		return (await response.json()) as Record<string, unknown>;
	};

	test('the own and the public profile carry the settled record', async () => {
		const { userId } = await createTestProfile();
		const viewer = (await createTestProfile()).userId;

		settleFor(userId, settledRun({ cashflows: [200, 200, -100] }));
		clearCache();

		const own = (await read({ path: '/api/v1/profiles/me', userId })).profile;
		const seen = (await read({ path: `/api/v1/profiles/${userId}`, userId: viewer })).profile;

		for (const profile of [own, seen]) {
			expect(profile).toMatchObject({ totalTrades: 3, streak: 0, onFireStreak: 2, pnl: 3 });
			expect((profile as { accuracy: number }).accuracy).toBeCloseTo(66.67, 1);
		}
	});

	test('a profile write cannot set the figures, and answers with the settled ones', async () => {
		const { userId, profile } = await createTestProfile();

		settleFor(userId, settledRun({ cashflows: [100] }));
		clearCache();

		const saved = (
			await read({
				path: '/api/v1/profiles/me',
				userId,
				method: 'PUT',
				body: {
					nickname: profile.nickname,
					totalTrades: 999,
					winRate: 100,
					accuracy: 100,
					pnl: 1e9,
					contrarianWins: 50,
					comebacks: 9,
					leaguesJoined: 40
				}
			})
		).profile;

		expect(saved).toMatchObject({
			totalTrades: 1,
			winRate: 100,
			accuracy: 100,
			pnl: 1,
			contrarianWins: 0,
			comebacks: 0,
			leaguesJoined: 0
		});

		const [stored] = await query<{ total_trades: number; leagues_joined: number }>(
			`select total_trades, leagues_joined from profiles where user_id = $1`,
			[userId]
		);

		expect(stored).toEqual({ total_trades: 0, leagues_joined: 0 });
	});

	test('the Dash stats are the settled categories and settlements, read fresh', async () => {
		const { userId } = await createTestProfile();
		const prefix = `srs-${randomBytes(4).toString('hex')}`;

		await query(
			`insert into market_metadata (series_id, tags) values ($1, $2), ($3, $4)
			 on conflict (series_id) do update set tags = excluded.tags`,
			[`${prefix}-0`, JSON.stringify(['soccer']), `${prefix}-1`, JSON.stringify(['soccer'])]
		);
		settleFor(userId, settledRun({ cashflows: [100], prefix }));
		clearCache();

		const first = (await read({ path: '/api/v1/profiles/me/stats', userId })).stats as {
			categoryStats: Record<string, { calls: number; wins: number }>;
			recentSettlements: { marketId: string; tag: string; win: boolean }[];
		};

		expect(first.categoryStats.sport).toEqual({ calls: 1, wins: 1 });
		expect(first.recentSettlements).toMatchObject([
			{ marketId: `${prefix}-0`, tag: 'sport', win: true }
		]);

		settleFor(userId, settledRun({ cashflows: [100, -100], prefix }));
		clearCache();

		const next = (await read({ path: '/api/v1/profiles/me/stats', userId })).stats as {
			categoryStats: Record<string, { calls: number; wins: number }>;
		};

		expect(next.categoryStats.sport).toEqual({ calls: 2, wins: 1 });
	});

	test('the league trophy counters keep the highest count ever reached', async () => {
		const { userId } = await createTestProfile();
		const leagueId = `league-${randomBytes(6).toString('hex')}`;

		await createLeague({ id: leagueId, name: 'Settled figures', ownerUserId: userId });

		expect((await read({ path: '/api/v1/profiles/me', userId })).profile).toMatchObject({
			leaguesJoined: 1,
			leaguesFounded: 1
		});

		await query(`delete from league_members where league_id = $1`, [leagueId]);

		const again = (await read({ path: '/api/v1/profiles/me', userId })).profile;

		expect(again).toMatchObject({ leaguesJoined: 1, leaguesFounded: 1 });
	});

	const award = async ({
		userId,
		awardType,
		awardKey,
		wholeVxp,
		status
	}: {
		userId: string;
		awardType: string;
		awardKey: string;
		wholeVxp: number;
		status: 'paid' | 'pending';
	}): Promise<void> => {
		await query(
			`insert into vxp_awards (user_id, award_type, award_key, amount_base_units, status, earned_at_ms)
			 values ($1, $2, $3, $4, $5, $6)`,
			[userId, awardType, awardKey, parseVxp(wholeVxp).toString(), status, Date.now()]
		);
	};

	test('points are the VXP paid plus the winnings, the level follows, and an outage takes none back', async () => {
		const { userId } = await createTestProfile();

		await award({
			userId,
			awardType: 'calibration',
			awardKey: 'c-1',
			wholeVxp: 1_000,
			status: 'paid'
		});
		await award({
			userId,
			awardType: 'calibration',
			awardKey: 'c-2',
			wholeVxp: 700,
			status: 'pending'
		});
		settleFor(userId, settledRun({ cashflows: [2_500, -1_000] }));
		clearCache();

		const { profile } = await read({ path: '/api/v1/profiles/me', userId });

		expect(profile).toMatchObject({ points: 1_025, level: 3 });

		clearCache();
		failing = true;

		expect((await read({ path: '/api/v1/profiles/me', userId })).profile).toMatchObject({
			points: 1_025,
			level: 3
		});
	});

	test('the achievements the server proves are unlocked, and stay unlocked', async () => {
		const { userId } = await createTestProfile();

		settleFor(userId, settledRun({ cashflows: [100] }));
		await query(`update profiles set top_decile_streak = $2 where user_id = $1`, [
			userId,
			TOP_DECILE_STREAK_TARGET
		]);
		await award({
			userId,
			awardType: 'achievement',
			awardKey: 'oracle',
			wholeVxp: 1,
			status: 'paid'
		});
		clearCache();

		const first = (await read({ path: '/api/v1/profiles/me', userId })).profile as {
			unlockedAchievements: string[];
		};

		expect([...first.unlockedAchievements].sort()).toEqual(['first-call', 'oracle', 'top-decile']);

		settleFor(userId, []);
		await query(`update profiles set top_decile_streak = 0 where user_id = $1`, [userId]);
		clearCache();

		const later = (await read({ path: '/api/v1/profiles/me', userId })).profile as {
			unlockedAchievements: string[];
		};

		expect(later.unlockedAchievements).toEqual(first.unlockedAchievements);
	});

	test('an unreachable engine leaves the profile readable with no record, never a stored copy', async () => {
		const { userId } = await createTestProfile();

		// Figures stored before they were derived must not show through.
		await query(`update profiles set total_trades = 42, accuracy = 80 where user_id = $1`, [
			userId
		]);
		settleFor(userId, settledRun({ cashflows: [100] }));
		clearCache();
		failing = true;

		const { profile } = await read({ path: '/api/v1/profiles/me', userId });

		expect(profile).toMatchObject({ totalTrades: 0, accuracy: 0 });
	});
});
