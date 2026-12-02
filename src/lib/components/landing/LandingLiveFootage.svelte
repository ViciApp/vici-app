<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { MediaQuery } from 'svelte/reactivity';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingLiveFootage } from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { prefersSavedData } from '#lib/utils/save-data.utils.ts';

	/**
	 * Sample footage in a room, in place of the stream an event would have:
	 * generated, silent, looping, labelled as a sample. Nothing loads until
	 * the room is open; it plays only while the event runs and the tab is
	 * visible, and stays on the poster with reduced motion or when the
	 * connection asks to save data. `pinned`: first in the room, edge to edge,
	 * fixed while the room scrolls under it (the phone sheet and the side
	 * panel); otherwise inset in the expanded room's left column. `hidden`
	 * folds it to a slim "Video hidden" bar and unloads the clip.
	 */
	interface Props {
		footage: LandingLiveFootage;
		running: boolean;
		pinned: boolean;
		hidden: boolean;
		onshow: () => void;
		/** A click on the footage expands the room (wide, tall windows only). */
		onexpand?: () => void;
	}

	const { footage, running, pinned, hidden, onshow, onexpand }: Props = $props();

	const reduced = new MediaQuery('(prefers-reduced-motion: reduce)');

	let video = $state<HTMLVideoElement | undefined>(undefined);
	let visible = $state(true);

	$effect(() => {
		const onvisibility = () => (visible = !document.hidden);

		onvisibility();
		document.addEventListener('visibilitychange', onvisibility);

		return () => document.removeEventListener('visibilitychange', onvisibility);
	});

	$effect(() => {
		if (isNullish(video)) {
			return;
		}

		if (running && visible && !reduced.current && !prefersSavedData()) {
			// A refused autoplay leaves the poster, which is the fallback anyway.
			video.play().catch(() => {});
		} else {
			video.pause();
		}
	});
</script>

<div
	class="llv"
	class:is-off={hidden}
	class:is-pinned={pinned}
	data-tid={TestId.LandingLiveFootage}
>
	{#if hidden}
		<span class="llv-off">{t({ locale: $localeStore, key: 'landing.live.video_hidden' })}</span>
		<button class="llv-show" onclick={onshow} type="button">
			{t({ locale: $localeStore, key: 'landing.live.show_video' })}
		</button>
	{:else}
		<video
			bind:this={video}
			aria-label={t({ locale: $localeStore, key: 'landing.live.footage_aria' })}
			disablepictureinpicture
			loop
			muted
			playsinline
			poster={footage.poster}
			preload="none"
		>
			<source src={footage.webm} type="video/webm" />
			<source src={footage.mp4} type="video/mp4" />
		</video>
		{#if nonNullish(onexpand)}
			<!-- The expand button in the control bar is the keyboard path. -->
			<button
				class="llv-zoom"
				aria-label={t({ locale: $localeStore, key: 'landing.live.expand' })}
				onclick={onexpand}
				tabindex="-1"
				type="button"
			></button>
		{/if}
	{/if}
</div>

<style lang="postcss">
	/* Not overflow: hidden with a zero min-height: as a grid item in a
	   scrolling room that collapses the row. */
	.llv {
		position: relative;
		overflow: clip;
		border-radius: 12px;
		background: var(--ink-deep);
		box-shadow: inset 0 0 0 1px var(--lm-line);
	}

	video {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}

	.llv.is-pinned {
		flex: none;
		border-radius: 0;
		box-shadow: none;
	}

	.is-pinned video {
		max-height: 32dvh;
	}

	.llv-zoom {
		display: none;
	}

	.llv.is-off {
		display: flex;
		gap: 10px;
		align-items: center;
		justify-content: space-between;
		padding: 6px 10px 6px 22px;
		border-radius: 0;
		background: var(--lm-pane-a);
		box-shadow: none;
	}

	.llv-off {
		color: var(--lm-quiet);
		font: 400 13px/1 var(--font-display);
	}

	.llv-show {
		position: relative;
		flex: none;
		height: 32px;
		padding: 0 12px;
		border: 0;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		cursor: pointer;
	}

	.llv-show::after {
		content: '';
		position: absolute;
		inset: -6px;
	}

	.llv-show:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	/* The sheet's drag handle sits over the top of the bar. */
	@media (max-width: 900px) {
		.llv.is-off.is-pinned {
			padding-top: 24px;
		}
	}

	@media (min-width: 901px) and (min-height: 721px) {
		.llv-zoom {
			position: absolute;
			inset: 0;
			display: block;
			padding: 0;
			border: 0;
			background: none;
			cursor: zoom-in;
		}
	}

	@media (min-width: 901px) {
		:global(.llr-room.is-expanded) .llv:not(.is-off) {
			flex: none;
			height: clamp(140px, 26vh, 260px);
		}

		:global(.llr-room.is-expanded) video {
			height: 100%;
			aspect-ratio: auto;
		}

		:global(.llr-room.is-expanded) .llv.is-off {
			flex: none;
			padding-left: 14px;
			border-radius: 12px;
		}
	}

	/* A short desktop window: the expanded room has no room for the footage,
	   so it goes, and the "Video hidden" bar with it. */
	@media (min-width: 901px) and (max-height: 720px) {
		:global(.llr-room.is-expanded) .llv {
			display: none;
		}
	}
</style>
