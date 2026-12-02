// Worlds podium claim: the month is ranked from the members' settled
// history, never the monthly stats a client writes; a member at month-end
// collects its finish whatever their join date, but a join, or a switch,
// after the month closed earns nothing, and an eligible member is paid once
// per finish: a university and a country podium in one month are two.

import { afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import { resetRateLimits } from '../src/lib/rate-limit';
import { DAY_IN_MS } from '../src/lib/time';
import { grantAward } from '../src/vxp/awards';
import { parseVxp, VXP_WORLDS_PODIUM } from '../src/vxp/constants';
import { AFFILIATION_LOCK_MS, setAffiliation } from '../src/worlds/affiliations';
import { claimWorldsPodiumPrize } from '../src/worlds/podium';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { stubSettledHistory, type SettledHistoryStub } from './helpers/settlements';
import { dbAvailable } from './helpers/setup';
import { readAwardRow, stubVxpLedger, type LedgerStub } from './helpers/vxp';

const uniqueSlug = (): string => `wp-${randomBytes(6).toString('hex')}`;

// Below the ranges other suites draw from (monthly-stats 2100 to 2899,
// tournaments 2900 to 2999, affiliation-stats 3000 and up).
const FIRST_TEST_YEAR = 2000;
const FIRST_TEST_MONTH_ANCHOR = `${FIRST_TEST_YEAR}-01`;
const PAST_LAST_TEST_MONTH_ANCHOR = `${FIRST_TEST_YEAR + 100}-01`;

let closedMonthsDrawn = 0;

/** A closed month of its own, with claimMs pinned mid next month. Drawn
 * sequentially: the freeze is all-or-nothing per (kind, month), so two tests
 * sharing a month would rank each other's affiliations. */
const uniqueClosedMonth = (): { monthAnchor: string; monthStartMs: number; claimMs: number } => {
	const year = FIRST_TEST_YEAR + Math.floor(closedMonthsDrawn / 12);
	const month = (closedMonthsDrawn % 12) + 1;

	closedMonthsDrawn += 1;

	return {
		monthAnchor: `${year}-${String(month).padStart(2, '0')}`,
		monthStartMs: Date.UTC(year, month - 1, 1),
		claimMs: Date.UTC(year, month, 15)
	};
};

/** Frozen months and member month rows of earlier runs on the same database
 * would otherwise already own the anchors this run draws. */
const clearTestMonths = async (): Promise<void> => {
	await query(`delete from affiliation_stats where month_anchor >= $1 and month_anchor < $2`, [
		FIRST_TEST_MONTH_ANCHOR,
		PAST_LAST_TEST_MONTH_ANCHOR
	]);
	await query(
		`delete from affiliation_month_freezes where month_anchor >= $1 and month_anchor < $2`,
		[FIRST_TEST_MONTH_ANCHOR, PAST_LAST_TEST_MONTH_ANCHOR]
	);
	await query(`delete from user_monthly_stats where month_anchor >= $1 and month_anchor < $2`, [
		FIRST_TEST_MONTH_ANCHOR,
		PAST_LAST_TEST_MONTH_ANCHOR
	]);
};

/** A member of slug since joinedAtMs whose settled history in the month
 * carries the school to the top of it. */
const seedTopMember = async ({
	slug,
	monthStartMs,
	joinedAtMs
}: {
	slug: string;
	monthStartMs: number;
	joinedAtMs: number;
}): Promise<string> => {
	const userId = await createTestUser();

	settled?.settle({ userId, atMs: monthStartMs + 2 * DAY_IN_MS, calls: 100, wins: 90 });
	await setAffiliation({
		userId,
		kind: 'university',
		affiliationIdentifier: slug,
		nowMs: joinedAtMs
	});

	return userId;
};

let stub: LedgerStub | undefined;
let settled: SettledHistoryStub | undefined;

beforeEach(() => {
	settled = stubSettledHistory();
});

afterEach(() => {
	stub?.restore();
	stub = undefined;
	settled?.restore();
	settled = undefined;
});

describe.if(dbAvailable)('worlds podium tenure', () => {
	beforeAll(async () => {
		await ensureMigrated();
		await clearTestMonths();
	});

	test('a member since before the month claims gold once', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const slug = uniqueSlug();
		const member = await seedTopMember({
			slug,
			monthStartMs,
			joinedAtMs: monthStartMs - DAY_IN_MS
		});

		const first = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(first).toEqual({
			monthAnchor,
			awardsCreated: 1,
			awardsAlreadyClaimed: 0,
			notEligible: false
		});
		expect(stub.transfers).toHaveLength(1);
		expect(stub.transfers[0]?.amount).toBe(parseVxp(VXP_WORLDS_PODIUM.gold));

		const again = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(again.awardsCreated).toBe(0);
		expect(again.awardsAlreadyClaimed).toBe(1);
		expect(stub.transfers).toHaveLength(1);
	});

	test('a member who joined mid-month still claims gold', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const slug = uniqueSlug();
		const member = await seedTopMember({
			slug,
			monthStartMs,
			joinedAtMs: monthStartMs + 14 * DAY_IN_MS
		});

		const result = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(result.awardsCreated).toBe(1);
		expect(result.notEligible).toBe(false);
		expect(stub.transfers).toHaveLength(1);
	});

	test('joining the gold affiliation after the month closed earns nothing', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const slug = uniqueSlug();

		await seedTopMember({ slug, monthStartMs, joinedAtMs: monthStartMs - DAY_IN_MS });

		const latecomer = await createTestUser();

		await setAffiliation({
			userId: latecomer,
			kind: 'university',
			affiliationIdentifier: slug,
			nowMs: claimMs
		});

		const result = await claimWorldsPodiumPrize({ userId: latecomer, monthAnchor, nowMs: claimMs });

		expect(result).toEqual({
			monthAnchor,
			awardsCreated: 0,
			awardsAlreadyClaimed: 0,
			notEligible: true
		});
		expect(stub.transfers).toHaveLength(0);
		expect(
			await readAwardRow({
				userId: latecomer,
				awardType: 'worlds_podium',
				awardKey: `${monthAnchor}_university_gold`
			})
		).toBeUndefined();
	});

	test('switching to the gold affiliation after close carries no tenure', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const gold = uniqueSlug();

		await seedTopMember({ slug: gold, monthStartMs, joinedAtMs: monthStartMs - DAY_IN_MS });

		// A long-standing member elsewhere, whose switch lock has run out by
		// the time the month closes.
		const switcher = await createTestUser();

		await setAffiliation({
			userId: switcher,
			kind: 'university',
			affiliationIdentifier: uniqueSlug(),
			nowMs: monthStartMs - AFFILIATION_LOCK_MS - DAY_IN_MS
		});
		await setAffiliation({
			userId: switcher,
			kind: 'university',
			affiliationIdentifier: gold,
			nowMs: claimMs
		});

		const result = await claimWorldsPodiumPrize({ userId: switcher, monthAnchor, nowMs: claimMs });

		expect(result.notEligible).toBe(true);
		expect(result.awardsCreated).toBe(0);
		expect(stub.transfers).toHaveLength(0);
	});

	test('monthly stats with no settled history behind them earn nothing', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const slug = uniqueSlug();
		const forger = await createTestUser();

		await query(
			`insert into user_monthly_stats (user_id, month_anchor, month_calls, month_wins, updated_at_ms)
			 values ($1, $2, 1000, 1000, $3)`,
			[forger, monthAnchor, Date.now()]
		);
		await setAffiliation({
			userId: forger,
			kind: 'university',
			affiliationIdentifier: slug,
			nowMs: monthStartMs - DAY_IN_MS
		});

		const result = await claimWorldsPodiumPrize({ userId: forger, monthAnchor, nowMs: claimMs });

		expect(result).toEqual({
			monthAnchor,
			awardsCreated: 0,
			awardsAlreadyClaimed: 0,
			notEligible: true
		});
		expect(stub.transfers).toHaveLength(0);
		expect(
			await query(`select 1 from affiliation_stats where month_anchor = $1`, [monthAnchor])
		).toHaveLength(0);
	});

	test('settled history ranks the podium, whatever the monthly stats say', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const honest = await seedTopMember({
			slug: uniqueSlug(),
			monthStartMs,
			joinedAtMs: monthStartMs - DAY_IN_MS
		});
		const inflated = await createTestUser();

		settled?.settle({
			userId: inflated,
			atMs: monthStartMs + 3 * DAY_IN_MS,
			calls: 100,
			wins: 60
		});
		await query(
			`insert into user_monthly_stats (user_id, month_anchor, month_calls, month_wins, updated_at_ms)
			 values ($1, $2, 1000, 1000, $3)`,
			[inflated, monthAnchor, Date.now()]
		);
		await setAffiliation({
			userId: inflated,
			kind: 'university',
			affiliationIdentifier: uniqueSlug(),
			nowMs: monthStartMs - DAY_IN_MS
		});

		await claimWorldsPodiumPrize({ userId: inflated, monthAnchor, nowMs: claimMs });
		await claimWorldsPodiumPrize({ userId: honest, monthAnchor, nowMs: claimMs });

		expect(
			await readAwardRow({
				userId: honest,
				awardType: 'worlds_podium',
				awardKey: `${monthAnchor}_university_gold`
			})
		).toBeDefined();
		expect(
			await readAwardRow({
				userId: inflated,
				awardType: 'worlds_podium',
				awardKey: `${monthAnchor}_university_silver`
			})
		).toBeDefined();
	});

	test('a settlement outside the closed month does not count', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const member = await createTestUser();

		settled?.settle({ userId: member, atMs: monthStartMs - 1, calls: 100, wins: 100 });
		settled?.settle({ userId: member, atMs: claimMs, calls: 100, wins: 100 });
		await setAffiliation({
			userId: member,
			kind: 'university',
			affiliationIdentifier: uniqueSlug(),
			nowMs: monthStartMs - DAY_IN_MS
		});

		const result = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(result.notEligible).toBe(true);
		expect(stub.transfers).toHaveLength(0);
	});

	test('a member who joined after close does not lift the ranking', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const slug = uniqueSlug();
		const member = await createTestUser();
		const booster = await createTestUser();

		// Below the rank floor on its own; the booster's month would lift it.
		settled?.settle({ userId: member, atMs: monthStartMs + DAY_IN_MS, calls: 10, wins: 9 });
		settled?.settle({ userId: booster, atMs: monthStartMs + DAY_IN_MS, calls: 100, wins: 90 });
		await setAffiliation({
			userId: member,
			kind: 'university',
			affiliationIdentifier: slug,
			nowMs: monthStartMs - DAY_IN_MS
		});
		await setAffiliation({
			userId: booster,
			kind: 'university',
			affiliationIdentifier: slug,
			nowMs: claimMs
		});

		const result = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(result.notEligible).toBe(true);
		expect(stub.transfers).toHaveLength(0);
	});

	test('a university and a country finish in the same month each pay their place', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const member = await seedTopMember({
			slug: uniqueSlug(),
			monthStartMs,
			joinedAtMs: monthStartMs - DAY_IN_MS
		});

		await setAffiliation({
			userId: member,
			kind: 'country',
			affiliationIdentifier: uniqueSlug(),
			nowMs: monthStartMs - DAY_IN_MS
		});

		const first = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(first).toEqual({
			monthAnchor,
			awardsCreated: 2,
			awardsAlreadyClaimed: 0,
			notEligible: false
		});
		expect(stub.transfers.map(({ amount }) => amount)).toEqual([
			parseVxp(VXP_WORLDS_PODIUM.gold),
			parseVxp(VXP_WORLDS_PODIUM.gold)
		]);

		const again = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(again.awardsCreated).toBe(0);
		expect(again.awardsAlreadyClaimed).toBe(2);
		expect(stub.transfers).toHaveLength(2);
	});

	test('a month paid under the key without the kind pays that place no more', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const member = await seedTopMember({
			slug: uniqueSlug(),
			monthStartMs,
			joinedAtMs: monthStartMs - DAY_IN_MS
		});

		await setAffiliation({
			userId: member,
			kind: 'country',
			affiliationIdentifier: uniqueSlug(),
			nowMs: monthStartMs - DAY_IN_MS
		});
		await grantAward({
			userId: member,
			awardType: 'worlds_podium',
			awardKey: `${monthAnchor}_gold`,
			amountBaseUnits: parseVxp(VXP_WORLDS_PODIUM.gold),
			memo: `vxp:worlds_podium:${monthAnchor}_gold`
		});

		const result = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(result).toEqual({
			monthAnchor,
			awardsCreated: 0,
			awardsAlreadyClaimed: 2,
			notEligible: false
		});
		expect(stub.transfers).toHaveLength(1);
	});
});

describe.if(dbAvailable)('a month closed with no podium', () => {
	beforeAll(async () => {
		await ensureMigrated();
		await clearTestMonths();
	});

	test('settled history that turns up after the first claim is neither read nor paid', async () => {
		stub = stubVxpLedger();
		const { monthAnchor, monthStartMs, claimMs } = uniqueClosedMonth();
		const member = await createTestUser();

		// Below the rank floor, so the first claim freezes a month with no podium.
		settled?.settle({ userId: member, atMs: monthStartMs + DAY_IN_MS, calls: 10, wins: 9 });
		await setAffiliation({
			userId: member,
			kind: 'university',
			affiliationIdentifier: uniqueSlug(),
			nowMs: monthStartMs - DAY_IN_MS
		});

		const first = await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs });

		expect(first.notEligible).toBe(true);

		const readsAtFreeze = settled?.reads() ?? 0;

		expect(readsAtFreeze).toBeGreaterThan(0);

		// Enough to top the month had it still been open to ranking.
		settled?.settle({ userId: member, atMs: monthStartMs + 2 * DAY_IN_MS, calls: 100, wins: 90 });

		for (let attempt = 0; attempt < 2; attempt++) {
			expect(await claimWorldsPodiumPrize({ userId: member, monthAnchor, nowMs: claimMs })).toEqual(
				{ monthAnchor, awardsCreated: 0, awardsAlreadyClaimed: 0, notEligible: true }
			);
		}

		expect(settled?.reads()).toBe(readsAtFreeze);
		expect(stub.transfers).toHaveLength(0);
		expect(
			await query(`select 1 from affiliation_stats where month_anchor = $1`, [monthAnchor])
		).toHaveLength(0);
	});
});

describe.if(dbAvailable)('the claim route', () => {
	beforeAll(async () => {
		await ensureMigrated();
		await clearTestMonths();
	});

	beforeEach(() => {
		resetRateLimits();
	});

	const claimAs = ({ token, monthAnchor }: { token: string; monthAnchor: string }) =>
		app.handle(
			new Request('http://localhost/api/v1/worlds/podium/claim', {
				method: 'POST',
				headers: { 'content-type': 'application/json', cookie: `vici_session=${token}` },
				body: JSON.stringify({ monthAnchor })
			})
		);

	test('limits claims per account, leaving other accounts untouched', async () => {
		stub = stubVxpLedger();
		const { monthAnchor } = uniqueClosedMonth();
		const token = await createSession(await createTestUser());
		const otherToken = await createSession(await createTestUser());

		for (let i = 0; i < 30; i++) {
			expect((await claimAs({ token, monthAnchor })).status).toBe(200);
		}

		const limited = await claimAs({ token, monthAnchor });

		expect(limited.status).toBe(429);
		expect(await limited.json()).toEqual({ error: 'rate_limited' });
		expect(limited.headers.get('retry-after')).not.toBeNull();
		expect((await claimAs({ token: otherToken, monthAnchor })).status).toBe(200);
	});

	test('refuses a month that is not YYYY-MM before any work', async () => {
		const token = await createSession(await createTestUser());
		const readsBefore = settled?.reads();

		for (const monthAnchor of ['2000-13', '2000-1', `2000-01${'x'.repeat(64)}`]) {
			expect((await claimAs({ token, monthAnchor })).status).toBe(400);
		}

		expect(settled?.reads()).toBe(readsBefore);
	});
});
