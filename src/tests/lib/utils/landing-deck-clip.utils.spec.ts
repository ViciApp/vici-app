import type { LandingDeckCard } from '#lib/types/landing.ts';
import { isDeckClipLoaded, isTopClipLoaded } from '#lib/utils/landing-deck-clip.utils.ts';
import type { DeckItem } from '#lib/utils/landing-deck-table.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('isDeckClipLoaded', () => {
	const ranges = (...ends: number[]): TimeRanges => ({
		length: ends.length,
		start: () => 0,
		end: (index: number) => ends[index]
	});

	it('is in once the last buffered range reaches the end, within a frame', () => {
		assert.equal(isDeckClipLoaded({ buffered: ranges(8), duration: 8 }), true);
		assert.equal(isDeckClipLoaded({ buffered: ranges(7.97), duration: 8 }), true);
		assert.equal(isDeckClipLoaded({ buffered: ranges(2, 8), duration: 8 }), true);
	});

	it('is not in while part of the file is still to come', () => {
		assert.equal(isDeckClipLoaded({ buffered: ranges(7.5), duration: 8 }), false);
		assert.equal(isDeckClipLoaded({ buffered: ranges(), duration: 8 }), false);
	});

	it('is never in before the length is known, or for a stream', () => {
		assert.equal(isDeckClipLoaded({ buffered: ranges(), duration: Number.NaN }), false);
		assert.equal(
			isDeckClipLoaded({ buffered: ranges(8), duration: Number.POSITIVE_INFINITY }),
			false
		);
	});
});

describe('isTopClipLoaded', () => {
	const item = ({ seriesId, place }: Pick<DeckItem, 'seriesId' | 'place'>): DeckItem =>
		({ key: 0, seriesId, place, first: false }) as unknown as DeckItem;
	const film = { entry: { seriesId: 'film', media: 'gta' } } as unknown as LandingDeckCard;
	const art = { entry: { seriesId: 'art' } } as unknown as LandingDeckCard;
	const cards: Record<string, LandingDeckCard> = { film, art };
	const card = (seriesId: string): LandingDeckCard | undefined => cards[seriesId];

	it('holds the card underneath back until the top film is in', () => {
		const items = [
			item({ seriesId: 'film', place: 'top' }),
			item({ seriesId: 'art', place: 'under' })
		];

		assert.equal(isTopClipLoaded({ items, loaded: new Set(), card }), false);
		assert.equal(isTopClipLoaded({ items, loaded: new Set(['film']), card }), true);
	});

	it('holds nothing back without a top card or when the top card has no film', () => {
		assert.equal(isTopClipLoaded({ items: [], loaded: new Set(), card }), true);
		assert.equal(
			isTopClipLoaded({
				items: [item({ seriesId: 'art', place: 'top' })],
				loaded: new Set(),
				card
			}),
			true
		);
	});
});
