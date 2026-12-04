<script lang="ts" module>
	// Where each clip was, by its file, when it went away: the first card
	// takes over from its stand-in mid-clip and carries on from the same frame
	// instead of starting the film again.
	const leftClips: Record<string, { time: number; left_ms: number }> = {};
</script>

<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { MediaQuery } from 'svelte/reactivity';
	import {
		LANDING_DECK_CLIP_HANDOFF_MS,
		LANDING_DECK_CLIP_TYPE_MP4,
		LANDING_DECK_CLIP_TYPE_WEBM
	} from '#lib/constants/landing.constants.ts';
	import { landingClaimStore } from '#lib/stores/landing-claim.store.ts';
	import type { LandingDeckFilm } from '#lib/types/landing.ts';
	import { isDeckClipLoaded } from '#lib/utils/landing-deck-clip.utils.ts';
	import {
		deckFilmCut,
		deckSeamStops,
		focusY,
		type DeckViewport
	} from '#lib/utils/landing-deck.utils.ts';

	interface Props {
		entry: LandingDeckFilm;
		viewport: DeckViewport;
		/** Mount the clip over the still. The deck turns it on for the top card, and for the card under it once the page is idle. */
		clip?: boolean;
		playing?: boolean;
		/** The still is the first thing the visitor sees: fetch it ahead of everything else. */
		priority?: boolean;
		/** The clip no longer needs the network: its whole file is in, the browser stopped loading it, or it failed. */
		onloaded?: () => void;
	}

	const {
		entry,
		viewport,
		clip = false,
		playing = false,
		priority = false,
		onloaded = () => {}
	}: Props = $props();

	// Fold, unfold or rotate: the cut follows the window, upright or wide.
	const { cut, focus } = $derived(deckFilmCut({ entry, viewport }));

	const seamBackground = $derived.by(() => {
		if (isNullish(entry.seam)) {
			return;
		}

		const tone = (alpha: number): string =>
			`color-mix(in srgb, var(--film-bg) ${Math.round(alpha * 100)}%, transparent)`;
		const stops = deckSeamStops({
			viewport,
			aspectRatio: cut.aspectRatio,
			focus: focusY(focus),
			seam: entry.seam
		});
		const solid = stops[stops.length - 1].alpha;

		return `linear-gradient(180deg, ${stops
			.map(({ alpha, offsetPx }) => `${tone(alpha)} ${offsetPx}px`)
			.join(', ')}, ${tone(solid)} 100%)`;
	});

	// On a phone the clip rests while the claim capsule's scrim blurs it.
	const touch = new MediaQuery('(pointer: coarse)');
	const resting = $derived(touch.current && $landingClaimStore.open);

	let video = $state<HTMLVideoElement>();
	// The clip that failed to load, so a rotation to the other cut tries again.
	let failedClip = $state<string>();
	const showClip = $derived(clip && failedClip !== cut.clipMp4);

	$effect(() => {
		if (isNullish(video)) {
			return;
		}

		if (!playing || resting) {
			video.pause();

			return;
		}

		// Autoplay can be refused (data saver, low power): the still stays.
		video.play().catch(() => {});
	});

	// Taken when this clip mounts, applied once it knows its length.
	let resumeAt: number | undefined;

	const resume = (): void => {
		if (nonNullish(video) && nonNullish(resumeAt)) {
			video.currentTime = resumeAt;
		}
	};

	const reportIfLoaded = ({ currentTarget }: Event & { currentTarget: HTMLVideoElement }): void => {
		if (isDeckClipLoaded(currentTarget)) {
			onloaded();
		}
	};

	// Only a clip of the same file that went away in this same update hands
	// over its frame: one left from an earlier visit is stale.
	$effect(() => {
		const element = video;
		const file = cut.clipMp4;

		if (isNullish(element)) {
			return;
		}

		const left = leftClips[file];
		delete leftClips[file];
		resumeAt =
			nonNullish(left) && performance.now() - left.left_ms <= LANDING_DECK_CLIP_HANDOFF_MS
				? left.time
				: undefined;

		return () => {
			leftClips[file] = { time: element.currentTime, left_ms: performance.now() };
		};
	});
</script>

{#key cut}
	<picture>
		<source srcset={cut.stillWebp} type="image/webp" />
		<img
			style:object-position={focus}
			class:settles={!showClip}
			alt=""
			data-landing-deck-still={priority ? '' : undefined}
			decoding={priority ? 'sync' : 'async'}
			draggable="false"
			fetchpriority={priority ? 'high' : 'low'}
			src={cut.stillJpg}
		/>
	</picture>
	{#if showClip}
		<!-- No poster: the still shows through until the clip has a frame, in
		     whichever image format the browser took. -->
		<video
			bind:this={video}
			style:object-position={focus}
			aria-hidden="true"
			disablepictureinpicture
			loop
			muted
			oncanplaythrough={reportIfLoaded}
			onloadedmetadata={resume}
			onprogress={reportIfLoaded}
			onsuspend={onloaded}
			playsinline
			preload="auto"
			tabindex="-1"
		>
			<source src={cut.clipWebm} type={LANDING_DECK_CLIP_TYPE_WEBM} />
			<source
				onerror={() => {
					failedClip = cut.clipMp4;
					onloaded();
				}}
				src={cut.clipMp4}
				type={LANDING_DECK_CLIP_TYPE_MP4}
			/>
		</video>
	{/if}
	{#if nonNullish(seamBackground)}
		<div style:background={seamBackground} class="seam"></div>
	{/if}
{/key}

<style lang="postcss">
	img,
	video,
	.seam {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	img,
	video {
		object-fit: cover;
	}

	video {
		backface-visibility: hidden;
		transform: translateZ(0);
	}

	/* The first card settles in from a slight zoom: its still, when no clip
	   plays over it (the clip itself never zooms). */
	:global(.landing-deck-card.is-first) img.settles {
		transform: scale(1.06);
		transition: transform 1200ms var(--deck-ease);
	}

	:global(.landing-deck-card.is-first.is-in) img.settles {
		transform: none;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.landing-deck-card.is-first) img.settles {
			transform: none;
			transition: none;
		}
	}
</style>
