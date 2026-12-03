/**
 * The title cover's runtime, installed by the app shell's inline script as
 * `window.__viciCover` (see `landing-cover-shell.utils`).
 */
export interface LandingCoverRuntime {
	/** Plays the cover if it has not played in this document; does nothing otherwise. */
	play: () => void;
	/** Calls `lift` when the cover lifts (at once if it already has); returns the unsubscribe. */
	onLift: (lift: () => void) => () => void;
	/** Drops the first card's still the shell put behind the words, once the deck shows its own. */
	dropStill: () => void;
	/**
	 * The deck's first card is up, priced and its still decoded. The cover does
	 * not pass into the card before this (or its cap): it holds on its call.
	 */
	ready: () => void;
	/** Takes the cover down at once, without lifting: the page it covered is gone. */
	stop: () => void;
}
