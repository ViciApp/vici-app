import {
	LANDING_SEARCH_SCROLL_START,
	nextLandingSearchScroll
} from '#lib/utils/landing-markets.utils.ts';

/**
 * Phones: the Markets search bar hides while the list scrolls down and comes
 * back on a scroll up (`nextLandingSearchScroll`). It stays while `pinned`
 * says so: on wide screens, while the field has focus or holds text.
 */
export class LandingSearchScroll {
	#state = $state(LANDING_SEARCH_SCROLL_START);

	get hidden(): boolean {
		return this.#state.hidden;
	}

	scrolled({ y, pinned }: { y: number; pinned: boolean }): void {
		this.#state = nextLandingSearchScroll({ state: this.#state, y, pinned });
	}

	show(): void {
		this.#state = { ...this.#state, hidden: false, run: 0 };
	}
}
