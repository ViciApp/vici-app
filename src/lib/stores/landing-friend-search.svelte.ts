import { LANDING_FRIEND_GUESS } from '#lib/constants/landing-sample-friends.constants.ts';
import {
	isLandingFriendSearchSure,
	landingFriendSearch,
	type LandingFriendSearch
} from '#lib/utils/landing-sample-friends.utils.ts';
import { isNullish } from '@dfinity/utils';

/**
 * The friend a Markets search for "@handle" settles on. A handle typed right
 * (a friend's, or the start of one) applies at once; a guess at a mistyped
 * one, or "nobody", only once typing pauses (`LANDING_FRIEND_GUESS.delayMs`),
 * so the list does not jump between keys. Until then the last result stands.
 */
export class LandingFriendSearchState {
	#current = $state<LandingFriendSearch | undefined>(undefined);
	#timer: ReturnType<typeof setTimeout> | undefined;

	/** `undefined` for a search that is not "@…", or while the first guess waits. */
	get current(): LandingFriendSearch | undefined {
		return this.#current;
	}

	/** The handle typed after "@", without it; `undefined` when the search has none. */
	typed(handle: string | undefined): void {
		this.stop();

		const next = isNullish(handle) ? undefined : landingFriendSearch(handle);

		if (isNullish(next) || isLandingFriendSearchSure(next)) {
			this.#current = next;

			return;
		}

		this.#timer = setTimeout(() => (this.#current = next), LANDING_FRIEND_GUESS.delayMs);
	}

	stop(): void {
		clearTimeout(this.#timer);
	}
}
