// League membership key discipline: who can write / change / remove a
// membership row, the reserved owner role, the atomic ownership transfer, and
// the per-account budget on invite-code guesses.

import { beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import {
	createLeague,
	deleteLeague,
	getLeague,
	LEAGUE_ACCENT_COLORS,
	LEAGUE_INVITE_CODE_LENGTH,
	LEAGUE_INVITE_CODE_REGEX,
	LEAGUE_LEGACY_INVITE_CODE_LENGTH,
	listLeagueMembers,
	listMyLeagues,
	lookupLeagueByInvite,
	transferLeagueOwnership,
	updateLeague
} from '../src/leagues/leagues';
import {
	getLeagueMember,
	joinLeagueByInvite,
	removeLeagueMember,
	upsertLeagueMember
} from '../src/leagues/members';
import { resetRateLimits } from '../src/lib/rate-limit';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { openTransaction, waitForLockWait } from './helpers/locks';
import { dbAvailable } from './helpers/setup';

const uniqueLeagueId = (): string => `lg-${randomBytes(6).toString('hex')}`;

/** A fresh `[0-9A-F]` code of `length`, a shape the invite-code check accepts. */
const uniqueCode = (length: number): string =>
	randomBytes(length).toString('hex').slice(0, length).toUpperCase();

/** Gives `leagueId` the invite `code`, as a league founded with it holds it. */
const setInviteCode = async ({ leagueId, code }: { leagueId: string; code: string }) =>
	await query(`update leagues set invite_code = $2 where id = $1`, [leagueId, code]);

const seedLeague = async (
	overrides: { privacy?: 'open' | 'private' } = {}
): Promise<{ ownerId: string; leagueId: string; inviteCode: string }> => {
	const ownerId = await createTestUser();
	const league = await createLeague({
		id: uniqueLeagueId(),
		name: 'Test League',
		ownerUserId: ownerId,
		privacy: overrides.privacy
	});

	return { ownerId, leagueId: league.id, inviteCode: league.inviteCode };
};

describe.if(dbAvailable)('league creation', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('creates the league with an owner membership row and a valid invite code', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();

		expect(inviteCode).toHaveLength(LEAGUE_INVITE_CODE_LENGTH);
		expect(LEAGUE_INVITE_CODE_REGEX.test(inviteCode)).toBe(true);

		const member = await getLeagueMember({ leagueId, memberUserId: ownerId });

		expect(member?.role).toBe('owner');

		const mine = await listMyLeagues(ownerId);

		expect(mine.some(({ league }) => league.id === leagueId)).toBe(true);
	});

	test('rejects out-of-bounds names and unknown emblems', async () => {
		const ownerId = await createTestUser();

		expect(
			createLeague({ id: uniqueLeagueId(), name: 'ab', ownerUserId: ownerId })
		).rejects.toThrow('name');

		expect(
			createLeague({ id: uniqueLeagueId(), name: 'Valid Name', ownerUserId: ownerId, emblem: 'x' })
		).rejects.toThrow('emblem');
	});

	test('takes an accent from the palette only', async () => {
		const ownerId = await createTestUser();
		const [accentColor] = LEAGUE_ACCENT_COLORS;

		const league = await createLeague({
			id: uniqueLeagueId(),
			name: 'Valid Name',
			ownerUserId: ownerId,
			accentColor
		});

		expect(league.accentColor).toBe(accentColor);

		for (const refused of ['#123456', 'red', `${accentColor};x`]) {
			await expect(
				createLeague({
					id: uniqueLeagueId(),
					name: 'Valid Name',
					ownerUserId: ownerId,
					accentColor: refused
				})
			).rejects.toThrow('accentColor');
		}
	});

	test('reads a stored accent that is not a hex colour as no accent', async () => {
		const { leagueId } = await seedLeague();

		await query(`update leagues set accent_color = $2 where id = $1`, [leagueId, 'red;x']);

		expect((await getLeague(leagueId))?.accentColor).toBeUndefined();

		await query(`update leagues set accent_color = $2 where id = $1`, [leagueId, '#7E9B6A']);

		expect((await getLeague(leagueId))?.accentColor).toBe('#7E9B6A');
	});

	test('resolves the league by invite code', async () => {
		const { leagueId, inviteCode } = await seedLeague();

		expect((await lookupLeagueByInvite(inviteCode))?.id).toBe(leagueId);
		expect(await lookupLeagueByInvite('ZZZZZ0')).toBeUndefined();
	});

	test('keeps the shorter code of an older league joinable', async () => {
		const { leagueId } = await seedLeague();
		const code = uniqueCode(LEAGUE_LEGACY_INVITE_CODE_LENGTH);

		await setInviteCode({ leagueId, code });

		expect((await lookupLeagueByInvite(code))?.id).toBe(leagueId);
		expect(
			(await joinLeagueByInvite({ inviteCode: code, userId: await createTestUser() })).leagueId
		).toBe(leagueId);
	});
});

describe.if(dbAvailable)('membership key discipline', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('self-join by invite code; re-join is idempotent and keeps joinedAtMs', async () => {
		const { leagueId, inviteCode } = await seedLeague();
		const userId = await createTestUser();

		const joined = await joinLeagueByInvite({ inviteCode, userId, nowMs: 1000 });

		expect(joined.role).toBe('member');
		expect(joined.joinedAtMs).toBe(1000);

		const rejoined = await joinLeagueByInvite({ inviteCode, userId, nowMs: 2000 });

		expect(rejoined.joinedAtMs).toBe(1000);
		expect((await listLeagueMembers(leagueId)).length).toBe(2);
	});

	test('a repeat join returns the row unchanged, for an admin and for the owner', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const admin = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: admin });
		await upsertLeagueMember({ leagueId, callerId: ownerId, memberUserId: admin, role: 'admin' });

		expect((await joinLeagueByInvite({ inviteCode, userId: admin })).role).toBe('admin');
		expect((await joinLeagueByInvite({ inviteCode, userId: ownerId })).role).toBe('owner');
		expect((await getLeagueMember({ leagueId, memberUserId: ownerId }))?.role).toBe('owner');
	});

	test('a join racing another join of the same user returns the row that won', async () => {
		const { leagueId, inviteCode } = await seedLeague();
		const userId = await createTestUser();
		const other = await openTransaction();

		try {
			await other.q(
				`insert into league_members (league_id, member_user_id, joined_at_ms, role)
				 values ($1, $2, 1000, 'member')`,
				[leagueId, userId]
			);

			const racing = Promise.allSettled([joinLeagueByInvite({ inviteCode, userId, nowMs: 2000 })]);

			await waitForLockWait(other);
			await other.commit();

			const [joined] = await racing;

			expect(joined.status === 'fulfilled' && joined.value.joinedAtMs).toBe(1000);
		} finally {
			await other.rollback();
		}

		expect((await listLeagueMembers(leagueId)).length).toBe(2);
	});

	test("a stranger cannot write another user's membership row", async () => {
		const { leagueId } = await seedLeague();
		const stranger = await createTestUser();
		const target = await createTestUser();

		expect(
			upsertLeagueMember({ leagueId, callerId: stranger, memberUserId: target, role: 'member' })
		).rejects.toThrow('member themselves or the league owner');
	});

	test('a non-member cannot write their own row without the invite code', async () => {
		const { leagueId } = await seedLeague({ privacy: 'private' });
		const outsider = await createTestUser();

		for (const role of ['admin', 'member'] as const) {
			expect(
				upsertLeagueMember({ leagueId, callerId: outsider, memberUserId: outsider, role })
			).rejects.toThrow('not a member');
		}

		expect(await getLeagueMember({ leagueId, memberUserId: outsider })).toBeUndefined();
	});

	test('the owner cannot add a member who has not joined', async () => {
		const { ownerId, leagueId } = await seedLeague();
		const userId = await createTestUser();

		for (const role of ['admin', 'member'] as const) {
			expect(
				upsertLeagueMember({ leagueId, callerId: ownerId, memberUserId: userId, role })
			).rejects.toThrow('not a member');
		}

		expect(await getLeagueMember({ leagueId, memberUserId: userId })).toBeUndefined();
	});

	test('the owner role is reserved for the league owner', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const userId = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId });

		expect(
			upsertLeagueMember({ leagueId, callerId: ownerId, memberUserId: userId, role: 'owner' })
		).rejects.toThrow('reserved');
	});

	test('role changes require the owner; a member cannot promote themselves', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const userId = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId });

		expect(
			upsertLeagueMember({ leagueId, callerId: userId, memberUserId: userId, role: 'admin' })
		).rejects.toThrow('require the league owner');

		const promoted = await upsertLeagueMember({
			leagueId,
			callerId: ownerId,
			memberUserId: userId,
			role: 'admin'
		});

		expect(promoted.role).toBe('admin');
	});

	test('owner row cannot be deleted; self-leave and owner-kick work; admins cannot kick', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const admin = await createTestUser();
		const memberA = await createTestUser();
		const memberB = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: admin });
		await joinLeagueByInvite({ inviteCode, userId: memberA });
		await joinLeagueByInvite({ inviteCode, userId: memberB });
		await upsertLeagueMember({ leagueId, callerId: ownerId, memberUserId: admin, role: 'admin' });

		expect(
			removeLeagueMember({ leagueId, callerId: ownerId, memberUserId: ownerId })
		).rejects.toThrow('owner row cannot be deleted');

		expect(
			removeLeagueMember({ leagueId, callerId: admin, memberUserId: memberA })
		).rejects.toThrow('member themselves or the league owner');

		await removeLeagueMember({ leagueId, callerId: memberA, memberUserId: memberA });
		await removeLeagueMember({ leagueId, callerId: ownerId, memberUserId: memberB });

		const roster = await listLeagueMembers(leagueId);

		expect(roster.map((m) => m.memberUserId).sort()).toEqual([admin, ownerId].sort());
	});
});

describe.if(dbAvailable)('owner row', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('the owner cannot demote their own row, so they cannot then leave', async () => {
		const { ownerId, leagueId } = await seedLeague();

		for (const role of ['admin', 'member'] as const) {
			expect(
				upsertLeagueMember({ leagueId, callerId: ownerId, memberUserId: ownerId, role })
			).rejects.toThrow('keeps role="owner"');
		}

		expect((await getLeagueMember({ leagueId, memberUserId: ownerId }))?.role).toBe('owner');
		expect(
			removeLeagueMember({ leagueId, callerId: ownerId, memberUserId: ownerId })
		).rejects.toThrow('owner row cannot be deleted');
	});

	test("removal is keyed on the league's owner, not on the row's role", async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const member = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: member });
		// Rows an older write left behind: a demoted owner and a stray owner role.
		await query(
			`update league_members set role = 'member' where league_id = $1 and member_user_id = $2`,
			[leagueId, ownerId]
		);
		await query(
			`update league_members set role = 'owner' where league_id = $1 and member_user_id = $2`,
			[leagueId, member]
		);

		expect(
			removeLeagueMember({ leagueId, callerId: ownerId, memberUserId: ownerId })
		).rejects.toThrow('owner row cannot be deleted');

		await removeLeagueMember({ leagueId, callerId: ownerId, memberUserId: member });

		expect((await listLeagueMembers(leagueId)).map((m) => m.memberUserId)).toEqual([ownerId]);
	});
});

describe.if(dbAvailable)('ownership transfer', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('flips the owner, promotes the new owner row and demotes the old one atomically', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const newOwner = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: newOwner });

		const result = await transferLeagueOwnership({
			leagueId,
			callerId: ownerId,
			newOwnerUserId: newOwner
		});

		expect(result.ok).toBe(true);
		expect((await getLeague(leagueId))?.ownerUserId).toBe(newOwner);
		expect((await getLeagueMember({ leagueId, memberUserId: newOwner }))?.role).toBe('owner');
		expect((await getLeagueMember({ leagueId, memberUserId: ownerId }))?.role).toBe('admin');
	});

	test('refuses non-owners, non-members and self-transfer', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const outsider = await createTestUser();
		const member = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: member });

		expect(
			(await transferLeagueOwnership({ leagueId, callerId: ownerId, newOwnerUserId: ownerId }))
				.reason
		).toBe('new_owner_is_caller');
		expect(
			(await transferLeagueOwnership({ leagueId, callerId: member, newOwnerUserId: member })).reason
		).toBe('new_owner_is_caller');
		expect(
			(await transferLeagueOwnership({ leagueId, callerId: outsider, newOwnerUserId: member }))
				.reason
		).toBe('not_owner');
		expect(
			(await transferLeagueOwnership({ leagueId, callerId: ownerId, newOwnerUserId: outsider }))
				.reason
		).toBe('new_owner_not_member');
	});

	test('disband drops the league and every membership row; only the owner can', async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const member = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: member });

		expect((await deleteLeague({ leagueId, callerId: member })).reason).toBe('not_owner');

		const result = await deleteLeague({ leagueId, callerId: ownerId });

		expect(result.ok).toBe(true);
		expect(await getLeague(leagueId)).toBeUndefined();
		expect(await listLeagueMembers(leagueId)).toEqual([]);

		// Idempotent: disbanding an already-gone league is a clean success.
		expect((await deleteLeague({ leagueId, callerId: ownerId })).ok).toBe(true);
	});
});

describe.if(dbAvailable)('owner checks under a concurrent transfer', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	/** The writes a transfer from `from` to `to` makes, left uncommitted on a
	 * second connection so the write under test runs into them. */
	const transferInFlight = async ({
		leagueId,
		from,
		to
	}: {
		leagueId: string;
		from: string;
		to: string;
	}) => {
		const other = await openTransaction();

		try {
			await other.q(`update leagues set owner_user_id = $2 where id = $1`, [leagueId, to]);
			await other.q(
				`update league_members set role = 'owner' where league_id = $1 and member_user_id = $2`,
				[leagueId, to]
			);
			await other.q(
				`update league_members set role = 'admin' where league_id = $1 and member_user_id = $2`,
				[leagueId, from]
			);
		} catch (err) {
			await other.rollback();

			throw err;
		}

		return other;
	};

	/** Starts `write` while the transfer is open, then commits the transfer
	 * once the write waits on it. */
	const raceTransfer = async <T>({
		transfer,
		write
	}: {
		transfer: Awaited<ReturnType<typeof openTransaction>>;
		write: () => Promise<T>;
	}): Promise<PromiseSettledResult<T>> => {
		try {
			const racing = Promise.allSettled([write()]);

			await waitForLockWait(transfer);
			await transfer.commit();

			const [settled] = await racing;

			return settled;
		} finally {
			await transfer.rollback();
		}
	};

	/** A league whose owner is moving it to `heir`, with `bystander` a member. */
	const seedTransfer = async () => {
		const { ownerId, leagueId, inviteCode } = await seedLeague();
		const heir = await createTestUser();
		const bystander = await createTestUser();

		await joinLeagueByInvite({ inviteCode, userId: heir });
		await joinLeagueByInvite({ inviteCode, userId: bystander });

		return {
			ownerId,
			leagueId,
			heir,
			bystander,
			transfer: await transferInFlight({ leagueId, from: ownerId, to: heir })
		};
	};

	test('a second transfer by the outgoing owner is refused', async () => {
		const { ownerId, leagueId, heir, bystander, transfer } = await seedTransfer();
		const settled = await raceTransfer({
			transfer,
			write: () =>
				transferLeagueOwnership({ leagueId, callerId: ownerId, newOwnerUserId: bystander })
		});

		expect(settled.status === 'fulfilled' && settled.value.reason).toBe('not_owner');
		expect((await getLeague(leagueId))?.ownerUserId).toBe(heir);
		expect((await getLeagueMember({ leagueId, memberUserId: bystander }))?.role).toBe('member');
	});

	test('the outgoing owner can no longer demote the new owner', async () => {
		const { ownerId, leagueId, heir, transfer } = await seedTransfer();
		const settled = await raceTransfer({
			transfer,
			write: () =>
				upsertLeagueMember({ leagueId, callerId: ownerId, memberUserId: heir, role: 'member' })
		});

		expect(settled.status).toBe('rejected');
		expect((await getLeagueMember({ leagueId, memberUserId: heir }))?.role).toBe('owner');
	});

	test('the outgoing owner can no longer kick the new owner', async () => {
		const { ownerId, leagueId, heir, transfer } = await seedTransfer();
		const settled = await raceTransfer({
			transfer,
			write: () => removeLeagueMember({ leagueId, callerId: ownerId, memberUserId: heir })
		});

		expect(settled.status).toBe('rejected');
		expect((await getLeagueMember({ leagueId, memberUserId: heir }))?.role).toBe('owner');
	});

	test('the outgoing owner can no longer edit the league', async () => {
		const { ownerId, leagueId, transfer } = await seedTransfer();
		const settled = await raceTransfer({
			transfer,
			write: () => updateLeague({ leagueId, callerId: ownerId, name: 'Renamed League' })
		});

		expect(settled.status).toBe('rejected');
		expect((await getLeague(leagueId))?.name).toBe('Test League');
	});

	test('the outgoing owner can no longer disband the league', async () => {
		const { ownerId, leagueId, transfer } = await seedTransfer();
		const settled = await raceTransfer({
			transfer,
			write: () => deleteLeague({ leagueId, callerId: ownerId })
		});

		expect(settled.status === 'fulfilled' && settled.value.reason).toBe('not_owner');
		expect(await getLeague(leagueId)).toBeDefined();
	});
});

describe.if(dbAvailable)('invite-code guesses', () => {
	// No league is ever created with this code: it holds a digit-free letter
	// run the generator can draw, but these suites never seed it.
	const UNKNOWN_CODE = 'QQQQQQ';

	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		resetRateLimits();
	});

	const lookupAs = (token: string): Promise<Response> =>
		app.handle(
			new Request(`http://localhost/api/v1/leagues/invite/${UNKNOWN_CODE}`, {
				headers: { cookie: `vici_session=${token}` }
			})
		);

	const joinAs = (token: string): Promise<Response> =>
		app.handle(
			new Request('http://localhost/api/v1/leagues/join', {
				method: 'POST',
				headers: { 'content-type': 'application/json', cookie: `vici_session=${token}` },
				body: JSON.stringify({ inviteCode: UNKNOWN_CODE })
			})
		);

	test('the lookup and the join share one budget per account, leaving other accounts untouched', async () => {
		const token = await createSession(await createTestUser());
		const otherToken = await createSession(await createTestUser());

		for (let i = 0; i < 15; i++) {
			expect((await lookupAs(token)).status).toBe(200);
			expect((await joinAs(token)).status).toBe(400);
		}

		for (const limited of [await lookupAs(token), await joinAs(token)]) {
			expect(limited.status).toBe(429);
			expect(await limited.json()).toEqual({ error: 'rate_limited' });
			expect(limited.headers.get('retry-after')).not.toBeNull();
		}

		expect((await lookupAs(otherToken)).status).toBe(200);
		expect((await joinAs(otherToken)).status).toBe(400);
	});

	test('joins through the route with a code of either length', async () => {
		for (const length of [LEAGUE_INVITE_CODE_LENGTH, LEAGUE_LEGACY_INVITE_CODE_LENGTH]) {
			const { leagueId } = await seedLeague();
			const code = uniqueCode(length);

			await setInviteCode({ leagueId, code });

			const response = await app.handle(
				new Request('http://localhost/api/v1/leagues/join', {
					method: 'POST',
					headers: {
						'content-type': 'application/json',
						cookie: `vici_session=${await createSession(await createTestUser())}`
					},
					body: JSON.stringify({ inviteCode: code })
				})
			);

			expect(response.status).toBe(200);
		}
	});
});
