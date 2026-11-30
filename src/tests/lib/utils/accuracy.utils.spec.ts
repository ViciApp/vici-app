import { EMPTY_VALUE } from '#lib/constants/app.constants.ts';
import { displayAccuracyPct } from '#lib/utils/accuracy.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('displayAccuracyPct', () => {
	it('shows the empty value when nothing has settled yet', () => {
		assert.equal(
			displayAccuracyPct({ accuracy: 47.5, settledCount: 0, initialized: true }),
			EMPTY_VALUE
		);
	});

	it('shows the real figure once a call has settled', () => {
		assert.equal(
			displayAccuracyPct({ accuracy: 47.5, settledCount: 4, initialized: true }),
			'47.5'
		);
	});

	it('keeps the stored figure while the history is still loading', () => {
		assert.equal(displayAccuracyPct({ accuracy: 62, settledCount: 0, initialized: false }), '62.0');
	});
});
