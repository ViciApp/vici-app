import { isNullish } from '@dfinity/utils';
import { afterEach, beforeAll, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import {
	createOtp,
	OTP_CODE_DIGITS,
	OTP_MAX_ATTEMPTS,
	OTP_MAX_LIVE_CODES,
	OTP_TTL_MINUTES,
	otpMailboxKey,
	requestOtp,
	verifyOtp
} from '../src/auth/otp';
import {
	OTP_MAX_CODES_PER_ADDRESS,
	OTP_MAX_FAILURES_PER_ADDRESS,
	otpAddressBudgetKey,
	otpAddressDigest
} from '../src/auth/otp-address-budget';
import { query } from '../src/db/client';
import type { TurnstileEnv } from '../src/env';
import { app } from '../src/index';
import { EMAIL_MAX_LENGTH } from '../src/lib/constants';
import { setEmailTransport, type EmailMessage } from '../src/lib/email';
import { logger } from '../src/lib/logger';
import { resetRateLimits } from '../src/lib/rate-limit';
import { setTurnstileSeam, type SiteverifyCall } from '../src/lib/turnstile';
import { ensureMigrated, uniqueEmail } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

// The contract the request route promises, spelled out so the test pins it.
const TURNSTILE_ACTION = 'email_code';
const MAILBOX_LIMIT_PER_HOUR = 6;

const BYPASS: TurnstileEnv = { enabled: false, secretKey: '', bypass: true };
const ENABLED: TurnstileEnv = { enabled: true, secretKey: 'test-secret', bypass: false };
const UNCONFIGURED_PROD: TurnstileEnv = { enabled: false, secretKey: '', bypass: false };

const answering =
	(result: Awaited<ReturnType<SiteverifyCall>>): SiteverifyCall =>
	() =>
		Promise.resolve(result);

const uniqueIp = (): string => `10.${[...randomBytes(3)].join('.')}`;

const requestCode = async ({
	email,
	ip,
	turnstileToken = 'token'
}: {
	email: string;
	ip?: string;
	turnstileToken?: string;
}): Promise<Response> =>
	await app.handle(
		new Request('http://localhost/api/v1/auth/otp/request', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				...(isNullish(ip) ? {} : { 'x-forwarded-for': ip })
			},
			body: JSON.stringify({ email, turnstileToken })
		})
	);

const liveCodesFor = async (email: string): Promise<number> => {
	const rows = await query<{ count: number }>(
		`select count(*)::int as count from otp_codes where lower(email) = $1`,
		[email]
	);

	return rows[0]?.count ?? 0;
};

describe('otpMailboxKey', () => {
	test('folds a +tag and the case into one inbox', () => {
		expect(otpMailboxKey('Ada+vici@Example.com')).toBe('ada@example.com');
		expect(otpMailboxKey('ada+a+b@example.com')).toBe('ada@example.com');
		expect(otpMailboxKey(' ada@example.com ')).toBe('ada@example.com');
	});

	test('drops dots only for Gmail, on both of its domains', () => {
		expect(otpMailboxKey('a.d.a+x@googlemail.com')).toBe('ada@gmail.com');
		expect(otpMailboxKey('A.da@gmail.com')).toBe('ada@gmail.com');
		expect(otpMailboxKey('a.da@example.com')).toBe('a.da@example.com');
	});

	test('keeps an address it cannot split as typed', () => {
		expect(otpMailboxKey('+tag@example.com')).toBe('+tag@example.com');
		expect(otpMailboxKey('no-at-sign')).toBe('no-at-sign');
	});
});

describe.if(dbAvailable)('email OTP', () => {
	let restoreTurnstile: (() => void) | undefined;

	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		resetRateLimits();
		// The routes under test read the seam, never the runner's env.
		restoreTurnstile = setTurnstileSeam({ config: BYPASS });
	});

	afterEach(() => {
		restoreTurnstile?.();
		restoreTurnstile = undefined;
	});

	const useTurnstile = (seam: { config: TurnstileEnv; call?: SiteverifyCall }): void => {
		restoreTurnstile?.();
		restoreTurnstile = setTurnstileSeam(seam);
	};

	test('the code email states the lifetime the code is issued with', async () => {
		const email = uniqueEmail();
		const sent: EmailMessage[] = [];
		const restore = setEmailTransport((message) => {
			sent.push(message);

			return Promise.resolve();
		});

		try {
			await requestOtp(email);
		} finally {
			restore();
		}

		const [message] = sent;

		expect(sent).toHaveLength(1);
		expect(message?.text).toContain(`expires in ${OTP_TTL_MINUTES} minutes.`);
		expect(message?.html).toContain(`expires in ${OTP_TTL_MINUTES} minutes.`);
	});

	test('happy path: verify provisions a user and an email identity', async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);
		const result = await verifyOtp({ email, code });

		expect(result.ok).toBe(true);

		if (!result.ok) {
			throw new Error('unreachable');
		}

		const identities = await query<{ provider: string; subject: string; email: string }>(
			`select provider, subject, email from auth_identities where user_id = $1`,
			[result.userId]
		);

		expect(identities).toHaveLength(1);
		expect(identities[0]).toEqual({ provider: 'email', subject: email, email });

		const users = await query<{ role: string }>(`select role from users where id = $1`, [
			result.userId
		]);

		expect(users[0]?.role).toBe('user');
	});

	test('verify is case-insensitive on the address', async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);
		const result = await verifyOtp({ email: email.toUpperCase(), code });

		expect(result.ok).toBe(true);
	});

	test('a second verify resolves to the same user, not a duplicate', async () => {
		const email = uniqueEmail();
		const first = await verifyOtp({ email, code: await createOtp(email) });
		const second = await verifyOtp({ email, code: await createOtp(email) });

		expect(first.ok && second.ok && first.userId === second.userId).toBe(true);
	});

	test('codes are single-use: a burned code cannot be replayed', async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);

		expect((await verifyOtp({ email, code })).ok).toBe(true);
		expect(await verifyOtp({ email, code })).toEqual({ ok: false, reason: 'invalid' });
	});

	test('a wrong code is rejected and increments the attempt counter', async () => {
		const email = uniqueEmail();

		await createOtp(email);

		expect(await verifyOtp({ email, code: '000000' })).toEqual({ ok: false, reason: 'invalid' });

		const rows = await query<{ attempts: number }>(
			`select attempts from otp_codes where lower(email) = $1`,
			[email]
		);

		expect(rows[0]?.attempts).toBe(1);
	});

	test(`lockout: after ${OTP_MAX_ATTEMPTS} wrong attempts even the right code is refused`, async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);

		for (let i = 0; i < OTP_MAX_ATTEMPTS; i++) {
			expect(await verifyOtp({ email, code: '000000' })).toEqual({ ok: false, reason: 'invalid' });
		}

		expect(await verifyOtp({ email, code })).toEqual({ ok: false, reason: 'locked' });
	});

	test('concurrent wrong guesses cannot exceed the attempt budget', async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);

		const results = await Promise.all(
			Array.from({ length: OTP_MAX_ATTEMPTS * 4 }, () => verifyOtp({ email, code: '000000' }))
		);

		expect(results.filter((result) => !result.ok && result.reason === 'invalid').length).toBe(
			OTP_MAX_ATTEMPTS
		);
		expect(await verifyOtp({ email, code })).toEqual({ ok: false, reason: 'locked' });
	});

	test(`an address holds at most ${OTP_MAX_LIVE_CODES} live codes`, async () => {
		const email = uniqueEmail();

		for (let i = 0; i < OTP_MAX_LIVE_CODES + 2; i++) {
			await requestOtp(email);
		}

		const rows = await query<{ count: number }>(
			`select count(*)::int as count from otp_codes where lower(email) = $1`,
			[email]
		);

		expect(rows[0]?.count).toBe(OTP_MAX_LIVE_CODES);
	});

	test('an expired code never verifies', async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);

		await query(`update otp_codes set expires_at = now() - interval '1 minute' where email = $1`, [
			email
		]);

		expect(await verifyOtp({ email, code })).toEqual({ ok: false, reason: 'invalid' });
	});

	test('the request route answers identically for unknown and known addresses', async () => {
		const known = uniqueEmail();

		await verifyOtp({ email: known, code: await createOtp(known) });

		const bodies = [];

		for (const email of [uniqueEmail(), known]) {
			const res = await requestCode({ email });

			expect(res.status).toBe(200);

			bodies.push(await res.json());
		}

		expect(bodies[0]).toEqual(bodies[1]);
	});

	test('the request route rejects a malformed address', async () => {
		const res = await requestCode({ email: 'not-an-email' });

		expect(res.status).toBe(400);
	});

	test('the verify route sets the rotated session cookie with the hardened flags', async () => {
		const email = uniqueEmail();
		const code = await createOtp(email);
		const res = await app.handle(
			new Request('http://localhost/api/v1/auth/otp/verify', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ email, code })
			})
		);

		expect(res.status).toBe(200);

		const cookie = res.headers.get('set-cookie') ?? '';

		expect(cookie).toStartWith('vici_session=');
		expect(cookie).toContain('HttpOnly');
		expect(cookie).toContain('Path=/');
		expect(cookie).toContain('SameSite=Lax');
		// Dev posture in tests: Secure only rides in production.
		expect(cookie).not.toContain('Secure');

		const body = (await res.json()) as { user: { id: string } };

		expect(body.user.id).toBeString();
	});

	test('the verify route answers 401 for a wrong code and 429 when locked', async () => {
		const email = uniqueEmail();

		await createOtp(email);

		const verify = (code: string) =>
			app.handle(
				new Request('http://localhost/api/v1/auth/otp/verify', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ email, code })
				})
			);

		for (let i = 0; i < OTP_MAX_ATTEMPTS; i++) {
			expect((await verify('000000')).status).toBe(401);
		}

		expect((await verify('000000')).status).toBe(429);
	});

	test('the request route rate-limits per client', async () => {
		const request = () => requestCode({ email: uniqueEmail() });

		for (let i = 0; i < 5; i++) {
			expect((await request()).status).toBe(200);
		}

		const limited = await request();

		expect(limited.status).toBe(429);
		expect(limited.headers.get('retry-after')).not.toBeNull();
	});

	test('the request route sends a code only for a token solved for the email-code action', async () => {
		const solved = uniqueEmail();

		useTurnstile({ config: ENABLED, call: answering({ success: true, action: TURNSTILE_ACTION }) });

		expect((await requestCode({ email: solved, ip: uniqueIp() })).status).toBe(200);
		expect(await liveCodesFor(solved)).toBe(1);

		const cases: [SiteverifyCall, string][] = [
			[answering({ success: false }), ''],
			[answering({ success: false }), 'token'],
			[answering({ success: true, action: 'handle_check' }), 'token']
		];

		for (const [call, turnstileToken] of cases) {
			const email = uniqueEmail();

			useTurnstile({ config: ENABLED, call });

			const res = await requestCode({ email, ip: uniqueIp(), turnstileToken });

			expect(res.status).toBe(403);
			expect(await res.json()).toEqual({ error: 'turnstile_failed' });
			expect(await liveCodesFor(email)).toBe(0);
		}
	});

	test('the request route refuses without a token field', async () => {
		const res = await app.handle(
			new Request('http://localhost/api/v1/auth/otp/request', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ email: uniqueEmail() })
			})
		);

		expect(res.status).toBe(400);
	});

	test('Cloudflare down, or no secret in production, sends nothing and answers 503', async () => {
		const cases: [TurnstileEnv, SiteverifyCall | undefined, string][] = [
			[ENABLED, () => Promise.reject(new Error('network down')), 'turnstile_unavailable'],
			[UNCONFIGURED_PROD, undefined, 'turnstile_unconfigured']
		];

		for (const [config, call, error] of cases) {
			const email = uniqueEmail();

			useTurnstile({ config, call });

			const res = await requestCode({ email, ip: uniqueIp() });

			expect(res.status).toBe(503);
			expect(await res.json()).toEqual({ error });
			expect(await liveCodesFor(email)).toBe(0);
		}
	});

	test('verifying a code needs no bot check', async () => {
		useTurnstile({ config: UNCONFIGURED_PROD });

		const email = uniqueEmail();
		const code = await createOtp(email);
		const res = await app.handle(
			new Request('http://localhost/api/v1/auth/otp/verify', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ email, code })
			})
		);

		expect(res.status).toBe(200);
	});

	test(`one inbox gets at most ${MAILBOX_LIMIT_PER_HOUR} requests an hour, across IPs and +tags`, async () => {
		const [local, domain] = uniqueEmail().split('@');

		for (let i = 0; i < MAILBOX_LIMIT_PER_HOUR; i++) {
			const res = await requestCode({ email: `${local}+${i}@${domain}`, ip: uniqueIp() });

			expect(res.status).toBe(200);
		}

		const limited = await requestCode({
			email: `${local?.toUpperCase()}+more@${domain}`,
			ip: uniqueIp()
		});

		expect(limited.status).toBe(429);
		expect(await limited.json()).toEqual({ error: 'rate_limited' });
		expect(limited.headers.get('retry-after')).not.toBeNull();
		expect(await liveCodesFor(`${local}+more@${domain}`)).toBe(0);
		expect((await requestCode({ email: uniqueEmail(), ip: uniqueIp() })).status).toBe(200);
	});

	test('the inbox budget is shared by every API machine', async () => {
		const email = uniqueEmail();

		for (let i = 0; i < MAILBOX_LIMIT_PER_HOUR; i++) {
			// A fresh in-memory limiter on every call stands in for a request
			// landing on another machine.
			resetRateLimits();

			expect((await requestCode({ email, ip: uniqueIp() })).status).toBe(200);
		}

		resetRateLimits();

		const limited = await requestCode({ email, ip: uniqueIp() });

		expect(limited.status).toBe(429);
		expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0);
	});

	test('an inbox window that has run out starts over', async () => {
		const email = uniqueEmail();

		for (let i = 0; i < MAILBOX_LIMIT_PER_HOUR; i++) {
			await requestCode({ email, ip: uniqueIp() });
		}

		expect((await requestCode({ email, ip: uniqueIp() })).status).toBe(429);

		await query(
			`update rate_limit_windows set reset_at = now() - interval '1 second' where key = $1`,
			[`otp_request_mailbox:${otpMailboxKey(email)}`]
		);
		// The live-code cap would otherwise hold back the next code.
		await query(`delete from otp_codes where lower(email) = $1`, [email]);

		expect((await requestCode({ email, ip: uniqueIp() })).status).toBe(200);
		expect(await liveCodesFor(email)).toBe(1);
	});

	test('a refused bot check spends none of the inbox budget', async () => {
		const email = uniqueEmail();

		useTurnstile({ config: ENABLED, call: answering({ success: false }) });

		for (let i = 0; i < MAILBOX_LIMIT_PER_HOUR; i++) {
			expect((await requestCode({ email, ip: uniqueIp() })).status).toBe(403);
		}

		useTurnstile({ config: ENABLED, call: answering({ success: true, action: TURNSTILE_ACTION }) });

		expect((await requestCode({ email, ip: uniqueIp() })).status).toBe(200);
	});

	describe('per-address budgets', () => {
		const WRONG_CODE = '000000';

		/** Spend `count` failures on the address, a fresh code for every
		 * OTP_MAX_ATTEMPTS of them, as a caller rotating codes would. */
		const spendFailures = async ({ email, count }: { email: string; count: number }) => {
			for (let spent = 0; spent < count; spent++) {
				if (spent % OTP_MAX_ATTEMPTS === 0) {
					await createOtp(email);
				}

				expect(await verifyOtp({ email, code: WRONG_CODE })).toEqual({
					ok: false,
					reason: 'invalid'
				});
			}
		};

		const expireLiveCodes = (email: string) =>
			query(`update otp_codes set expires_at = now() - interval '1 minute' where email = $1`, [
				email
			]);

		const ageBudgetWindow = (email: string) =>
			query(`update rate_limit_windows set reset_at = now() - interval '1 second' where key = $1`, [
				otpAddressBudgetKey({ normalizedEmail: email, budget: 'verify_failure' })
			]);

		const captureSends = (): { sent: EmailMessage[]; restore: () => void } => {
			const sent: EmailMessage[] = [];
			const restore = setEmailTransport((message) => {
				sent.push(message);

				return Promise.resolve();
			});

			return { sent, restore };
		};

		test('once the failure budget is spent, a fresh code with the right value is refused', async () => {
			const email = uniqueEmail();

			await spendFailures({ email, count: OTP_MAX_FAILURES_PER_ADDRESS });

			const code = await createOtp(email);

			expect(await verifyOtp({ email, code })).toEqual({ ok: false, reason: 'locked' });
		});

		test('the failure budget is per address, whatever the case it is typed in', async () => {
			const email = uniqueEmail();

			await spendFailures({ email, count: OTP_MAX_FAILURES_PER_ADDRESS });

			const code = await createOtp(email);

			expect(await verifyOtp({ email: email.toUpperCase(), code })).toEqual({
				ok: false,
				reason: 'locked'
			});
		});

		test('within the budget a right code still signs in, and does not spend it', async () => {
			const email = uniqueEmail();

			await spendFailures({ email, count: OTP_MAX_FAILURES_PER_ADDRESS - 1 });

			for (let i = 0; i < OTP_MAX_FAILURES_PER_ADDRESS + 1; i++) {
				expect((await verifyOtp({ email, code: await createOtp(email) })).ok).toBe(true);
			}

			await createOtp(email);

			expect(await verifyOtp({ email, code: WRONG_CODE })).toEqual({
				ok: false,
				reason: 'invalid'
			});
		});

		test('concurrent wrong guesses across codes cannot exceed the failure budget', async () => {
			const email = uniqueEmail();
			const codesNeeded = Math.ceil(OTP_MAX_FAILURES_PER_ADDRESS / OTP_MAX_ATTEMPTS) + 1;
			const results = [];

			for (let i = 0; i < codesNeeded; i++) {
				await createOtp(email);
				results.push(
					...(await Promise.all(
						Array.from({ length: OTP_MAX_ATTEMPTS }, () => verifyOtp({ email, code: WRONG_CODE }))
					))
				);
			}

			expect(results.filter((result) => !result.ok && result.reason === 'invalid').length).toBe(
				OTP_MAX_FAILURES_PER_ADDRESS
			);
		});

		test('the budget opens again once its window has passed', async () => {
			const email = uniqueEmail();

			await spendFailures({ email, count: OTP_MAX_FAILURES_PER_ADDRESS });
			await ageBudgetWindow(email);

			expect((await verifyOtp({ email, code: await createOtp(email) })).ok).toBe(true);
		});

		test(`an address is sent at most ${OTP_MAX_CODES_PER_ADDRESS} codes per window`, async () => {
			const email = uniqueEmail();
			const { sent, restore } = captureSends();
			const warnings = spyOn(logger, 'warn').mockImplementation(() => undefined);

			try {
				for (let i = 0; i < OTP_MAX_CODES_PER_ADDRESS + 2; i++) {
					await requestOtp(email);
					// Each code expires before the next request, so the live-code cap
					// never refuses and only the per-window budget can.
					await expireLiveCodes(email);
				}
			} finally {
				restore();
				warnings.mockRestore();
			}

			expect(sent).toHaveLength(OTP_MAX_CODES_PER_ADDRESS);
		});

		test('a refused request logs the address digest, never the address', async () => {
			const email = uniqueEmail();
			const { restore } = captureSends();
			const warnings = spyOn(logger, 'warn').mockImplementation(() => undefined);

			try {
				for (let i = 0; i < OTP_MAX_LIVE_CODES + 1; i++) {
					await requestOtp(email);
				}

				const logged = warnings.mock.calls.flat().join(' ');

				expect(logged).toContain(otpAddressDigest(email));
				expect(logged).not.toContain(email);
			} finally {
				restore();
				warnings.mockRestore();
			}
		});

		test('the routes refuse an address or a code longer than any real one', async () => {
			const tooLong = `${'a'.repeat(EMAIL_MAX_LENGTH)}@example.com`;
			const verify = (body: Record<string, string>) =>
				app.handle(
					new Request('http://localhost/api/v1/auth/otp/verify', {
						method: 'POST',
						headers: { 'content-type': 'application/json' },
						body: JSON.stringify(body)
					})
				);

			expect((await requestCode({ email: tooLong, ip: uniqueIp() })).status).toBe(400);
			expect(await liveCodesFor(tooLong)).toBe(0);
			expect((await verify({ email: tooLong, code: WRONG_CODE })).status).toBe(400);
			expect(
				(await verify({ email: uniqueEmail(), code: '0'.repeat(OTP_CODE_DIGITS + 1) })).status
			).toBe(400);
		});
	});
});
