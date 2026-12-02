// School code sends under load: the daily cap holds for concurrent submits
// (per user and per address), and the submit route carries a per-account
// budget and a length cap on the address.

import { beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { upsertAppSetting } from '../src/admin/settings';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import { EMAIL_MAX_LENGTH } from '../src/lib/constants';
import { setEmailTransport, type EmailMessage } from '../src/lib/email';
import { resetRateLimits } from '../src/lib/rate-limit';
import {
	SCHOOL_VERIFICATION_SETTING_KEY,
	SCHOOL_VERIFY_DAILY_CAP,
	submitSchool
} from '../src/school/verification';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const uniqueLocal = (): string => `cap-${crypto.randomUUID().slice(0, 8)}`;

/** Run `fn` with a transport that records every mailed message. */
const recordingSends = async (fn: () => Promise<unknown>): Promise<EmailMessage[]> => {
	const sent: EmailMessage[] = [];
	const restore = setEmailTransport((message) => {
		sent.push(message);

		return Promise.resolve();
	});

	try {
		await fn();
	} finally {
		restore();
	}

	return sent;
};

const submissionCount = async ({
	column,
	value
}: {
	column: 'user_id' | 'email';
	value: string;
}): Promise<number> => {
	const rows = await query<{ count: string }>(
		`select count(*)::text as count from school_submissions where ${column} = $1`,
		[value]
	);

	return Number(rows[0]?.count ?? 0);
};

const submitAs = ({ token, email }: { token: string; email: string }): Promise<Response> =>
	app.handle(
		new Request('http://localhost/api/v1/school/submit', {
			method: 'POST',
			headers: { 'content-type': 'application/json', cookie: `vici_session=${token}` },
			body: JSON.stringify({ name: 'MIT', email })
		})
	);

describe.if(dbAvailable)('school code send cap', () => {
	beforeAll(async () => {
		await ensureMigrated();
		await upsertAppSetting({ key: SCHOOL_VERIFICATION_SETTING_KEY, value: { enabled: true } });
	});

	beforeEach(() => {
		resetRateLimits();
	});

	test('concurrent sends for one user mail exactly the cap, however many race', async () => {
		const userId = await createTestUser();
		let outcomes: PromiseSettledResult<{ submissionId: string }>[] = [];

		const sent = await recordingSends(async () => {
			outcomes = await Promise.allSettled(
				Array.from({ length: SCHOOL_VERIFY_DAILY_CAP * 2 }, () =>
					submitSchool({ userId, name: 'MIT', country: null, email: `${uniqueLocal()}@mit.edu` })
				)
			);
		});

		expect(outcomes.filter(({ status }) => status === 'fulfilled')).toHaveLength(
			SCHOOL_VERIFY_DAILY_CAP
		);
		expect(await submissionCount({ column: 'user_id', value: userId })).toBe(
			SCHOOL_VERIFY_DAILY_CAP
		);
		expect(sent).toHaveLength(SCHOOL_VERIFY_DAILY_CAP);
	});

	test('concurrent sends to one address from many users mail exactly the cap', async () => {
		const email = `${uniqueLocal()}@mit.edu`;
		const userIds = await Promise.all(
			Array.from({ length: SCHOOL_VERIFY_DAILY_CAP * 2 }, () => createTestUser())
		);

		const sent = await recordingSends(() =>
			Promise.allSettled(
				userIds.map((userId) => submitSchool({ userId, name: 'MIT', country: null, email }))
			)
		);

		expect(await submissionCount({ column: 'email', value: email })).toBe(SCHOOL_VERIFY_DAILY_CAP);
		expect(sent).toHaveLength(SCHOOL_VERIFY_DAILY_CAP);
	});

	test('a send refused at the cap writes no row and mails nothing', async () => {
		const userId = await createTestUser();

		for (let i = 0; i < SCHOOL_VERIFY_DAILY_CAP; i++) {
			await submitSchool({ userId, name: 'MIT', country: null, email: `${uniqueLocal()}@mit.edu` });
		}

		const sent = await recordingSends(async () => {
			await expect(
				submitSchool({ userId, name: 'MIT', country: null, email: `${uniqueLocal()}@mit.edu` })
			).rejects.toThrow('Too many codes requested today. Try again tomorrow.');
		});

		expect(sent).toHaveLength(0);
		expect(await submissionCount({ column: 'user_id', value: userId })).toBe(
			SCHOOL_VERIFY_DAILY_CAP
		);
	});

	test('limits submit calls per account, leaving other accounts untouched', async () => {
		const token = await createSession(await createTestUser());
		const otherToken = await createSession(await createTestUser());
		// A personal mailbox is refused by the domain gate, so these calls never
		// reach the daily send cap: only the route budget stops them.
		const personal = `${uniqueLocal()}@gmail.com`;

		for (let i = 0; i < 10; i++) {
			expect((await submitAs({ token, email: personal })).status).toBe(400);
		}

		const limited = await submitAs({ token, email: personal });

		expect(limited.status).toBe(429);
		expect(await limited.json()).toEqual({ error: 'rate_limited' });
		expect(limited.headers.get('retry-after')).not.toBeNull();
		expect((await submitAs({ token: otherToken, email: personal })).status).toBe(400);
	});

	test('the submit route refuses an address longer than a mailbox can be', async () => {
		const token = await createSession(await createTestUser());
		const local = uniqueLocal();
		const domain = '@mit.edu';
		const tooLong = `${local.padEnd(EMAIL_MAX_LENGTH - domain.length + 1, 'a')}${domain}`;

		expect(tooLong.length).toBe(EMAIL_MAX_LENGTH + 1);
		expect((await submitAs({ token, email: tooLong })).status).toBe(400);
		expect(await submissionCount({ column: 'email', value: tooLong })).toBe(0);
	});
});
