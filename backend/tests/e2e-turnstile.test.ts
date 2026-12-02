// The E2E stack's Turnstile stand-in: tokens carry their own outcome, and the
// API's real verdict logic runs on them.

import { afterEach, describe, expect, test } from 'bun:test';
import { E2E_TURNSTILE_CONFIG, e2eSiteverify, e2eTurnstileToken } from '../e2e/turnstile';
import { setTurnstileSeam, verifyTurnstileToken } from '../src/lib/turnstile';

const ACTION = 'email_code';

describe('E2E Turnstile seam', () => {
	let restore: (() => void) | undefined;

	afterEach(() => {
		restore?.();
		restore = undefined;
	});

	const verify = (token: string) => {
		restore = setTurnstileSeam({ config: E2E_TURNSTILE_CONFIG, call: e2eSiteverify });

		return verifyTurnstileToken({ token, ip: null, action: ACTION });
	};

	test.each([
		['pass', 'passed'],
		['fail', 'failed'],
		['unavailable', 'unavailable']
	] as const)('a %s token is %s', async (mode, verdict) => {
		expect(await verify(e2eTurnstileToken({ mode, action: ACTION }))).toBe(verdict);
	});

	test('a pass token minted for another action fails', async () => {
		expect(await verify(e2eTurnstileToken({ mode: 'pass', action: 'handle_check' }))).toBe(
			'failed'
		);
	});

	test.each([[''], ['not-an-e2e-token'], ['e2e-turnstile:maybe:email_code']])(
		'refuses %p',
		async (token) => {
			expect(await verify(token)).toBe('failed');
		}
	);
});
