// Per-address budgets for the email one-time-code flow. A code's own attempt
// cap ends with the code, and a new code comes with a fresh one; these
// counters belong to the address instead, so issuing codes never renews them.
// They are shared rate-limit windows (`rate_limit_windows`, see
// src/lib/rate-limit.ts): one per address and budget, opening on the first
// spend after the previous one closed and held across every API machine.
// Addresses are keyed and logged only as a keyed digest.

import type { TxQuery } from '../db/client';
import { identityDigest } from '../lib/keys';
import { refundSharedRateLimit, sharedRateLimit } from '../lib/rate-limit';
import { DAY_IN_MS } from '../lib/time';

export const OTP_ADDRESS_BUDGET_WINDOW_MS = DAY_IN_MS;

/** Wrong codes one address may submit per window, whichever codes they were
 * against. It leaves room for a person who mistypes across two codes, and
 * bounds the codes tried against one address to about 3,650 a year in a space
 * of a million. */
export const OTP_MAX_FAILURES_PER_ADDRESS = 10;

/** Codes one address may be sent per window: a sign-in needs one or two, and
 * the cap bounds the mail any caller can direct at an address. */
export const OTP_MAX_CODES_PER_ADDRESS = 10;

export type OtpAddressBudget = 'verify_failure' | 'code_issued';

const CAPS: Record<OtpAddressBudget, number> = {
	verify_failure: OTP_MAX_FAILURES_PER_ADDRESS,
	code_issued: OTP_MAX_CODES_PER_ADDRESS
};

const BUDGETS = Object.keys(CAPS) as OtpAddressBudget[];

/** Keyed digest of a normalized address: what the budget windows and the logs
 * carry, so neither holds the address itself. */
export const otpAddressDigest = (normalizedEmail: string): string =>
	identityDigest(`otp-address:${normalizedEmail}`);

/** The shared rate-limit key of one budget of one address. */
export const otpAddressBudgetKey = ({
	normalizedEmail,
	budget
}: {
	normalizedEmail: string;
	budget: OtpAddressBudget;
}): string => `otp_${budget}:${otpAddressDigest(normalizedEmail)}`;

/** Spend one unit of the address's budget; false when the window's budget is
 * already spent. The shared window is one atomic upsert, so concurrent
 * requests cannot all pass the cap. */
export const spendOtpAddressBudget = async ({
	normalizedEmail,
	budget
}: {
	normalizedEmail: string;
	budget: OtpAddressBudget;
}): Promise<boolean> => {
	const { ok } = await sharedRateLimit(
		otpAddressBudgetKey({ normalizedEmail, budget }),
		CAPS[budget],
		OTP_ADDRESS_BUDGET_WINDOW_MS
	);

	return ok;
};

/** Give back the unit a verify spent before its compare when the code turned
 * out right, so the failure budget counts wrong codes only. */
export const refundOtpVerifyFailure = (normalizedEmail: string): Promise<void> =>
	refundSharedRateLimit(otpAddressBudgetKey({ normalizedEmail, budget: 'verify_failure' }));

/** Drop the budgets of addresses whose account is going away, inside the
 * caller's transaction. */
export const deleteOtpAddressBudgets = async ({
	q,
	normalizedEmails
}: {
	q: TxQuery;
	normalizedEmails: string[];
}): Promise<void> => {
	const keys = normalizedEmails.flatMap((normalizedEmail) =>
		BUDGETS.map((budget) => otpAddressBudgetKey({ normalizedEmail, budget }))
	);

	await q(`delete from rate_limit_windows where key = any($1::text[])`, [keys]);
};
