<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { onMount } from 'svelte';
	import Logo from '#lib/components/layout/Logo.svelte';
	import {
		LANDING_COVER_CALL_AT_MS,
		LANDING_COVER_END_AT_MS,
		LANDING_COVER_REDUCED_FADE_AT_MS,
		LANDING_COVER_REVEAL_AT_MS,
		LANDING_COVER_SETTLE_MS,
		LANDING_COVER_SKIP_FADE_MS,
		LANDING_COVER_THROUGH_AT_MS,
		LANDING_COVER_THROUGH_ORIGIN_Y
	} from '#lib/constants/landing-page.constants.ts';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { splitLandingCoverWord } from '#lib/utils/landing-page.utils.ts';
	import { prefersReducedMotion } from '#lib/utils/reduced-motion.utils.ts';

	interface Props {
		/** The cover has lifted: what waits for it (the deck's introduction) can start. */
		onlift?: () => void;
	}

	const { onlift = () => {} }: Props = $props();

	/**
	 * The title cover of a first visit in the tab: a black screen whose large
	 * words are see-through (the deck's first card plays behind them), the
	 * question, then the answer, then the viewer passes through the answer's
	 * marked letter into the card. Any tap or key skips it; reduced motion
	 * fades it instead of the pass.
	 *
	 * While it is up, `<html data-landing-cover>` tells the page what to keep
	 * back: `[data-landing-cover-wait]` (the bar, the deck's controls and
	 * lines) stays hidden until the cover is gone, and the first card's text
	 * (`[data-landing-deck-text]`, `[data-landing-deck-veil]`) until it
	 * reveals. `end` is the short settle after, while they come in.
	 */
	type Phase = 'ask' | 'call' | 'through' | 'reveal' | 'fade' | 'end' | 'gone';

	let phase = $state<Phase>('ask');
	let answer = $state<HTMLParagraphElement>();
	let letter = $state<HTMLSpanElement>();
	let origin = $state<string>();

	let timers: ReturnType<typeof setTimeout>[] = [];

	const ask = $derived(t({ locale: $localeStore, key: 'landing.cover.ask' }));
	const word = $derived(
		splitLandingCoverWord(t({ locale: $localeStore, key: 'landing.cover.call' }))
	);

	// What the page reads: the card's text comes back on `reveal`, everything
	// else on `end`.
	const pagePhase = $derived(
		phase === 'gone' ? undefined : phase === 'end' ? 'end' : phase === 'reveal' ? 'reveal' : 'cover'
	);

	const at = ({ ms, run }: { ms: number; run: () => void }): void => {
		timers.push(setTimeout(run, ms));
	};

	const clearTimers = (): void => {
		timers.forEach(clearTimeout);
		timers = [];
	};

	const end = (): void => {
		if (phase === 'end' || phase === 'gone') {
			return;
		}

		clearTimers();
		phase = 'end';
		onlift();
		at({ ms: LANDING_COVER_SETTLE_MS, run: () => (phase = 'gone') });
	};

	const skip = (): void => {
		if (phase === 'fade' || phase === 'end' || phase === 'gone') {
			return;
		}

		clearTimers();
		phase = 'fade';
		at({ ms: LANDING_COVER_SKIP_FADE_MS, run: end });
	};

	// The pass is centred on the marked letter, read where it was laid out.
	const passThrough = (): void => {
		const box = answer?.getBoundingClientRect();
		const mark = letter?.getBoundingClientRect();

		if (nonNullish(box) && nonNullish(mark) && mark.width > 0) {
			origin = `${mark.left + mark.width / 2 - box.left}px ${mark.top + mark.height * LANDING_COVER_THROUGH_ORIGIN_Y - box.top}px`;
		}

		phase = 'through';
	};

	const covering = $derived(phase !== 'end' && phase !== 'gone');

	const onpointerdowncapture = (event: PointerEvent): void => {
		if (!covering) {
			return;
		}

		event.preventDefault();
		skip();
	};

	// Keys skip the cover and go no further: the deck's shortcuts wait, and
	// Tab, Space or an arrow neither moves focus nor scrolls behind it. A key
	// with a modifier keeps its browser shortcut.
	const onkeydowncapture = (event: KeyboardEvent): void => {
		if (!covering) {
			return;
		}

		if (!event.altKey && !event.ctrlKey && !event.metaKey) {
			event.preventDefault();
		}

		event.stopPropagation();
		skip();
	};

	onMount(() => {
		at({ ms: LANDING_COVER_CALL_AT_MS, run: () => (phase = 'call') });

		if (prefersReducedMotion()) {
			at({ ms: LANDING_COVER_REDUCED_FADE_AT_MS, run: skip });
		} else {
			at({ ms: LANDING_COVER_THROUGH_AT_MS, run: passThrough });
			at({ ms: LANDING_COVER_REVEAL_AT_MS, run: () => (phase = 'reveal') });
			at({ ms: LANDING_COVER_END_AT_MS, run: end });
		}

		return clearTimers;
	});

	$effect(() => {
		if (isNullish(pagePhase)) {
			return;
		}

		const root = document.documentElement;
		root.dataset.landingCover = pagePhase;

		return () => {
			delete root.dataset.landingCover;
		};
	});
</script>

<svelte:window {onkeydowncapture} {onpointerdowncapture} />

{#if covering}
	<div
		class="wash"
		class:is-fade={phase === 'fade'}
		class:is-out={phase === 'through' || phase === 'reveal'}
		aria-hidden="true"
	></div>
	<div
		class="cover"
		class:is-ask={phase === 'ask'}
		class:is-call={phase === 'call' || phase === 'through' || phase === 'reveal'}
		class:is-fade={phase === 'fade'}
		class:is-out={phase === 'through' || phase === 'reveal'}
		aria-hidden="true"
		data-tid={TestId.LandingCover}
	>
		<p class="ask">{ask}</p>
		<p bind:this={answer} style:transform-origin={origin} class="call">
			{word.before}<span bind:this={letter}>{word.through}</span>{word.after}
		</p>
	</div>
	<div class="sign" class:is-on={phase === 'call'} aria-hidden="true">
		<Logo plain size="lg" tone="parchment" />
		<span>{t({ locale: $localeStore, key: 'landing.cover.tagline' })}</span>
	</div>
{/if}

<style lang="postcss">
	/* A light wash over the film, under the cover: it only shows inside the
	   letters and lifts the dark parts of the picture so the words read. */
	.wash {
		position: fixed;
		inset: 0;
		z-index: 79;
		background: rgba(255, 250, 240, 0.26);
		pointer-events: none;
	}

	.wash.is-out {
		opacity: 0;
		transition: opacity 900ms ease 400ms;
	}

	.wash.is-fade {
		opacity: 0;
		transition: opacity 200ms ease;
	}

	.cover {
		position: fixed;
		inset: 0;
		z-index: 80;
		display: grid;
		place-items: center;
		overflow: hidden;
		padding-bottom: 22vh;
		/* Pure black and white: multiplied over the page, black hides it and
		   white lets it through untouched. */
		background: #000;
		color: #fff;
		cursor: pointer;
		mix-blend-mode: multiply;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}

	/* Tracking no tighter than -0.02em: see-through letters must not touch. */
	.cover p {
		grid-area: 1 / 1;
		margin: 0;
		font: 800 min(19vw, 30vh) / 0.86 var(--font-headline);
		letter-spacing: -0.02em;
		text-align: center;
		white-space: nowrap;
		opacity: 0;
		transition: opacity 280ms ease;
	}

	/* The question carries its own line break. */
	.cover .ask {
		white-space: pre;
	}

	.cover .call {
		font-size: min(23vw, 44vh);
		will-change: transform;
	}

	.cover.is-ask .ask {
		opacity: 1;
	}

	/* The question leaves before the answer arrives: no double exposure. */
	.cover.is-call .call {
		opacity: 1;
		transition: opacity 420ms ease 300ms;
	}

	.cover.is-out .call {
		transform: scale(70);
		transition: transform 1600ms cubic-bezier(0.6, 0, 0.8, 0.2);
	}

	.cover.is-out {
		opacity: 0;
		transition: opacity 420ms ease 1150ms;
	}

	.cover.is-fade {
		opacity: 0;
		transition: opacity 200ms ease;
	}

	.sign {
		position: fixed;
		right: clamp(16px, 3vw, 32px);
		bottom: calc(max(7vh, 28px) + env(safe-area-inset-bottom, 0px));
		left: clamp(16px, 3vw, 32px);
		z-index: 81;
		display: grid;
		justify-items: center;
		gap: 8px;
		margin: 0;
		color: var(--parchment);
		font: 600 clamp(12px, 1.2vw, 15px) / 1.3 var(--font-display);
		text-align: center;
		opacity: 0;
		pointer-events: none;
		transition: opacity 120ms ease;
	}

	.sign.is-on {
		opacity: 1;
		transition: opacity 240ms ease 120ms;
	}

	/* What the page keeps back while the cover is up. */
	:global(html[data-landing-cover='cover'] [data-landing-cover-wait]),
	:global(html[data-landing-cover='reveal'] [data-landing-cover-wait]) {
		opacity: 0;
	}

	:global(html[data-landing-cover='end'] [data-landing-cover-wait]) {
		transition: opacity 320ms ease;
	}

	/* The first card shows only its film under the cover: its text and the
	   shade under the text fade and rise in as the cover clears. */
	:global(
		html[data-landing-cover='cover'] :is([data-landing-deck-text], [data-landing-deck-veil])
	) {
		opacity: 0 !important;
	}

	:global(html[data-landing-cover='cover'] [data-landing-deck-text]) {
		translate: 0 10px;
	}

	:global(
		html:is([data-landing-cover='reveal'], [data-landing-cover='end'])
			:is([data-landing-deck-text], [data-landing-deck-veil])
	) {
		transition:
			opacity 420ms ease,
			translate 520ms cubic-bezier(0.23, 1, 0.32, 1) !important;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(html[data-landing-cover='cover'] [data-landing-deck-text]) {
			translate: none;
		}
	}
</style>
