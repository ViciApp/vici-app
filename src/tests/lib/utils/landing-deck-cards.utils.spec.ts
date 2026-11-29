import { LANDING_DECK_SERIES } from '#lib/constants/landing.constants.ts';
import { hasDeckCard } from '#lib/utils/landing-deck.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('landing-deck.utils', () => {
	describe('hasDeckCard', () => {
		it('is true for every curated series and nothing else', () => {
			for (const { seriesId } of LANDING_DECK_SERIES) {
				assert.equal(hasDeckCard({ seriesId }), true);
			}

			assert.equal(hasDeckCard({ seriesId: 'not-a-deck-series' }), false);
			assert.equal(hasDeckCard({ seriesId: undefined }), false);
		});

		it('reads the deck it is given', () => {
			const [first] = LANDING_DECK_SERIES;

			assert.equal(hasDeckCard({ seriesId: first.seriesId, curated: [] }), false);
		});
	});
});
