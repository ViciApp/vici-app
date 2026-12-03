import {
	DECK_VERTICAL_FOLLOW,
	deckCardFrame,
	deckCommitThreshold,
	deckStampThreshold,
	resolveDeckRelease
} from '#lib/utils/landing-deck.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const PHONE = { width: 390, height: 760 };
const STILL = { x: 0, y: 0 };

describe('landing-deck.utils', () => {
	describe('pass direction', () => {
		it('passes at the same travel upward as a call sideways', () => {
			const commit = deckCommitThreshold(PHONE.width);
			const short = resolveDeckRelease({
				x: 0,
				rawY: -(commit - 5),
				velocity: STILL,
				viewport: PHONE
			});
			const past = resolveDeckRelease({
				x: 0,
				rawY: -(commit + 5),
				velocity: STILL,
				viewport: PHONE
			});
			const call = resolveDeckRelease({ x: commit + 5, rawY: 0, velocity: STILL, viewport: PHONE });

			assert.equal(short.kind, 'snap');
			assert.equal(past.kind, 'pass');
			assert.equal(call.kind, 'call');
		});

		it('passes on an upward throw that drifts sideways, even past the call threshold', () => {
			const release = resolveDeckRelease({
				x: 140,
				rawY: -400,
				velocity: { x: 500, y: -2000 },
				viewport: PHONE
			});

			assert.deepEqual(release, { kind: 'pass', velocity: -2000 });
		});

		it('passes on a slow upward drag that leans to one side', () => {
			const release = resolveDeckRelease({
				x: -120,
				rawY: -250,
				velocity: STILL,
				viewport: PHONE
			});

			assert.equal(release.kind, 'pass');
		});

		it('calls when the move leans more sideways than upward', () => {
			const release = resolveDeckRelease({
				x: 200,
				rawY: -240,
				velocity: STILL,
				viewport: PHONE
			});

			assert.equal(release.kind, 'call');
			assert.equal(release.kind === 'call' && release.side, 'yes');
		});

		it('fills the pass stamp at the same travel as a call stamp, never downward', () => {
			const travel = deckStampThreshold(PHONE.width) * DECK_VERTICAL_FOLLOW;
			const half = deckCardFrame({ x: 0, y: -travel / 2, flipDeg: 0, viewport: PHONE });
			const full = deckCardFrame({ x: 0, y: -travel, flipDeg: 0, viewport: PHONE });
			const down = deckCardFrame({ x: 0, y: travel, flipDeg: 0, viewport: PHONE });

			assert.equal(half.passOpacity, 0.5);
			assert.equal(full.passOpacity, 1);
			assert.equal(down.passOpacity, 0);
		});

		it('wears the pass stamp alone on a diagonal upward hold', () => {
			const frame = deckCardFrame({ x: 140, y: -75, flipDeg: 0, viewport: PHONE });

			assert.deepEqual(
				[frame.yesOpacity, frame.noOpacity, frame.passOpacity, frame.arm, frame.progress],
				[0, 0, 1, undefined, 0]
			);
		});

		it('keeps the call stamp when the hold leans more sideways than upward', () => {
			const frame = deckCardFrame({ x: 120, y: -30, flipDeg: 0, viewport: PHONE });

			assert.equal(frame.passOpacity, 0);
			assert.ok(frame.yesOpacity > 0);
		});
	});
});
