import { MIN_HANDLE_LENGTH } from '#lib/constants/handle.constants.ts';
import type { LandingClaimCheck, LandingClaimNotice } from '#lib/types/landing-claim.ts';
import {
	isLikelyEmail,
	landingClaimLine,
	landingClaimRefusalOf,
	localClaimCheck
} from '#lib/utils/landing-claim.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const NONE: LandingClaimNotice = { kind: 'none' };
const IDLE: LandingClaimCheck = { kind: 'idle' };

const line = (overrides: Partial<Parameters<typeof landingClaimLine>[0]> = {}) =>
	landingClaimLine({
		step: 'handle',
		handle: 'anna',
		check: IDLE,
		notice: NONE,
		...overrides
	});

describe('landingClaimRefusalOf', () => {
	it('keeps the codes the capsule has words for', () => {
		for (const code of [
			'handle_taken',
			'handle_invalid',
			'rate_limited',
			'email_invalid',
			'email_not_accepted',
			'bot_check_failed'
		] as const) {
			assert.equal(landingClaimRefusalOf(code), code);
		}
	});

	it('reads any other code as a generic failure', () => {
		assert.equal(landingClaimRefusalOf('internal'), 'failed');
		assert.equal(landingClaimRefusalOf('unavailable'), 'failed');
		assert.equal(landingClaimRefusalOf('invalid_code'), 'failed');
		assert.equal(landingClaimRefusalOf(''), 'failed');
	});
});

describe('isLikelyEmail', () => {
	it('accepts an address with a dotted domain, surrounding spaces ignored', () => {
		assert.equal(isLikelyEmail('a@b.co'), true);
		assert.equal(isLikelyEmail('  anna@example.com '), true);
	});

	it('refuses what cannot be an address', () => {
		for (const email of ['', 'anna', 'anna@', 'anna@example', 'an na@example.com']) {
			assert.equal(isLikelyEmail(email), false);
		}
	});
});

describe('localClaimCheck', () => {
	it('waits for the network on a well-formed handle', () => {
		assert.deepEqual(localClaimCheck('anna'), { kind: 'checking' });
	});

	it('answers the format rules locally', () => {
		assert.deepEqual(localClaimCheck(''), { kind: 'idle' });
		assert.deepEqual(localClaimCheck('ab'), { kind: 'format', issue: 'too_short' });
		assert.deepEqual(localClaimCheck('Anna'), { kind: 'format', issue: 'invalid' });
		assert.deepEqual(localClaimCheck('admin'), { kind: 'format', issue: 'reserved' });
	});
});

describe('landingClaimLine', () => {
	it('prompts for a handle, or shows the opener line until something is typed', () => {
		assert.deepEqual(line({ handle: '' }), { key: 'landing.claim.intro', tone: 'quiet' });
		assert.deepEqual(line({ handle: '', ack: 'You called Yes.' }), {
			text: 'You called Yes.',
			tone: 'quiet'
		});
	});

	it('follows the live check of the handle', () => {
		assert.deepEqual(line({ check: { kind: 'checking' } }), {
			key: 'landing.claim.checking',
			params: { handle: 'anna' },
			tone: 'quiet'
		});
		assert.equal(line({ check: { kind: 'free' } }).tone, 'yes');
		assert.equal(line({ check: { kind: 'taken' } }).tone, 'no');
		assert.deepEqual(line({ check: { kind: 'failed' } }), {
			key: 'landing.claim.check_failed',
			tone: 'no'
		});
	});

	it('names the minimum length from the app rule', () => {
		assert.deepEqual(line({ handle: 'ab', check: { kind: 'format', issue: 'too_short' } }), {
			key: 'landing.claim.too_short',
			params: { min: MIN_HANDLE_LENGTH },
			tone: 'quiet'
		});
	});

	it('reads a reserved handle as taken', () => {
		assert.deepEqual(line({ check: { kind: 'format', issue: 'reserved' } }), {
			key: 'landing.claim.taken',
			params: { handle: 'anna' },
			tone: 'no'
		});
	});

	it('gives each later step its own prompt', () => {
		assert.deepEqual(line({ step: 'email' }), {
			key: 'landing.claim.email_prompt',
			params: { handle: 'anna' },
			tone: 'quiet'
		});
		assert.deepEqual(line({ step: 'done' }), {
			key: 'landing.claim.done',
			params: { handle: 'anna' },
			tone: 'yes'
		});
	});

	it('lets a notice win over the step line', () => {
		assert.deepEqual(line({ step: 'email', notice: { kind: 'busy' } }), {
			key: 'landing.claim.reserving',
			params: { handle: 'anna' },
			tone: 'quiet'
		});
		assert.deepEqual(
			line({ step: 'email', notice: { kind: 'refused', refusal: 'email_not_accepted' } }),
			{
				key: 'landing.claim.email_not_accepted',
				params: { handle: 'anna' },
				tone: 'no'
			}
		);
		assert.deepEqual(
			line({ step: 'handle', notice: { kind: 'refused', refusal: 'handle_taken' } }),
			{
				key: 'landing.claim.taken_meanwhile',
				params: { handle: 'anna' },
				tone: 'no'
			}
		);
	});

	it('words a generic failure by the step it happened in', () => {
		const failed: LandingClaimNotice = { kind: 'refused', refusal: 'failed' };

		assert.deepEqual(line({ step: 'handle', notice: failed }), {
			key: 'landing.claim.check_failed',
			tone: 'no'
		});
		assert.deepEqual(line({ step: 'email', notice: failed }), {
			key: 'landing.claim.reserve_failed',
			tone: 'no'
		});
	});
});
