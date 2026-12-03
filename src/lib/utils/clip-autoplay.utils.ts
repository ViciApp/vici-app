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
	#wanted = false;
	#destroyed = false;
	#unlisten: (() => void) | undefined;

	constructor({ media, listen }: { media: AutoplayClipMedia; listen: AutoplayGestureListen }) {
		this.#media = media;
		this.#listen = listen;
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

	destroy = (): void => {
		this.#destroyed = true;
		this.#stopWaiting();
	};

	#start = (): void => {
		this.#media.play().then(this.#stopWaiting, (err: unknown) => {
			if (isAutoplayRefusal(err)) {
				this.#waitForGesture();
			}
		});
	};

	#onGesture = (): void => {
		if (this.#wanted) {
			this.#start();

			return;
		}

		// The pause right after the start aborts it, so the start can't report
		// that it went through: only a refusal waits for the next gesture.
		this.#stopWaiting();
		this.#media.play().catch((err: unknown) => {
			if (isAutoplayRefusal(err)) {
				this.#waitForGesture();
			}
		});
		this.#media.pause();
	};

	#waitForGesture = (): void => {
		if (this.#destroyed || nonNullish(this.#unlisten)) {
			return;
		}

		this.#unlisten = this.#listen(this.#onGesture);
	};

	#stopWaiting = (): void => {
		this.#unlisten?.();
		this.#unlisten = undefined;
	};
}
