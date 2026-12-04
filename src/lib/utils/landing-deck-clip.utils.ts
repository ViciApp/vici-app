import { LANDING_DECK_CLIP_END_SLACK_MS } from '#lib/constants/landing.constants.ts';
import type { LandingDeckCard } from '#lib/types/landing.ts';
import type { DeckItem } from '#lib/utils/landing-deck-table.utils.ts';
import { hasDeckFilm } from '#lib/utils/landing-deck.utils.ts';
import { isNullish } from '@dfinity/utils';

/**
 * Whether a clip's whole file is in: what the browser holds reaches the end.
 * Before its length is known (`NaN`) or for a stream (`Infinity`) it never is.
 */
export const isDeckClipLoaded = ({
	buffered,
	duration
}: Pick<HTMLMediaElement, 'buffered' | 'duration'>): boolean =>
	buffered.length > 0 &&
	Number.isFinite(duration) &&
	buffered.end(buffered.length - 1) * 1000 >= duration * 1000 - LANDING_DECK_CLIP_END_SLACK_MS;

/**
 * Whether the top card's clip no longer needs the network, so the card
 * underneath may load its own. A top card with no film, or no top card,
 * holds nothing back.
 */
export const isTopClipLoaded = ({
	items,
	loaded,
	card
}: {
	items: readonly DeckItem[];
	/** Series whose clip no longer needs the network. */
	loaded: ReadonlySet<string>;
	card: (seriesId: string) => LandingDeckCard | undefined;
}): boolean => {
	const top = items.find(({ place }) => place === 'top');

	if (isNullish(top)) {
		return true;
	}

	const entry = card(top.seriesId)?.entry;

	return isNullish(entry) || !hasDeckFilm(entry) || loaded.has(top.seriesId);
};
