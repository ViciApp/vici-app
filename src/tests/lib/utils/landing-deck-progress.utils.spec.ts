import { deckProgress } from '#lib/utils/landing-deck.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('landing-deck.utils', () => {
	describe('deckProgress', () => {
		it('counts the card in hand, passes included, out of three', () => {
			assert.deepEqual(deckProgress({ dealt: 0, calls: 0 }), {
				key: 'landing.deck.progress',
				params: { current: 1, total: 3 }
			});
			assert.deepEqual(deckProgress({ dealt: 2, calls: 0 }), {
				key: 'landing.deck.progress',
				params: { current: 3, total: 3 }
			});
		});

		it('then counts the calls made', () => {
			assert.deepEqual(deckProgress({ dealt: 3, calls: 0 }), { key: 'landing.deck.progress_none' });
			assert.deepEqual(deckProgress({ dealt: 3, calls: 1 }), {
				key: 'landing.deck.progress_done_one',
				params: { count: 1 }
			});
			assert.deepEqual(deckProgress({ dealt: 5, calls: 4 }), {
				key: 'landing.deck.progress_done',
				params: { count: 4 }
			});
		});
	});
});
