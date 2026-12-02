// Email one-time-code flow. Single-use, short-lived, attempt-capped,
// hashed at rest. The request route always responds identically whether or
// not the address is known, so the endpoint cannot be used as an oracle.

import { isNullish } from '@dfinity/utils';
import { query } from '../db/client';
import { constantTimeEqual, generateOtp, peppered } from '../lib/crypto';
import { sendOtpEmail } from '../lib/email';
import { logger } from '../lib/logger';
import { MINUTE_IN_MS } from '../lib/time';
import { normalizeEmail, resolveIdentity } from './identity';
import {
	otpAddressDigest,
	refundOtpVerifyFailure,
	spendOtpAddressBudget
} from './otp-address-budget';

export const OTP_TTL_MINUTES = 10;
const OTP_TTL_MS = OTP_TTL_MINUTES * MINUTE_IN_MS;
export const OTP_MAX_ATTEMPTS = 5;
/** Live codes one address may hold at once. Each code gets its own attempts,
 * so without a cap a fresh request would buy a fresh set of guesses. */
export const OTP_MAX_LIVE_CODES = 3;
export const OTP_CODE_DIGITS = 6;

/** The Turnstile action the app renders its sign-in code widget with
 * (mirrored, see backend/README.md "Mirrored constants"). A token minted for
 * another surface, such as the handle probe, cannot buy an email. */
export const OTP_REQUEST_TURNSTILE_ACTION = 'email_code';

// Gmail ignores dots in the local part and answers on both domains, so
// `a.b@googlemail.com` and `ab@gmail.com` are one inbox.
const GMAIL_DOMAIN = 'gmail.com';
const GMAIL_DOMAINS = new Set([GMAIL_DOMAIN, 'googlemail.com']);

/**
 * The inbox an address delivers to, as a rate-limit key: lowercased, without a
 * `+tag`, and for Gmail without dots. Without it a per-address limit is dodged
 * by `victim+1@`, `victim+2@` and so on, every one landing in the same inbox.
 * It keys only the limit; codes stay issued to, and verified for, the address
 * as typed.
 */
export const otpMailboxKey = (email: string): string => {
	const e = normalizeEmail(email);
	const at = e.lastIndexOf('@');
	const local = e.slice(0, at);
	const domain = e.slice(at + 1);
	const [untagged = ''] = local.split('+');

	if (at <= 0 || untagged === '') {
		return e;
	}

	return GMAIL_DOMAINS.has(domain)
		? `${untagged.replaceAll('.', '')}@${GMAIL_DOMAIN}`
		: `${untagged}@${domain}`;
};

interface OtpRow {
	id: string;
	code_hash: string;
}

/** Store a fresh code for the address; the plaintext code (for delivery).
 * Exported separately from `requestOtp` so tests can drive the verify path
 * without intercepting email. */
export const createOtp = async (email: string): Promise<string> => {
	const e = normalizeEmail(email);
	const code = generateOtp(OTP_CODE_DIGITS);
	const expiresAt = new Date(Date.now() + OTP_TTL_MS);

	// Opportunistic cleanup of expired codes for this address.
	await query(`delete from otp_codes where lower(email) = $1 and expires_at <= now()`, [e]);

	await query(`insert into otp_codes (email, code_hash, expires_at) values ($1, $2, $3)`, [
		e,
		peppered(code),
		expiresAt
	]);

	return code;
};

/** Issue and deliver a code, within the address's live-code cap and its
 * budget of codes per window. A refusal and a delivery failure are logged
 * server-side and never change the route response, so the response stays
 * identical for every address. */
export const requestOtp = async (email: string): Promise<void> => {
	const e = normalizeEmail(email);
	const [live] = await query<{ count: number }>(
		`select count(*)::int as count from otp_codes where lower(email) = $1 and expires_at > now()`,
		[e]
	);

	if ((live?.count ?? 0) >= OTP_MAX_LIVE_CODES) {
		logger.warn(
			`[otp] address ${otpAddressDigest(e)} already holds ${OTP_MAX_LIVE_CODES} live codes; none issued`
		);

		return;
	}

	if (!(await spendOtpAddressBudget({ normalizedEmail: e, budget: 'code_issued' }))) {
		logger.warn(`[otp] address ${otpAddressDigest(e)} spent its code budget; none issued`);

		return;
	}

	const code = await createOtp(e);

	try {
		await sendOtpEmail(e, code, OTP_TTL_MS);
	} catch (err) {
		logger.error(`[otp] delivery failed for address ${otpAddressDigest(e)}:`, err);
	}
};

export type VerifyResult =
	{ ok: true; userId: string } | { ok: false; reason: 'invalid' | 'locked' };

/** Verify a code. Success resolves (or provisions) the user for the verified
 * address and burns every outstanding code for it (single-use). Every attempt
 * spends one of the code's OTP_MAX_ATTEMPTS and one unit of the address's
 * failure budget before the comparison, each in the statement that checks
 * its cap, so concurrent guesses cannot all slip under a limit; a spent code,
 * or an address whose budget is spent, is locked even for the right code. A
 * right code gives its failure unit back. */
export const verifyOtp = async ({
	email,
	code
}: {
	email: string;
	code: string;
}): Promise<VerifyResult> => {
	const e = normalizeEmail(email);

	const latest = await query<{ id: string }>(
		`select id from otp_codes
		 where lower(email) = $1 and expires_at > now()
		 order by created_at desc limit 1`,
		[e]
	);
	const [current] = latest;

	if (isNullish(current)) {
		return { ok: false, reason: 'invalid' };
	}

	const claimed = await query<OtpRow>(
		`update otp_codes set attempts = attempts + 1
		 where id = $1 and attempts < $2
		 returning id, code_hash`,
		[current.id, OTP_MAX_ATTEMPTS]
	);
	const [otp] = claimed;

	if (isNullish(otp)) {
		return { ok: false, reason: 'locked' };
	}

	if (!(await spendOtpAddressBudget({ normalizedEmail: e, budget: 'verify_failure' }))) {
		return { ok: false, reason: 'locked' };
	}

	if (!constantTimeEqual(otp.code_hash, peppered(code))) {
		return { ok: false, reason: 'invalid' };
	}

	await refundOtpVerifyFailure(e);
	await query(`delete from otp_codes where lower(email) = $1`, [e]);

	const userId = await resolveIdentity({ provider: 'email', subject: e, email: e });

	return { ok: true, userId };
};
