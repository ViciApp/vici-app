<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import { onMount } from 'svelte';

	interface Props {
		/** The cover has lifted: what waits for it (the deck's introduction) can start. */
		onlift?: () => void;
		/** The deck has answered with no card to show: nothing to wait for. */
		settled?: boolean;
	}

	const { onlift = () => {}, settled = false }: Props = $props();

	// Polling for the deck's stills stops once there is nothing left to wait
	// for: the cover lifted, or the deck answered with no card.
	let waiting = true;

	$effect(() => {
		if (!settled) {
			return;
		}

		waiting = false;
		window.__viciCover?.dropStill();
		window.__viciCover?.ready();
	});

	/**
	 * The title cover of a first visit in the tab. The app shell draws and runs
	 * it from the first paint (`landing-cover-shell.utils`), before this code
	 * has loaded; mounting here only plays it when the shell did not (a visit
	 * that reached `/` inside the app) and hands the page its lift. Any tap or
	 * key skips it; reduced motion fades it instead of the pass. It passes into
	 * the first card only once the deck has that card up, or at its cap.
	 *
	 * While it is up, `<html data-landing-cover>` tells the page what to keep
	 * back: `[data-landing-cover-wait]` (the bar, the deck's controls and
	 * lines) stays hidden until the cover is gone, and the first card's text
	 * (`[data-landing-deck-text]`, `[data-landing-deck-veil]`) until it
	 * reveals. `end` is the short settle after, while they come in.
	 */
	onMount(() => {
		const cover = window.__viciCover;

		if (isNullish(cover)) {
			onlift();

			return;
		}

		cover.play();

		// The shell's still goes once the deck's own first still is loaded and
		// decoded, whenever the deck mounts; until then it stays behind the words.
		let frame = 0;
		let done = false;

		const lifted = (): boolean => {
			const state = document.documentElement.dataset.landingCover;

			return isNullish(state) || state === 'end';
		};

		const handOver = (): void => {
			if (!waiting || lifted()) {
				return;
			}

			const still = document.querySelector<HTMLImageElement>('[data-landing-deck-still]');

			if (isNullish(still)) {
				frame = requestAnimationFrame(handOver);

				return;
			}

			still
				.decode()
				.then(() => {
					if (!done) {
						cover.dropStill();
					}
				})
				.catch(() => {
					// A still that fails keeps the shell's behind the words.
				});
		};

		handOver();

		// The cover passes into the first card only once that card is up: the
		// deck has its prices and the card's still is decoded.
		let readyFrame = 0;

		const whenCardUp = (): void => {
			if (done || !waiting || lifted()) {
				return;
			}

			const still = document.querySelector<HTMLImageElement>(
				'[data-landing-deck-card] [data-landing-deck-still]'
			);

			if (isNullish(still)) {
				readyFrame = requestAnimationFrame(whenCardUp);

				return;
			}

			// Only a decoded still makes the card ready; one that fails leaves the
			// pass to the cover's cap.
			still
				.decode()
				.then(() => {
					if (!done) {
						cover.ready();
					}
				})
				.catch(() => {});
		};

		whenCardUp();

		const unsubscribe = cover.onLift(onlift);

		// Leaving the landing mid-cover takes the cover with it.
		return () => {
			done = true;
			cancelAnimationFrame(frame);
			cancelAnimationFrame(readyFrame);
			unsubscribe();
			cover.stop();
		};
	});
</script>
