import { LANDING_DECK_SERIES } from '#lib/constants/landing.constants.ts';
import type { Market } from '#lib/types/market.ts';
import { hasDeckCard, isDeckSeries } from '#lib/utils/landing-deck.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const NOW_MS = 1_800_000_000_000;
const [FIRST] = LANDING_DECK_SERIES;

// Only the fields the deck reads; the rest of `Market` is irrelevant here.
const market = (overrides: Partial<Market>): Market =>
	({
		id: FIRST.seriesId,
		status: 'Open',
		payoffType: 'Binary',
		yesProbability: 0.54,
		noProbability: 0.46,
		...overrides
	}) as Market;

describe('landing-deck.utils', () => {
	describe('isDeckSeries', () => {
		it('is true for every curated series and nothing else', () => {
			for (const { seriesId } of LANDING_DECK_SERIES) {
				assert.equal(isDeckSeries({ seriesId }), true);
			}

			assert.equal(isDeckSeries({ seriesId: 'not-a-deck-series' }), false);
			assert.equal(isDeckSeries({ seriesId: undefined }), false);
		});

		it('reads the deck it is given', () => {
			assert.equal(isDeckSeries({ seriesId: FIRST.seriesId, curated: [] }), false);
		});
	});

	describe('hasDeckCard', () => {
		it('is true for a curated market the deck can show', () => {
			assert.equal(hasDeckCard({ market: market({}), now: NOW_MS }), true);
		});

		it('is false for a market outside the deck', () => {
			assert.equal(
				hasDeckCard({ market: market({}), now: NOW_MS, curated: [{ seriesId: 'other' }] }),
				false
			);
			assert.equal(hasDeckCard({ market: market({}), now: NOW_MS, curated: [] }), false);
		});

		it('is false for a curated market the deck cannot show', () => {
			for (const overrides of [
				{ yesProbability: undefined },
				{ status: 'Resolved' },
				{ payoffType: 'Categorical' },
				{ startDate: BigInt(NOW_MS + 60_000) }
			] as Partial<Market>[]) {
				assert.equal(hasDeckCard({ market: market(overrides), now: NOW_MS }), false);
			}
		});
	});
});
