import { describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import { checkNicknameAvailability } from '../src/profiles/nickname';
import { upsertMyProfile } from '../src/profiles/profile-write';
import { createTestUser, uniqueEmail } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';
import {
	errorOf,
	join,
	post,
	reservationOf,
	reserve,
	uniqueHandle,
	useWaitlistHarness
} from './helpers/waitlist';

// Reserving a handle in one step: the hold against profiles and other
// mailboxes, one handle per mailbox, a held mailbox changing only from the
// browser that reserved it, and the profile write respecting a reservation.

const count = async (table: string): Promise<number | undefined> =>
	(await query<{ count: number }>(`select count(*)::int as count from ${table}`))[0]?.count;

describe.if(dbAvailable)('handle waitlist: reserving', () => {
	const { sent, clearSent } = useWaitlistHarness();

	test('a reservation holds the handle at once and emails the receipt with the remove link', async () => {
		const email = uniqueEmail();
		const handle = uniqueHandle();
		const response = await reserve({ handle, email });
		const body = (await response.json()) as { handle: string; statusToken: string };

		expect(response.status).toBe(200);
		expect(body.handle).toBe(handle);
		expect(body.statusToken.length).toBeGreaterThan(20);
		expect(sent()).toHaveLength(1);
		expect(sent()[0]?.subject).toBe(`@${handle} is yours, you're on the waitlist`);
		expect(sent()[0]?.text).toContain('/waitlist/remove?r=');
		expect(sent()[0]?.text).not.toMatch(/\b\d{6}\b/);

		const row = await reservationOf(email);

		expect(row).toMatchObject({
			handle,
			privacy_version: '2026-11-27',
			locale: 'en',
			source: 'nav'
		});
		expect(row?.consent_at).toBeInstanceOf(Date);
		expect(row?.confirmed_at).toBeInstanceOf(Date);
		expect(row?.expires_at?.getTime()).toBeGreaterThan(Date.now() + 360 * 24 * 3600 * 1000);
		expect(await checkNicknameAvailability({ nickname: handle })).toEqual({
			available: false,
			reason: 'taken'
		});
	});

	test('a reservation creates no user, session or sign-in identity, and sets no cookie', async () => {
		const email = uniqueEmail();
		const usersBefore = await count('users');
		const sessionsBefore = await count('sessions');
		const response = await reserve({ handle: uniqueHandle(), email });

		expect(response.status).toBe(200);
		expect(response.headers.get('set-cookie')).toBeNull();
		expect(await count('users')).toBe(usersBefore);
		expect(await count('sessions')).toBe(sessionsBefore);

		const identities = await query<{ count: number }>(
			`select count(*)::int as count from auth_identities where lower(email) = $1`,
			[email]
		);

		expect(identities[0]?.count).toBe(0);
	});

	test('a handle a profile, a lookalike of one or another reservation holds is taken', async () => {
		const { profile } = await createTestProfile();

		expect(await errorOf(await reserve({ handle: profile.nickname, email: uniqueEmail() }))).toBe(
			'handle_taken'
		);

		// A handle that predates the rule keeps its lookalike key.
		const legacy = await createTestProfile();
		const base = uniqueHandle();

		await query(`update profiles set nickname = $2, handle_key = $3 where user_id = $1`, [
			legacy.userId,
			`${base.slice(0, 3)}.${base.slice(3)}`,
			base
		]);

		expect(await errorOf(await reserve({ handle: base, email: uniqueEmail() }))).toBe(
			'handle_taken'
		);

		const held = uniqueHandle();

		await join({ handle: held, email: uniqueEmail() });

		const taken = await reserve({ handle: held, email: uniqueEmail() });

		expect(taken.status).toBe(409);
		expect(await errorOf(taken)).toBe('handle_taken');
	});

	test('an account with the address changes nothing: a mailbox is only a waitlist entry', async () => {
		const email = uniqueEmail();

		await query(
			`insert into auth_identities (user_id, provider, subject, email) values ($1, 'email', $2, $2)`,
			[await createTestUser(), email]
		);

		expect((await reserve({ handle: uniqueHandle(), email })).status).toBe(200);
		expect(await reservationOf(email)).toBeDefined();
	});

	test('a held handle is refused by both probes and the profile write', async () => {
		const handle = uniqueHandle();

		await join({ handle, email: uniqueEmail() });

		const userId = await createTestUser();

		await expect(upsertMyProfile({ userId, body: { nickname: handle } })).rejects.toThrow(
			'already taken'
		);

		const probe = await app.handle(
			new Request(`http://localhost/api/v1/profiles/nickname-availability?nickname=${handle}`, {
				headers: { cookie: `vici_session=${await createSession(userId)}` }
			})
		);

		expect(await probe.json()).toEqual({ available: false, reason: 'taken' });
	});

	test('two mailboxes reserving one handle at once: exactly one holds it', async () => {
		const handle = uniqueHandle();
		const [a, b] = await Promise.all([
			reserve({ handle, email: uniqueEmail() }),
			reserve({ handle, email: uniqueEmail() })
		]);

		expect([a.status, b.status].sort()).toEqual([200, 409]);
	});

	test('the reserving browser changes its handle, which frees the first', async () => {
		const email = uniqueEmail();
		const first = uniqueHandle();
		const second = uniqueHandle();
		const { statusToken } = await join({ handle: first, email });

		clearSent();

		const changed = await join({ handle: second, email, extra: { statusToken } });

		expect(changed.handle).toBe(second);
		expect(changed.statusToken).toBe(statusToken);
		expect((await reservationOf(email))?.handle).toBe(second);
		expect(await checkNicknameAvailability({ nickname: first })).toEqual({ available: true });
		expect(sent()[0]?.subject).toBe(`@${second} is yours, you're on the waitlist`);
	});

	test('anyone else asking for a held mailbox changes nothing, sees a success, and the mailbox is told once', async () => {
		const email = uniqueEmail();
		const held = uniqueHandle();
		const tried = uniqueHandle();
		const { statusToken } = await join({ handle: held, email });

		clearSent();

		for (const extra of [{}, { statusToken: 'forged' }]) {
			const response = await reserve({ handle: tried, email, extra });
			const body = (await response.json()) as { handle: string; statusToken: string };

			expect(response.status).toBe(200);
			expect(body.handle).toBe(tried);
			expect(body.statusToken).not.toBe(statusToken);
			expect(
				(await post({ path: '/status', body: { statusToken: body.statusToken } })).status
			).toBe(404);
		}

		expect((await reservationOf(email))?.handle).toBe(held);
		expect(await checkNicknameAvailability({ nickname: tried })).toEqual({ available: true });
		// One notice a day, however many tries: the second stays silent.
		expect(sent()).toHaveLength(1);
		expect(sent()[0]?.subject).toBe('Someone asked for a VICI handle with your address');
		expect(sent()[0]?.text).toContain(`@${held}`);
		expect(sent()[0]?.text).toContain(`@${tried}`);
		expect(await (await post({ path: '/status', body: { statusToken } })).json()).toEqual({
			handle: held,
			state: 'waiting'
		});
	});

	test('the attempt notice goes to the holder in the holder language, never the caller', async () => {
		const local = `h${randomBytes(5).toString('hex')}`;
		const holder = `${local}@test.vici.invalid`;

		await join({ handle: uniqueHandle(), email: holder, extra: { locale: 'it' } });
		clearSent();

		await reserve({ handle: uniqueHandle(), email: `${local}+x@test.vici.invalid`, locale: 'de' });

		expect(sent()).toHaveLength(1);
		expect(sent()[0]?.to).toBe(holder);
		expect(sent()[0]?.subject).toBe('Qualcuno ha chiesto uno handle VICI con il tuo indirizzo');
	});

	test('a hold an account ended starts over for the mailbox', async () => {
		const email = uniqueEmail();

		await join({ handle: uniqueHandle(), email });
		await query(`update waitlist_reservations set hold_ended_at = now() where email_key = $1`, [
			email
		]);

		const handle = uniqueHandle();
		const response = await reserve({ handle, email });

		expect(response.status).toBe(200);

		const [row] = await query<{ handle: string; hold_ended_at: Date | null }>(
			`select handle, hold_ended_at from waitlist_reservations where email_key = $1`,
			[email]
		);

		expect(row).toEqual({ handle, hold_ended_at: null });
	});

	test('asking again for the handle a mailbox already holds sends nothing new', async () => {
		const email = uniqueEmail();
		const handle = uniqueHandle();

		await join({ handle, email });
		clearSent();

		expect((await reserve({ handle, email })).status).toBe(200);
		expect(sent()).toHaveLength(0);
		expect((await reservationOf(email))?.handle).toBe(handle);
	});

	test('aliases of one mailbox share one reservation', async () => {
		const local = `w${randomBytes(5).toString('hex')}`;
		const canonical = `${local}@gmail.com`;
		const handle = uniqueHandle();

		await join({ handle, email: canonical });
		await reserve({
			handle: uniqueHandle(),
			email: `${local.slice(0, 2)}.${local.slice(2)}+vici@googlemail.com`
		});

		const rows = await query<{ count: number; handle: string }>(
			`select count(*)::int as count, min(handle) as handle from waitlist_reservations where email_key = $1`,
			[canonical]
		);

		expect(rows[0]).toEqual({ count: 1, handle });

		await query(`delete from waitlist_reservations where email_key = $1`, [canonical]);
	});
});
