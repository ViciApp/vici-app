<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import { onMount } from 'svelte';

	interface Props {
		/** The cover has lifted: what waits for it (the deck's introduction) can start. */
		onlift?: () => void;
	}

	const { onlift = () => {} }: Props = $props();

	/**
	 * The title cover of a first visit in the tab. The app shell draws and runs
	 * it from the first paint (`landing-cover-shell.utils`), before this code
	 * has loaded; mounting here only plays it when the shell did not (a visit
	 * that reached `/` inside the app) and hands the page its lift. Any tap or
	 * key skips it; reduced motion fades it instead of the pass.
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

		// The deck's own still is painted by the second frame: the shell's goes.
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => cover.dropStill());
		});

		const unsubscribe = cover.onLift(onlift);

		// Leaving the landing mid-cover takes the cover with it.
		return () => {
			cancelAnimationFrame(frame);
			unsubscribe();
			cover.stop();
		};
	});
</script>
