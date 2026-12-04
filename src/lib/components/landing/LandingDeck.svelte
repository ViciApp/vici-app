<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { onMount, untrack, type ComponentProps, type Snippet } from 'svelte';
	import LandingDeckArt from '#lib/components/landing/LandingDeckArt.svelte';
	import LandingDeckBar from '#lib/components/landing/LandingDeckBar.svelte';
	import LandingDeckCard from '#lib/components/landing/LandingDeckCard.svelte';
	import LandingDeckLines from '#lib/components/landing/LandingDeckLines.svelte';
	import {
		LANDING_DECK_ATTRACT_AFTER_COVER_MS,
		LANDING_DECK_ATTRACT_DROP_PX,
		LANDING_DECK_ATTRACT_RESUME_MS,
		LANDING_DECK_ATTRACT_START_MS,
		LANDING_DECK_CARDS_TO_DONE,
		LANDING_DECK_CLAIM_DELAY_MS,
		LANDING_DECK_EXIT_MS,
		LANDING_DECK_NUDGE_EVERY_MS,
		LANDING_DECK_NUDGE_IDLE_MS,
		LANDING_DECK_NUDGE_PX,
		LANDING_DECK_NUDGE_RETURN_MS,
		LANDING_DECK_RETURNING_HINT_MS,
		LANDING_DECK_SERIES,
		LANDING_DECK_STATUS_MS
	} from '#lib/constants/landing.constants.ts';
	import { LandingDeckFeed } from '#lib/stores/landing-deck-feed.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingDeckCall, LandingDeckSide } from '#lib/types/landing.ts';
	import { haptic } from '#lib/utils/haptics.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import {
		LandingDeckCardMotion,
		LandingDeckClipRest,
		type DeckExit,
		type DeckPointerRelease
	} from '#lib/utils/landing-deck-motion.utils.ts';
	import { LandingDeckTable, type DeckItem } from '#lib/utils/landing-deck-table.utils.ts';
	import {
		deckAttractAmplitude,
		deckShortcut,
		deckSidePercent,
		deckUnderFrame,
		landingDeckSeries,
		type DeckShortcut,
		type DeckViewport
	} from '#lib/utils/landing-deck.utils.ts';
	import { prefersReducedMotion } from '#lib/utils/reduced-motion.utils.ts';
	import { prefersSavedData } from '#lib/utils/save-data.utils.ts';

	interface Props {
		/** First visit: introduce the gesture before handing the card over. */
		attract?: boolean;
		/**
		 * Something lies over the deck (the title cover). The introduction, or a
		 * returning visitor's hint, waits until it lifts; the film plays on.
		 */
		held?: boolean;
		/**
		 * The deck is the view in front. When another view covers it, pass
		 * `false`: the clip rests and the keyboard shortcuts stand down.
		 */
		active?: boolean;
		/** Price chart for the back of a card; the slot stays empty without it. */
		backChart?: Snippet<[{ seriesId: string }]>;
		oncall?: (call: LandingDeckCall) => void;
		/**
		 * The call that completes the deck. When set, that card is not thrown:
		 * it holds where the visitor left it for the duration of this call, as
		 * `[data-landing-deck-card="<seriesId>"]`, so the page can copy it and
		 * carry the copy into its next view. The deck drops its own on the
		 * next frame. In a copy, the picture is the card's `picture`, `video`
		 * and `[data-landing-deck-art]` children and `[data-landing-deck-veil]`
		 * is the shade over it; every other child is the card's text.
		 */
		ondone?: (last: { seriesId: string; exit: DeckExit }) => void;
		/** "Challenge a friend" on a card's back, for that card's series; no row without it. */
		onchallenge?: (seriesId: string) => void;
		/** The claim, offered once the deck is complete. Without it no claim is shown. */
		onclaim?: () => void;
		/** The visitor's first input while the introduction is showing. */
		onengage?: () => void;
		/**
		 * Every series was read and none can be shown, or a refresh took the
		 * last showable card off a deck already in play.
		 */
		onempty?: () => void;
		/**
		 * A series to open on, ahead of the curated ones (which follow, none
		 * twice). It need not be one of them: without footage it shows the
		 * market's own artwork. Leading with a series skips the introduction.
		 */
		leadSeriesId?: string;
	}

	const {
		attract = true,
		held = false,
		active = true,
		backChart,
		oncall = () => {},
		ondone,
		onchallenge,
		onclaim,
		onengage = () => {},
		onempty = () => {},
		leadSeriesId
	}: Props = $props();

	const reducedMotion = $derived(prefersReducedMotion());

	let innerWidth = $state(0);
	let innerHeight = $state(0);
	const viewport = $derived<DeckViewport>({ width: innerWidth, height: innerHeight });
	// The card's motion asks every frame. The bound size follows the window's
	// resize events; reading `window.innerWidth` instead forces a style and
	// layout pass whenever the page is dirty, such as Markets showing while
	// a card still moves.
	const readViewport = (): DeckViewport =>
		innerWidth > 0 ? viewport : { width: window.innerWidth, height: window.innerHeight };

	// Read when the deck starts: the page decides the lead before mounting it.
	const series = $derived(landingDeckSeries({ curated: LANDING_DECK_SERIES, leadSeriesId }));
	const feed = $derived(new LandingDeckFeed(series));
	// A visitor who followed a link to one question came for that question.
	const introduce = $derived(attract && isNullish(leadSeriesId));

	let stage = $state<HTMLDivElement>();
	let items = $state.raw<readonly DeckItem[]>([]);
	let started = $state(false);
	let calls = $state.raw<LandingDeckCall[]>([]);
	let passes = $state(0);
	// Cards called or passed: both count towards the move into Markets.
	const dealt = $derived(calls.length + passes);
	let hint = $state(false);
	let status = $state<string>();
	let hand = $state<ComponentProps<typeof LandingDeckCard>['hand']>();
	let posed = $state(false);
	let clipAllowed = $state(false);
	let clipResting = $state(false);

	let underProgress = 0;
	let demo = false;
	let lastInput_ms = 0;
	let demoTimers: ReturnType<typeof setTimeout>[] = [];
	let statusTimer: ReturnType<typeof setTimeout> | undefined;
	let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
	// What follows the deal, run once nothing lies over the deck.
	let onUncover: (() => void) | undefined;
	// Read once: a deck mounted under the cover times its introduction from the
	// cover, even when the cover lifts before the first card is up.
	const attract_ms = untrack(() => held)
		? LANDING_DECK_ATTRACT_AFTER_COVER_MS
		: LANDING_DECK_ATTRACT_START_MS;

	const table = new LandingDeckTable({
		onchange: (next) => (items = next),
		newMotion: () => {
			const motion = new LandingDeckCardMotion({
				viewport: readViewport,
				reducedMotion: () => reducedMotion
			});

			motion.onArm = (arm) => {
				if (nonNullish(arm)) {
					haptic('light-tap');
				}
			};

			return motion;
		}
	});

	const topItem = (): DeckItem | undefined => table.top;

	const setUnderProgress = (progress: number): void => {
		underProgress = progress;

		const { transform, shade } = deckUnderFrame(progress);
		stage?.style.setProperty('--deck-under-transform', transform);
		stage?.style.setProperty('--deck-under-shade', String(shade));
	};

	/** The card underneath becomes the top card and a fresh one is laid under it. */
	const promote = (leaving?: DeckItem): void => {
		table.promote({
			cards: feed.cards,
			leaving,
			enterFrom: deckUnderFrame(underProgress).transform
		});
		setUnderProgress(0);
	};

	/** A refresh can take cards off the table, and empty it. */
	const reconcile = (cards: typeof feed.cards): void => {
		if (table.reconcile(cards)) {
			clearDemoTimers();
			demo = false;
			hand = undefined;
			onempty();
		}
	};

	const say = (line: string): void => {
		hint = false;
		status = line;
		clearTimeout(statusTimer);
		statusTimer = setTimeout(() => (status = undefined), LANDING_DECK_STATUS_MS);
	};

	const armNudge = (): void => {
		clearTimeout(nudgeTimer);

		if (calls.length > 0 || reducedMotion) {
			return;
		}

		nudgeTimer = setTimeout(() => {
			const motion = topItem()?.motion;
			const idle = performance.now() - lastInput_ms > LANDING_DECK_NUDGE_IDLE_MS;

			if (nonNullish(motion) && active && idle && !motion.face.held) {
				motion.lean({ x: LANDING_DECK_NUDGE_PX, y: 0, response: 0.7, damping: 0.9 });
				setTimeout(() => motion.lean({ x: 0, y: 0, response: 0.6 }), LANDING_DECK_NUDGE_RETURN_MS);
			}

			armNudge();
		}, LANDING_DECK_NUDGE_EVERY_MS);
	};

	const clearDemoTimers = (): void => {
		demoTimers.forEach(clearTimeout);
		demoTimers = [];
	};

	const later = ({ run, ms }: { run: () => void; ms: number }): void => {
		demoTimers.push(setTimeout(run, ms));
	};

	const liftHand = (): void => {
		if (isNullish(hand)) {
			return;
		}

		hand = 'leaving';
		setTimeout(() => {
			if (hand === 'leaving') {
				hand = undefined;
			}
		}, 300);
	};

	// The introduction: a hand rocks the first card right to a full Yes
	// stamp, left to a full No stamp, then sets it down. It never calls.
	const rock = (): void => {
		const motion = topItem()?.motion;

		if (isNullish(motion) || !demo) {
			return;
		}

		const amplitude = deckAttractAmplitude(window.innerWidth);

		hand = 'arriving';
		later({ run: () => (hand = 'pressing'), ms: 520 });
		later({
			run: () => motion.lean({ x: amplitude, y: LANDING_DECK_ATTRACT_DROP_PX, response: 0.85 }),
			ms: 760
		});
		later({
			run: () => motion.lean({ x: -amplitude, y: LANDING_DECK_ATTRACT_DROP_PX, response: 1 }),
			ms: 2250
		});
		later({ run: () => motion.lean({ x: 0, y: 0, response: 0.8 }), ms: 3900 });
		later({
			run: () => {
				liftHand();
				hint = true;
			},
			ms: 4700
		});
	};

	/** Any input from the visitor ends the introduction, wherever it is. */
	const takeover = (): void => {
		lastInput_ms = performance.now();
		hint = false;
		liftHand();

		if (posed) {
			posed = false;
			onengage();
		}

		if (!demo) {
			return;
		}

		demo = false;
		clearDemoTimers();
		onengage();
		armNudge();
	};

	// What follows the deal: the introduction after `attract_ms`, or, for a
	// returning visitor, a short hint and the idle nudge.
	const begin = (): void => {
		if (introduce && !reducedMotion) {
			demo = true;
			later({ run: rock, ms: attract_ms });

			return;
		}

		if (introduce) {
			posed = true;
			hand = 'still';
			hint = true;

			return;
		}

		if (!reducedMotion) {
			hint = true;
			setTimeout(() => (hint = false), LANDING_DECK_RETURNING_HINT_MS);
		}

		armNudge();
	};

	const start = (): void => {
		if (!table.deal({ cards: feed.cards, enterFrom: deckUnderFrame(underProgress).transform })) {
			return;
		}

		started = true;
		setUnderProgress(0);

		onUncover = begin;
	};

	const leave = ({
		exit,
		velocity,
		handover = false
	}: {
		exit: DeckExit;
		velocity?: number;
		handover?: boolean;
	}): DeckItem | undefined => {
		const item = topItem();

		if (isNullish(item) || item.motion.gone) {
			return;
		}

		item.motion.exit({ exit, velocity, fly: !handover });
		clipRest.restThroughExit();
		promote(item);

		if (handover) {
			requestAnimationFrame(() => table.drop(item.key));
		} else {
			setTimeout(() => table.drop(item.key), LANDING_DECK_EXIT_MS);
		}

		return item;
	};

	// The deck's last card is dealt with: hand over to the page, or offer the claim.
	const finish = ({ seriesId, exit }: { seriesId: string; exit: DeckExit }): boolean => {
		if (nonNullish(ondone)) {
			hint = false;
			status = undefined;
			ondone({ seriesId, exit });

			return true;
		}

		if (nonNullish(onclaim)) {
			setTimeout(onclaim, LANDING_DECK_CLAIM_DELAY_MS);
		}

		return false;
	};

	const call = ({ side, velocity }: { side: LandingDeckSide; velocity?: number }): void => {
		const card = feed.card(topItem()?.seriesId ?? '');
		const completes = dealt === LANDING_DECK_CARDS_TO_DONE - 1;
		const item = leave({ exit: side, velocity, handover: completes && nonNullish(ondone) });

		if (isNullish(item) || isNullish(card)) {
			return;
		}

		const made: LandingDeckCall = {
			seriesId: card.entry.seriesId,
			side,
			pricePercent: deckSidePercent({ card, side }),
			atMs: Date.now()
		};
		calls = [...calls, made];
		haptic('firm-tap');
		clearTimeout(nudgeTimer);
		oncall(made);

		// No line after a call: the next card is already up, and a line would
		// read as if it were about that card.
		hint = false;
		status = undefined;

		if (completes) {
			finish({ seriesId: made.seriesId, exit: side });
		}
	};

	const pass = (velocity?: number): void => {
		const completes = dealt === LANDING_DECK_CARDS_TO_DONE - 1;
		const item = leave({ exit: 'pass', velocity });

		if (isNullish(item)) {
			return;
		}

		passes += 1;
		haptic('soft-tick');

		if (!completes || !finish({ seriesId: item.seriesId, exit: 'pass' })) {
			say(t({ locale: $localeStore, key: 'landing.deck.passed' }));
		}
	};

	const flip = (): void => {
		const motion = topItem()?.motion;

		if (isNullish(motion) || motion.gone) {
			return;
		}

		motion.toggleFlip();

		if (motion.face.flipped) {
			haptic('light-tap');
		}
	};

	const onrelease = (release: DeckPointerRelease): void => {
		if (release.kind === 'tap') {
			flip();
		} else if (release.kind === 'call') {
			call({ side: release.side, velocity: release.velocity });
		} else if (release.kind === 'pass') {
			pass(release.velocity);
		}
	};

	const SHORTCUTS: Record<DeckShortcut, () => void> = {
		yes: () => call({ side: 'yes' }),
		no: () => call({ side: 'no' }),
		pass: () => pass(),
		flip
	};

	const onkeydown = (event: KeyboardEvent): void => {
		const shortcut = deckShortcut(event);

		if (isNullish(shortcut) || !active || !started) {
			return;
		}

		if (shortcut === 'flip') {
			event.preventDefault();
		}

		takeover();
		SHORTCUTS[shortcut]();
	};

	// A press anywhere rests the clip.
	const clipRest = new LandingDeckClipRest({
		motion: () => topItem()?.motion,
		leaving: () => items.some(({ place }) => place === 'out'),
		onchange: (resting) => (clipResting = resting)
	});

	const onvisibilitychange = (): void => {
		if (document.hidden) {
			clipRest.rest();
		} else {
			clipRest.wake();
		}

		if (!demo) {
			return;
		}

		clearDemoTimers();
		hand = undefined;
		topItem()?.motion.settle();

		if (!document.hidden) {
			later({ run: rock, ms: LANDING_DECK_ATTRACT_RESUME_MS });
		}
	};

	onMount(() => {
		clipAllowed = !reducedMotion && !prefersSavedData();

		setUnderProgress(0);

		const stopFeed = feed.start();

		return () => {
			stopFeed();
			clearDemoTimers();
			[statusTimer, nudgeTimer].forEach(clearTimeout);
			clipRest.stop();
		};
	});

	$effect(() => {
		if (!feed.ready || started) {
			return;
		}

		if (feed.cards.length === 0) {
			untrack(onempty);

			return;
		}

		untrack(start);
	});

	$effect(() => {
		if (started && !held) {
			untrack(() => onUncover?.());
			onUncover = undefined;
		}
	});

	$effect(() => {
		const { cards } = feed;

		// The table is read and rewritten untracked: only the feed reruns this.
		if (started) {
			untrack(() => reconcile(cards));
		}
	});
</script>

<svelte:window {onkeydown} bind:innerWidth bind:innerHeight />
<svelte:document
	onpointercancelcapture={clipRest.wake}
	onpointerdowncapture={clipRest.rest}
	onpointerupcapture={clipRest.wake}
	{onvisibilitychange}
/>

<section
	class="landing-deck"
	aria-label={t({ locale: $localeStore, key: 'landing.deck.region_aria' })}
	inert={!active || held}
>
	<div bind:this={stage} class="stage">
		{#if !started && (!feed.ready || feed.cards.length > 0)}
			<!-- The film is up before the first price is: the first card's
			     footage stands in, playing, until its series has loaded. -->
			<LandingDeckArt
				clip={clipAllowed}
				entry={series[0]}
				playing={active && !clipResting}
				priority
				{viewport}
			/>
		{/if}
		{#each items as item (item.key)}
			{@const card = feed.card(item.seriesId)}
			{#if nonNullish(card)}
				<LandingDeckCard
					{backChart}
					{card}
					clip={clipAllowed}
					enterFrom={item.enterFrom}
					first={item.first}
					hand={item.place === 'top' ? hand : undefined}
					motion={item.motion}
					onchallenge={nonNullish(onchallenge) ? () => onchallenge(item.seriesId) : undefined}
					onpress={takeover}
					onprogress={setUnderProgress}
					{onrelease}
					place={item.place}
					playing={active && !clipResting}
					posed={posed && item.place === 'top'}
					{reducedMotion}
					{viewport}
				/>
			{/if}
		{/each}
	</div>

	{#if started}
		<LandingDeckLines
			claim={nonNullish(onclaim) && dealt >= LANDING_DECK_CARDS_TO_DONE}
			{hint}
			{onclaim}
			{status}
		/>
		<LandingDeckBar
			calls={calls.length}
			{dealt}
			oncall={(side) => {
				takeover();
				call({ side });
			}}
			onpass={() => {
				takeover();
				pass();
			}}
		/>
	{/if}
</section>

<style lang="postcss">
	/* The bands the card's text keeps clear of (--deck-top, --deck-foot and
	   the call bar's) live in landing.css, with their landscape values. */
	.landing-deck {
		--deck-ease: var(--lp-out);
		--deck-pad: clamp(16px, 3vw, 32px);

		position: fixed;
		inset: 0;
		isolation: isolate;
		overflow: hidden;
		background: var(--film-bg);
		color: var(--film-fg);
		color-scheme: dark;
		overscroll-behavior: none;
		touch-action: none;
		-webkit-tap-highlight-color: transparent;
	}

	.stage {
		position: absolute;
		inset: 0;
		z-index: 1;
	}
</style>
