// A league's invite code is the one way in, so only its members read it:
// the lists that can name a league the caller is not in (the battle picker,
// the friend recommendations) carry no code, while the caller's own leagues
// and the owner's writes keep it.

import { beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import { createLeague } from '../src/leagues/leagues';
import { joinLeagueByInvite } from '../src/leagues/members';
import { resetRateLimits } from '../src/lib/rate-limit';
import { friendRelationKey } from '../src/social/relations';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const uniqueLeagueId = (): string => `lg-${randomBytes(6).toString('hex')}`;

const seedLeague = async ({
	ownerId,
	privacy
}: {
	ownerId: string;
	privacy: 'open' | 'private';
}): Promise<{ id: string; inviteCode: string }> =>
	await createLeague({ id: uniqueLeagueId(), name: 'Code Reads', ownerUserId: ownerId, privacy });

const befriend = async (userA: string, userB: string): Promise<void> => {
	await query(
		`insert into relations (key, category, state, participant_one, participant_two)
		 values ($1, 'FRIEND', 'ACTIVE', $2, $3)`,
		[friendRelationKey(userA, userB), userA, userB]
	);
};

const getAs = async ({ token, path }: { token: string; path: string }): Promise<unknown> => {
	const response = await app.handle(
		new Request(`http://localhost/api/v1/leagues${path}`, {
			headers: { cookie: `vici_session=${token}` }
		})
	);

	expect(response.status).toBe(200);

	return await response.json();
};

interface WireLeague {
	id: string;
	inviteCode?: string;
}

const challengeableOf = async (token: string): Promise<WireLeague[]> =>
	((await getAs({ token, path: '/challengeable' })) as { items: WireLeague[] }).items;

const recommendedOf = async (token: string): Promise<WireLeague[]> =>
	(
		(await getAs({ token, path: '/friend-recommended' })) as { items: { league: WireLeague }[] }
	).items.map(({ league }) => league);

const mineOf = async (token: string): Promise<WireLeague[]> =>
	((await getAs({ token, path: '/mine' })) as { items: { league: WireLeague }[] }).items.map(
		({ league }) => league
	);

const hasCodeKey = (league: WireLeague): boolean => Object.hasOwn(league, 'inviteCode');

describe.if(dbAvailable)('league invite code reads', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		resetRateLimits();
	});

	test('the battle picker names an open league the caller is not in without its code', async () => {
		const ownerId = await createTestUser();
		const league = await seedLeague({ ownerId, privacy: 'open' });
		const outsider = await createSession(await createTestUser());

		const items = await challengeableOf(outsider);

		expect(items.some(({ id }) => id === league.id)).toBe(true);
		expect(items.filter(hasCodeKey)).toEqual([]);
	});

	test('the friend recommendations name a friend league without its code', async () => {
		const ownerId = await createTestUser();
		const friendId = await createTestUser();
		const callerId = await createTestUser();
		const league = await seedLeague({ ownerId, privacy: 'open' });

		await joinLeagueByInvite({ inviteCode: league.inviteCode, userId: friendId });
		await befriend(callerId, friendId);

		const items = await recommendedOf(await createSession(callerId));

		expect(items.map(({ id }) => id)).toEqual([league.id]);
		expect(items.filter(hasCodeKey)).toEqual([]);
	});

	test("a member reads the code in their own leagues, never in the picker's public rows", async () => {
		const ownerId = await createTestUser();
		const memberId = await createTestUser();
		const open = await seedLeague({ ownerId, privacy: 'open' });
		const closed = await seedLeague({ ownerId, privacy: 'private' });

		await joinLeagueByInvite({ inviteCode: open.inviteCode, userId: memberId });
		await joinLeagueByInvite({ inviteCode: closed.inviteCode, userId: memberId });

		const token = await createSession(memberId);
		const challengeable = await challengeableOf(token);

		expect(challengeable.map(({ id }) => id)).toEqual(expect.arrayContaining([open.id, closed.id]));
		expect(challengeable.filter(hasCodeKey)).toEqual([]);

		const mine = new Map((await mineOf(token)).map((league) => [league.id, league.inviteCode]));

		expect(mine.get(open.id)).toBe(open.inviteCode);
		expect(mine.get(closed.id)).toBe(closed.inviteCode);
	});

	test('the owner gets the code back from create and edit', async () => {
		const ownerId = await createTestUser();
		const token = await createSession(ownerId);
		const id = uniqueLeagueId();

		const created = await app.handle(
			new Request('http://localhost/api/v1/leagues', {
				method: 'POST',
				headers: { 'content-type': 'application/json', cookie: `vici_session=${token}` },
				body: JSON.stringify({ id, name: 'Owner Reads' })
			})
		);
		const { league } = (await created.json()) as { league: WireLeague };

		expect(created.status).toBe(201);
		expect(league.inviteCode).toBeString();

		const edited = await app.handle(
			new Request(`http://localhost/api/v1/leagues/${id}`, {
				method: 'PATCH',
				headers: { 'content-type': 'application/json', cookie: `vici_session=${token}` },
				body: JSON.stringify({ name: 'Owner Reads 2' })
			})
		);

		expect(((await edited.json()) as { league: WireLeague }).league.inviteCode).toBe(
			league.inviteCode
		);
	});
});
