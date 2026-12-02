// The Turnstile stand-in for the E2E stack. The API checks every token through
// the real `verifyTurnstileToken` path, with the siteverify call swapped for
// one that reads the outcome out of the token itself. The browser stub
// (e2e/support/fixtures.ts) and the API helpers mint those tokens, so the
// outcome belongs to the test that minted it: parallel workers never share a
// server-wide mode, and nothing needs resetting between tests.
//
// Only type imports: the Playwright specs import this module too.

import type { TurnstileEnv } from '../src/env';
import type { SiteverifyCall } from '../src/lib/turnstile';

/**
 * What the fake siteverify answers for a token:
 * - pass: a genuine token for the action it was minted for;
 * - fail: Cloudflare refuses it (the API answers 403 `turnstile_failed`);
 * - unavailable: Cloudflare cannot be reached (503 `turnstile_unavailable`).
 */
export const E2E_TURNSTILE_MODES = ['pass', 'fail', 'unavailable'] as const;

export type E2eTurnstileMode = (typeof E2E_TURNSTILE_MODES)[number];

const TOKEN_PREFIX = 'e2e-turnstile';

const TOKEN_SEPARATOR = ':';

/** A token the fake siteverify answers with `mode`, for `action` (a token
 * minted for another action fails, as with Cloudflare). */
export const e2eTurnstileToken = ({
	mode,
	action
}: {
	mode: E2eTurnstileMode;
	action: string;
}): string => [TOKEN_PREFIX, mode, action].join(TOKEN_SEPARATOR);

const isMode = (value: string | undefined): value is E2eTurnstileMode =>
	E2E_TURNSTILE_MODES.some((mode) => mode === value);

/** A secret is "configured", so the API verifies every token instead of
 * skipping the check as it does outside production without one. */
export const E2E_TURNSTILE_CONFIG: TurnstileEnv = {
	enabled: true,
	secretKey: 'e2e-turnstile-secret',
	bypass: false
};

export const e2eSiteverify: SiteverifyCall = ({ token }) => {
	const [prefix, mode, ...action] = token.split(TOKEN_SEPARATOR);

	if (prefix !== TOKEN_PREFIX || !isMode(mode) || mode === 'fail') {
		return Promise.resolve({ success: false });
	}

	if (mode === 'unavailable') {
		return Promise.reject(new Error('e2e: Turnstile is unavailable'));
	}

	return Promise.resolve({ success: true, action: action.join(TOKEN_SEPARATOR) });
};
