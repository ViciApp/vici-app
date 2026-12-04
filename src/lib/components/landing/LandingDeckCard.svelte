<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { untrack, type ComponentProps, type Snippet } from 'svelte';
	import LandingDeckArt from '#lib/components/landing/LandingDeckArt.svelte';
	import LandingDeckCardBack from '#lib/components/landing/LandingDeckCardBack.svelte';
	import LandingDeckCardFront from '#lib/components/landing/LandingDeckCardFront.svelte';
	import LandingDeckHand from '#lib/components/landing/LandingDeckHand.svelte';
	import LandingDeckStamps from '#lib/components/landing/LandingDeckStamps.svelte';
	import { LANDING_EASE_OUT } from '#lib/constants/landing-page.constants.ts';
	import { LANDING_DECK_CLIP_WARM_TIMEOUT_MS } from '#lib/constants/landing.constants.ts';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { DAY_IN_MS } from '#lib/constants/time.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { marketDisplay } from '#lib/stores/market-translations.store.ts';
	import type { LandingDeckCard } from '#lib/types/landing.ts';
	import { onIdleOutsideGesture } from '#lib/utils/async.utils.ts';
	import type {
		DeckCardFace,
		DeckPointerRelease,
		LandingDeckCardMotion
	} from '#lib/utils/landing-deck-motion.utils.ts';
	import type {
		DeckArm,
		DeckCardFrame,
		DeckTrend,
		DeckViewport
	} from '#lib/utils/landing-deck.utils.ts';
	import { formatPriceMove24h, priceMove24h } from '#lib/utils/market-price-move.utils.ts';

	interface Props {
		card: LandingDeckCard;
		motion: LandingDeckCardMotion;
		/** `under` waits beneath the top card, `top` takes input, `out` is leaving with its stamp. */
		place: 'under' | 'top' | 'out';
		viewport: DeckViewport;
		reducedMotion: boolean;
		/** Transform the card rises from when it becomes the top card. */
		enterFrom?: string;
		/** The first card of the visit: it settles in. */
		first?: boolean;
		/** Whether the footage may be a clip at all (off for data saver and reduced motion). */
		clip?: boolean;
		/** The top card's clip no longer needs the network: only then may this one, underneath, load its own. */
		clipAboveLoaded?: boolean;
		playing?: boolean;
		hand?: ComponentProps<typeof LandingDeckHand>['phase'];
		/** Reduced-motion introduction: both stamps shown at once, nothing moves. */
		posed?: boolean;
		backChart?: Snippet<[{ seriesId: string }]>;
		/** "Challenge a friend" on the back; the row is left out without it. */
		onchallenge?: () => void;
		onpress?: () => void;
		onrelease?: (release: DeckPointerRelease) => void;
		/** How far the card is toward a stamp, 0 to 1, on every frame it is the top card. */
		onprogress?: (progress: number) => void;
		/** This card's clip no longer needs the network. */
		oncliploaded?: () => void;
	}

	const {
		card,
		motion,
		place,
		viewport,
		reducedMotion,
		enterFrom,
		first = false,
		clip = false,
		clipAboveLoaded = true,
		playing = false,
		hand,
		posed = false,
		backChart,
		onchallenge,
		onpress = () => {},
		onrelease = () => {},
		onprogress = () => {},
		oncliploaded
	}: Props = $props();

	const PROMOTE_MS = 280;
	const POSED_STAMP_OPACITY = 0.9;

	let element = $state<HTMLDivElement>();
	let face = $state<DeckCardFace>(untrack(() => motion.face));
	let arm = $state<DeckArm>();
	let settledIn = $state(false);
	let pointerId: number | undefined;

	// The card underneath loads its clip, paused, once the page is idle: when
	// it comes up the film is already there and plays at once, as the top card's
	// does. Never while a finger is down: a swipe carries no video work. And
	// only behind the top card's clip: on a slow link two films sharing the
	// bandwidth would leave the one on screen on its still.
	let clipWarm = $state(false);

	$effect(() => {
		if (!clip || place !== 'under' || clipWarm || !clipAboveLoaded) {
			return;
		}

		return onIdleOutsideGesture({
			run: () => (clipWarm = true),
			timeout_ms: LANDING_DECK_CLIP_WARM_TIMEOUT_MS
		});
	});

	const display = $derived($marketDisplay(card.market));

	// The deck reads the `1d` history, so its whole window is the last 24 hours.
	const move = $derived(
		nonNullish(card.history)
			? priceMove24h({ ...card.history, windowMs: DAY_IN_MS, currentPercent: card.yesPercent })
			: undefined
	);
	const moveTrend = $derived<DeckTrend>(
		isNullish(move) || move === 0 ? 'flat' : move > 0 ? 'up' : 'down'
	);
	const moveLabel = $derived(
		nonNullish(move) ? formatPriceMove24h({ move, locale: $localeStore }) : undefined
	);

	const hit = $derived(face.exit === 'yes' || face.exit === 'no' ? face.exit : arm);

	const paint = (frame: DeckCardFrame): void => {
		if (isNullish(element)) {
			return;
		}

		const { style } = element;
		style.transform = frame.transform;
		style.setProperty('--deck-yes', String(frame.yesOpacity));
		style.setProperty('--deck-no', String(frame.noOpacity));
		style.setProperty('--deck-pass', String(frame.passOpacity));

		if (frame.arm !== arm) {
			({ arm } = frame);
		}

		if (untrack(() => place) === 'top') {
			onprogress(frame.progress);
		}
	};

	// Compared by identity: the deck hands a card a fresh item each time it
	// moves (under, top, out), and wiring the motion again on each of those
	// would stop the springs of the card it has just thrown.
	const wiredMotion = $derived(motion);

	$effect(() => {
		const current = wiredMotion;
		current.onFace = (next) => (face = next);
		current.onFrame = paint;

		return () => {
			current.onFace = undefined;
			current.onFrame = undefined;
			current.stop();
		};
	});

	// Becoming the top card: rise from the resting size underneath to full
	// size. The inline transform takes over from the stylesheet's, which
	// only places a card that is still underneath.
	$effect(() => {
		if (place !== 'top' || isNullish(element)) {
			return;
		}

		const node = element;

		untrack(() => {
			node.style.transform = 'translate3d(0,0,0)';

			if (!reducedMotion && nonNullish(enterFrom)) {
				node.animate([{ transform: enterFrom }, { transform: 'translate3d(0,0,0) scale(1)' }], {
					duration: PROMOTE_MS,
					easing: LANDING_EASE_OUT
				});
			}

			if (!first) {
				return;
			}

			// Two frames: the zoomed-in start has to paint before it can ease out.
			requestAnimationFrame(() => requestAnimationFrame(() => (settledIn = true)));
		});
	});

	$effect(() => {
		if (isNullish(element)) {
			return;
		}

		if (posed) {
			element.style.setProperty('--deck-yes', String(POSED_STAMP_OPACITY));
			element.style.setProperty('--deck-no', String(POSED_STAMP_OPACITY));

			return;
		}

		untrack(() => {
			if (place !== 'under') {
				motion.draw();
			}
		});
	});

	const noGesture = (target: EventTarget | null): boolean =>
		target instanceof Element && nonNullish(target.closest('[data-landing-deck-no-gesture]'));

	const point = ({ clientX, clientY }: PointerEvent) => ({
		x: clientX,
		y: clientY,
		at_ms: performance.now()
	});

	const onpointerdown = (event: PointerEvent): void => {
		if (place !== 'top' || nonNullish(pointerId) || noGesture(event.target)) {
			return;
		}

		if (event.pointerType === 'mouse' && event.button !== 0) {
			return;
		}

		onpress();
		({ pointerId } = event);
		// A card caught while it is still rising is caught where it is.
		element?.getAnimations().forEach((animation) => animation.cancel());
		motion.press(point(event));
		element?.setPointerCapture(event.pointerId);
	};

	const onpointermove = (event: PointerEvent): void => {
		if (event.pointerId === pointerId) {
			motion.drag(point(event));
		}
	};

	const onpointerup = (event: PointerEvent): void => {
		if (event.pointerId !== pointerId) {
			return;
		}

		pointerId = undefined;

		const release = motion.release();

		if (nonNullish(release)) {
			onrelease(release);
		}
	};
</script>

<!-- The drag is a pointer shortcut. Every action it performs has a real
     control: the deck's Yes / No / Pass buttons and the flip buttons on
     each face. -->
<div
	bind:this={element}
	class="landing-deck-card"
	class:is-back={face.back}
	class:is-first={first}
	class:is-flip3d={face.flip3d}
	class:is-grab={face.held}
	class:is-in={settledIn}
	class:is-out={place === 'out'}
	class:is-top={place === 'top'}
	class:is-under={place === 'under'}
	aria-hidden={place !== 'top'}
	data-landing-deck-card={card.entry.seriesId}
	data-tid={place === 'top' ? TestId.LandingDeckCard : undefined}
	inert={place !== 'top'}
	onpointercancel={onpointerup}
	{onpointerdown}
	{onpointermove}
	{onpointerup}
	role="presentation"
>
	<LandingDeckArt
		clip={clip && (place !== 'under' || clipWarm)}
		entry={card.entry}
		onloaded={oncliploaded}
		playing={playing && place === 'top'}
		priority={first}
		{viewport}
	/>
	<div class="veil" data-landing-deck-veil></div>
	<div class="shade"></div>

	<LandingDeckCardFront
		{card}
		covered={face.back}
		{moveLabel}
		onflip={() => motion.toggleFlip()}
		title={display.title}
		trend={moveTrend}
	/>

	<LandingDeckCardBack
		{backChart}
		{card}
		{onchallenge}
		onflip={() => motion.toggleFlip()}
		resolution={display.resolution}
		shown={face.back && place === 'top'}
		title={display.title}
	/>

	<LandingDeckStamps {hit} noEarns={card.noEarns} yesEarns={card.yesEarns} />

	{#if nonNullish(hand)}
		<LandingDeckHand phase={hand} />
	{/if}
</div>

<style lang="postcss">
	.landing-deck-card {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--film-bg);
		color: var(--film-fg);
		cursor: grab;
		touch-action: none;
		transform-origin: 50% 60%;
		user-select: none;
		will-change: transform;
	}

	.is-grab {
		cursor: grabbing;
	}

	.is-top {
		z-index: 2;
	}

	.is-out {
		z-index: 3;
		pointer-events: none;
	}

	/* A card underneath is placed by the deck (it follows the top card's
	   progress); once it is on top its own inline transform takes over. */
	.is-under {
		z-index: 1;
		pointer-events: none;
		transform: var(--deck-under-transform);
	}

	.veil,
	.shade {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.veil {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--film-bg) 50%, transparent) 0%,
			transparent 24%,
			transparent 38%,
			color-mix(in srgb, var(--film-bg) 88%, transparent) 76%,
			color-mix(in srgb, var(--film-bg) 98%, transparent) 100%
		);
	}

	.shade {
		background: var(--film-bg);
		opacity: 0;
		transition: opacity 240ms var(--deck-ease);
	}

	.is-under .shade {
		opacity: var(--deck-under-shade);
		transition: none;
	}

	/* 3D turn: the veil belongs to the front face. */
	.is-flip3d.is-back .veil {
		visibility: hidden;
	}

	@media (prefers-reduced-motion: reduce) {
		.shade {
			transition: none;
		}

		/* Nothing is thrown: a called card fades where it stands. */
		.is-out {
			opacity: 0;
			transition: opacity 240ms ease;
		}
	}
</style>
