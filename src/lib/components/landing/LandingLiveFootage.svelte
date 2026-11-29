<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import { MediaQuery } from 'svelte/reactivity';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingLiveFootage } from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * Sample footage at the top of a room, in place of the stream an event
	 * would have: generated, silent, looping, labelled as a sample. Nothing
	 * loads until the room is open; it plays only while the event runs and
	 * the tab is visible, and stays on the poster with reduced motion or
	 * when the connection asks to save data.
	 */
	interface Props {
		footage: LandingLiveFootage;
		running: boolean;
	}

	const { footage, running }: Props = $props();

	const reduced = new MediaQuery('(prefers-reduced-motion: reduce)');

	let video = $state<HTMLVideoElement | undefined>(undefined);
	let visible = $state(true);

	const saveData = (): boolean => {
		const { connection } = navigator as Navigator & {
			connection?: { saveData?: boolean; effectiveType?: string };
		};

		return connection?.saveData === true || /(^|-)2g$/.test(connection?.effectiveType ?? '');
	};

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

		if (running && visible && !reduced.current && !saveData()) {
			// A refused autoplay leaves the poster, which is the fallback anyway.
			video.play().catch(() => {});
		} else {
			video.pause();
		}
	});
</script>

<div class="llv">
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
	<span class="llv-label">{t({ locale: $localeStore, key: 'landing.live.footage_label' })}</span>
	<span class="llv-muted" aria-hidden="true">
		<svg
			fill="none"
			height="14"
			stroke="currentColor"
			stroke-linecap="round"
			stroke-linejoin="round"
			stroke-width="1.5"
			viewBox="0 0 16 16"
			width="14"
		>
			<path d="M2.5 6.2h2.3L8 3.6v8.8L4.8 9.8H2.5z" />
			<path d="M10.8 6.3l3 3.4M13.8 6.3l-3 3.4" />
		</svg>
	</span>
</div>

<style lang="postcss">
	/* Not overflow: hidden with a zero min-height: as a grid item in a
	   scrolling room that collapses the row. */
	.llv {
		position: relative;
		overflow: clip;
		border-radius: 16px;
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

	.llv-label,
	.llv-muted {
		position: absolute;
		top: 10px;
		background: color-mix(in srgb, var(--ink-deep) 72%, transparent);
		color: var(--parchment);
	}

	.llv-label {
		left: 10px;
		padding: 5px 8px;
		border-radius: 8px;
		font: 600 12px/1 var(--font-display);
	}

	.llv-muted {
		right: 10px;
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
	}

	@media (min-width: 901px) {
		:global(.llr-room.is-expanded) .llv {
			flex: none;
			height: clamp(140px, 26vh, 260px);
		}

		:global(.llr-room.is-expanded) video {
			height: 100%;
			aspect-ratio: auto;
		}
	}

	@media (min-width: 901px) and (max-height: 720px) {
		:global(.llr-room.is-expanded) .llv {
			display: none;
		}
	}
</style>
