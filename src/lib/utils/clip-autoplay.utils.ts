import { nonNullish } from '@dfinity/utils';

/** What a clip needs to be started and stopped: in the page, its `HTMLVideoElement`. */
export interface AutoplayClipMedia {
	play: () => Promise<void>;
	pause: () => void;
}

/** Listens for the visitor's own gestures and returns the function that stops listening. */
export type AutoplayGestureListen = (onGesture: () => void) => () => void;

const isAutoplayRefusal = (err: unknown): boolean =>
	err instanceof DOMException && err.name === 'NotAllowedError';

/**
 * What the clips of one page share: whether the browser refuses a start no
 * gesture asked for, learned from the first refusal. From then on every clip
 * mounted, also one that should not play yet (the card under the top one),
 * uses the visitor's next gesture to be allowed: a clip that starts only after
 * a card has left, outside any gesture, would be refused again.
 */
export class ClipAutoplayPage {
	#refusing = false;
	readonly #clips = new Set<ClipAutoplay>();

	get refusing(): boolean {
		return this.#refusing;
	}

	join = (clip: ClipAutoplay): void => {
		this.#clips.add(clip);
	};

	leave = (clip: ClipAutoplay): void => {
		this.#clips.delete(clip);
	};

	refused = (): void => {
		if (this.#refusing) {
			return;
		}

		this.#refusing = true;
		this.#clips.forEach((clip) => clip.waitForGesture());
	};
}

/**
 * Plays and pauses a muted inline clip as the page asks. A browser may refuse
 * a start no gesture asked for (iOS in Low Power Mode refuses every one, and
 * the clip would stay on its still): the clip then waits for the visitor's next
 * tap, release or key, where a start is allowed. A start made inside a gesture
 * lets the clip play from then on, so a clip that should be resting just then
 * still starts and pauses at once: its next start goes through without one.
 */
export class ClipAutoplay {
	readonly #media: AutoplayClipMedia;
	readonly #listen: AutoplayGestureListen;
	readonly #page: ClipAutoplayPage;
	#wanted = false;
	#allowed = false;
	#destroyed = false;
	#unlisten: (() => void) | undefined;

	constructor({
		media,
		listen,
		page
	}: {
		media: AutoplayClipMedia;
		listen: AutoplayGestureListen;
		page: ClipAutoplayPage;
	}) {
		this.#media = media;
		this.#listen = listen;
		this.#page = page;

		page.join(this);

		if (page.refusing) {
			this.waitForGesture();
		}
	}

	/** Whether the clip should be playing now. */
	set = (wanted: boolean): void => {
		this.#wanted = wanted;

		if (!wanted) {
			this.#media.pause();

			return;
		}

		this.#start();
	};

	/** Use the visitor's next gesture to start, or to be allowed to start later. */
	waitForGesture = (): void => {
		if (this.#destroyed || this.#allowed || nonNullish(this.#unlisten)) {
			return;
		}

		this.#unlisten = this.#listen(this.#onGesture);
	};

	destroy = (): void => {
		this.#destroyed = true;
		this.#page.leave(this);
		this.#stopWaiting();
	};

	#start = (): void => {
		this.#media.play().then(this.#onAllowed, this.#onFailed);
	};

	#onAllowed = (): void => {
		this.#allowed = true;
		this.#stopWaiting();
	};

	#onFailed = (err: unknown): void => {
		if (!isAutoplayRefusal(err)) {
			return;
		}

		this.#allowed = false;
		this.#page.refused();
		this.waitForGesture();
	};

	#onGesture = (): void => {
		if (this.#wanted) {
			this.#start();

			return;
		}

		// The pause right after the start aborts it, so the start can't report
		// that it went through: only a refusal waits for the next gesture.
		this.#allowed = true;
		this.#stopWaiting();
		this.#media.play().catch(this.#onFailed);
		this.#media.pause();
	};

	#stopWaiting = (): void => {
		this.#unlisten?.();
		this.#unlisten = undefined;
	};
}
