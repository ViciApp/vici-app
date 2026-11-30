<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { onMount, tick, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import LandingCover from '#lib/components/landing/LandingCover.svelte';
	import LandingDeck from '#lib/components/landing/LandingDeck.svelte';
	import LandingDeckChallengeLine from '#lib/components/landing/LandingDeckChallengeLine.svelte';
	import LandingFooter from '#lib/components/landing/LandingFooter.svelte';
	import LandingHowSheet from '#lib/components/landing/LandingHowSheet.svelte';
	import LandingInfoSheet from '#lib/components/landing/LandingInfoSheet.svelte';
	import LandingMarkets from '#lib/components/landing/LandingMarkets.svelte';
	import LandingNav from '#lib/components/landing/LandingNav.svelte';
	import PriceChart from '#lib/components/market/PriceChart.svelte';
	import { LANDING_MARKETS_PHONE_QUERY } from '#lib/constants/landing-markets.constants.ts';
	import {
		LANDING_COVER_PLAYED_SESSION_KEY,
		LANDING_EASE_OUT,
		LANDING_DECK_SEEN_STORAGE_KEY,
		LANDING_FLOAT_WAIT_MS,
		LANDING_MARKETS_ACK_DELAY_MS,
		LANDING_MARKETS_REVEAL_MS,
		LANDING_MARKETS_RISE_DELAY_MS,
		LANDING_MARKETS_RISE_MS,
		LANDING_MARKETS_RISE_PX,
		LANDING_MARKETS_WARM_TIMEOUT_MS,
		LANDING_SHARE_NUDGE_MS
	} from '#lib/constants/landing-page.constants.ts';
	import { LANDING_DECK_CLIP_RESUME_MS } from '#lib/constants/landing.constants.ts';
	import { landingWaitlistSubmit } from '#lib/services/landing-waitlist.services.ts';
	import { resolveMarketShareSeriesId } from '#lib/services/market-share.services.ts';
	import { landingCallsStore } from '#lib/stores/landing-calls.store.ts';
	import { landingClaimStore } from '#lib/stores/landing-claim.store.ts';
	import { LandingLiveRooms, setLandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingCall } from '#lib/types/landing-call.ts';
	import type { LandingView } from '#lib/types/landing-claim.ts';
	import type { LandingInfoKind, LandingOpening, LandingSheetKind } from '#lib/types/landing.ts';
	import { onIdle } from '#lib/utils/async.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import type { DeckExit } from '#lib/utils/landing-deck-motion.utils.ts';
	import { isDeckSeries } from '#lib/utils/landing-deck.utils.ts';
	import {
		landLandingCard,
		landLandingCardOnPhone,
		liftLandingCard
	} from '#lib/utils/landing-float.utils.ts';
	import { landingCoverPlays } from '#lib/utils/landing-page.utils.ts';
	import { parseLandingLink } from '#lib/utils/landing-share.utils.ts';
	import { prefersReducedMotion } from '#lib/utils/reduced-motion.utils.ts';
	import {
		hasSessionFlag,
		has as hasStored,
		setSessionFlag,
		set as setStored
	} from '#lib/utils/storage.utils.ts';
	import { page } from '$app/state';

	interface Props {
		/**
		 * What the page opens on, decided by a route that resolved it from the
		 * server (a challenge link). When set, nothing is read from the URL: a
		 * `?m=` or any other parameter changes nothing.
		 */
		opening?: LandingOpening;
	}

	const { opening }: Props = $props();

	/**
	 * The signed-out landing page: the card deck first, the Markets view
	 * behind the top bar's switch, and the claim capsule in the bar. After
	 * three calls the last card floats into Markets as its lead. Calls place
	 * no order: they are kept for the claim.
	 */

	// Read once: a visitor who touches the deck mid-visit is not re-introduced
	// to it, and one who has not is not cut short.
	const attract = !hasStored({ key: LANDING_DECK_SEEN_STORAGE_KEY });

	// Decided before the first frame, so the first card never shows uncovered.
	const coverPlays = landingCoverPlays({
		search: page.url.search,
		linked: nonNullish(untrack(() => opening)),
		played: hasSessionFlag({ key: LANDING_COVER_PLAYED_SESSION_KEY })
	});

	if (coverPlays) {
		setSessionFlag({ key: LANDING_COVER_PLAYED_SESSION_KEY });
	}

	let covered = $state(coverPlays);

	let root = $state<HTMLDivElement>();
	let marketsLayer = $state<HTMLDivElement>();
	let view = $state<LandingView>('cards');
	// The deck starts once the page knows which card leads (a `?m=` link).
	let deckReady = $state(false);
	let deckEmpty = $state(false);
	let leadSeriesId = $state<string>();
	// Markets mounts in the background once the page is idle after the cover,
	// so it is ready when a card floats in. Never inside a gesture: mounting
	// renders every market and starts its reads, which stalls a card mid-swipe.
	let marketsMounted = $state(false);
	// Pointers down on the page right now: a mount due while any is held waits.
	// Plain bookkeeping, read only inside handlers: nothing renders from it.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const heldPointers = new Set<number>();
	let warmPending = false;
	let focusSeriesId = $state<string>();
	let focusDetail = $state(false);
	let arrival = $state<'holding' | 'revealing' | undefined>(undefined);
	let shared = $state(false);
	let sheet = $state<LandingSheetKind>();
	// The information sheet last opened: it keeps its content while it slides away.
	let info = $state<LandingInfoKind>('contact');
	// The deck is done and Markets is about to rise: the card under the passed
	// one takes no input in between.
	let deckHandedOver = $state(false);

	const phone = new MediaQuery(LANDING_MARKETS_PHONE_QUERY);

	// Leaving the cards rests the deck at once; coming back, it wakes (its clip
	// plays, its keys answer) only once Markets has faded out, so no film starts
	// under the fade.
	let deckClipHeld = $state(false);

	$effect(() => {
		if (view !== 'cards') {
			deckClipHeld = true;

			return;
		}

		const timer = setTimeout(() => (deckClipHeld = false), LANDING_DECK_CLIP_RESUME_MS);

		return () => clearTimeout(timer);
	});

	// The live replays run only while Markets is on screen.
	const liveRooms = setLandingLiveRooms(
		new LandingLiveRooms({ onclaim: (ack) => landingClaimStore.open({ source: 'markets', ack }) })
	);

	$effect(() => (view === 'markets' ? liveRooms.start() : undefined));

	let sharedTimer: ReturnType<typeof setTimeout> | undefined;
	let ackTimer: ReturnType<typeof setTimeout> | undefined;
	let revealTimer: ReturnType<typeof setTimeout> | undefined;
	let riseTimer: ReturnType<typeof setTimeout> | undefined;

	const challenge = $derived(opening?.challenge);

	// A link names a market (`?m=`): one the deck has a card for leads the
	// deck; any other opens Markets on its detail. A link can also open
	// Markets (`?view=markets`). A market link that resolves to nothing
	// (malformed, or a market that is gone) opens Markets too: the visitor
	// followed a link to a market, so the markets are the nearest thing to it.
	//
	// `?claim=1` opens the capsule: the app sends a signed-out visitor here
	// for every call and every invite. A call made there is already in the
	// calls store, so the capsule names it when it is for the linked market.
	const openLink = async (): Promise<void> => {
		const { market, marketMalformed, view: linkView, claim } = parseLandingLink(page.url.search);
		const seriesId = isNullish(market) ? undefined : await resolveMarketShareSeriesId(market.param);
		const deckCard = isDeckSeries({ seriesId });

		leadSeriesId = deckCard ? seriesId : undefined;
		deckReady = true;

		// Markets opens the detail only for a market it lists, one that can be
		// called: a closed or settled one leaves Markets on its own lead.
		if (nonNullish(seriesId) && !deckCard) {
			void openMarkets({ seriesId, detail: true });
		} else if (
			linkView === 'markets' ||
			marketMalformed ||
			(nonNullish(market) && isNullish(seriesId))
		) {
			void openMarkets({ seriesId });
		}

		if (claim) {
			const last = $landingCallsStore.at(-1);

			landingClaimStore.open({
				source: 'link',
				ack: nonNullish(last) && last.seriesId === seriesId ? callAck(last) : undefined
			});
		}
	};

	onMount(() => {
		// The deck reads its lead once, when it starts: so does the page. An
		// opening decided by the route wins, and then nothing is read from the URL.
		const lead = untrack(() => opening);

		if (nonNullish(lead)) {
			({ leadSeriesId } = lead);
			deckReady = true;
		} else {
			void openLink();
		}

		return () => {
			clearTimeout(sharedTimer);
			clearTimeout(ackTimer);
			clearTimeout(revealTimer);
			clearTimeout(riseTimer);
		};
	});

	// Markets shows its lead once its markets have loaded; a lifted card holds
	// until then, for a moment at most.
	const whenLeadArt = async (): Promise<Element | undefined> => {
		const deadline_ms = performance.now() + LANDING_FLOAT_WAIT_MS;

		for (;;) {
			await tick();
			await new Promise(requestAnimationFrame);

			const art = marketsLayer?.querySelector('[data-landing-markets-lead-art]');

			if (nonNullish(art) || performance.now() > deadline_ms) {
				return art ?? undefined;
			}
		}
	};

	// On a phone the card lands on the lead's picture alone: Markets holds
	// the rest back, then brings it in under the card as it lands.
	const landOnPhone = async (card: HTMLElement): Promise<void> => {
		clearTimeout(revealTimer);
		arrival = 'holding';

		await landLandingCardOnPhone({ card, target: await whenLeadArt() });

		arrival = 'revealing';
		revealTimer = setTimeout(() => (arrival = undefined), LANDING_MARKETS_REVEAL_MS);
	};

	const openMarkets = async ({
		seriesId,
		source,
		detail = false
	}: {
		seriesId?: string;
		source?: HTMLElement | null;
		/** Open the market's detail too, not only make it the lead. */
		detail?: boolean;
	} = {}): Promise<void> => {
		const card =
			nonNullish(source) && nonNullish(root) && !prefersReducedMotion()
				? liftLandingCard({ source, layer: root })
				: undefined;

		marketsMounted = true;
		focusSeriesId = seriesId ?? focusSeriesId;
		focusDetail = detail;
		view = 'markets';

		if (isNullish(card)) {
			return;
		}

		if (phone.current) {
			await landOnPhone(card);

			return;
		}

		landLandingCard({ card, target: await whenLeadArt() });
	};

	const onView = (next: LandingView): void => {
		if (next === view) {
			return;
		}

		// The visitor's own switch wins over a rise still pending after a pass.
		clearTimeout(riseTimer);
		deckHandedOver = false;

		if (next === 'cards') {
			view = 'cards';

			return;
		}

		// The card on screen floats into Markets; the deck keeps its own.
		const top = root?.querySelector<HTMLElement>('[data-landing-deck-card]:not([inert])');

		void openMarkets({ seriesId: top?.dataset.landingDeckCard, source: top });
	};

	const warmMarkets = (): void => {
		if (heldPointers.size > 0) {
			warmPending = true;

			return;
		}

		warmPending = false;
		marketsMounted = true;
	};

	$effect(() => {
		if (covered || !deckReady || marketsMounted) {
			return;
		}

		return onIdle({ run: warmMarkets, timeout_ms: LANDING_MARKETS_WARM_TIMEOUT_MS });
	});

	const holdPointer = ({ pointerId }: PointerEvent): void => {
		heldPointers.add(pointerId);
	};

	const releasePointer = ({ pointerId }: PointerEvent): void => {
		heldPointers.delete(pointerId);

		if (warmPending && heldPointers.size === 0) {
			onIdle({ run: warmMarkets, timeout_ms: LANDING_MARKETS_WARM_TIMEOUT_MS });
		}
	};

	// A passed card has flown off: Markets rises in after it, with no card.
	const riseIntoMarkets = (): void => {
		deckHandedOver = false;

		if (view !== 'cards') {
			return;
		}

		void openMarkets();

		if (!prefersReducedMotion()) {
			marketsLayer?.animate(
				[
					{ transform: `translate3d(0, ${LANDING_MARKETS_RISE_PX}px, 0)`, opacity: 0 },
					{ transform: 'none', opacity: 1 }
				],
				{ duration: LANDING_MARKETS_RISE_MS, easing: LANDING_EASE_OUT }
			);
		}
	};

	const onDeckDone = ({ seriesId, exit }: { seriesId: string; exit: DeckExit }): void => {
		if (exit === 'pass') {
			deckHandedOver = true;
			riseTimer = setTimeout(
				riseIntoMarkets,
				prefersReducedMotion() ? 0 : LANDING_MARKETS_RISE_DELAY_MS
			);

			return;
		}

		void openMarkets({
			seriesId,
			source: root?.querySelector<HTMLElement>(`[data-landing-deck-card="${CSS.escape(seriesId)}"]`)
		});
	};

	// A link's market that cannot be a card leads Markets instead.
	const onDeckEmpty = (): void => {
		deckEmpty = true;
		void openMarkets({ seriesId: leadSeriesId });
	};

	// The capsule's line naming a call.
	const callAck = ({ side, pricePercent }: LandingCall): string =>
		t({
			locale: $localeStore,
			key: side === 'yes' ? 'landing.page.ack_yes' : 'landing.page.ack_no',
			params: { pct: pricePercent }
		});

	/** The call is kept and the claim capsule opens on it: the signed-out funnel. */
	const keepAndClaim = (call: LandingCall): void => {
		landingCallsStore.add(call);

		const ack = callAck(call);

		clearTimeout(ackTimer);
		ackTimer = setTimeout(
			() => landingClaimStore.open({ source: 'call', ack }),
			LANDING_MARKETS_ACK_DELAY_MS
		);
	};

	// Markets is look-only: calls open with the waitlist, so a Yes / No there
	// records nothing and opens the claim saying so.
	const onMarketsCall = (): void => {
		clearTimeout(ackTimer);
		ackTimer = setTimeout(
			() =>
				landingClaimStore.open({
					source: 'markets',
					ack: t({ locale: $localeStore, key: 'landing.markets.waitlist' })
				}),
			LANDING_MARKETS_ACK_DELAY_MS
		);
	};

	// A signed-out visitor has no call on the server to challenge from yet: the
	// handle comes first.
	const onChallenge = (): void =>
		landingClaimStore.open({
			source: 'call',
			ack: t({ locale: $localeStore, key: 'landing.page.challenge_ack' })
		});

	// The answer to a challenge goes straight to the claim, with the call kept
	// for it; every other card plays on as the deck does.
	const onDeckCall = (call: LandingCall): void => {
		if (nonNullish(challenge) && call.seriesId === leadSeriesId) {
			keepAndClaim(call);

			return;
		}

		landingCallsStore.add(call);
	};

	const onMarketsClose = (): void => {
		if (!deckEmpty) {
			onView('cards');
		}
	};

	const openSheet = (kind: LandingSheetKind): void => {
		if (kind !== 'how') {
			info = kind;
		}

		sheet = kind;
	};

	const closeSheet = (): void => {
		sheet = undefined;
	};

	const onShare = (): void => {
		shared = true;
		clearTimeout(sharedTimer);
		sharedTimer = setTimeout(() => (shared = false), LANDING_SHARE_NUDGE_MS);
	};
</script>

<svelte:window
	onpointercancelcapture={releasePointer}
	onpointerdowncapture={holdPointer}
	onpointerupcapture={releasePointer}
/>

<div bind:this={root} style:--lp-out={LANDING_EASE_OUT} class="lp">
	<h1 class="sr-only">{t({ locale: $localeStore, key: 'landing.page.heading' })}</h1>

	<!-- Under the title cover the bar can be neither focused nor pressed. -->
	<div class="lp-top" inert={covered}>
		<LandingNav
			canSwitch={!deckEmpty}
			nudge={shared ? t({ locale: $localeStore, key: 'landing.nav.shared' }) : undefined}
			onview={onView}
			submit={landingWaitlistSubmit}
			{view}
		/>
	</div>

	<main>
		{#if deckReady && !deckEmpty}
			<LandingDeck
				active={view === 'cards' && !deckHandedOver && !deckClipHeld}
				{attract}
				held={covered}
				{leadSeriesId}
				oncall={onDeckCall}
				onchallenge={onChallenge}
				ondone={onDeckDone}
				onempty={onDeckEmpty}
				onengage={() => setStored({ key: LANDING_DECK_SEEN_STORAGE_KEY, value: true })}
			>
				{#snippet backChart({ seriesId })}
					<PriceChart {seriesId} variant="card" />
				{/snippet}
			</LandingDeck>
		{/if}

		{#if nonNullish(challenge)}
			<LandingDeckChallengeLine active={view === 'cards'} {challenge} />
		{/if}

		{#if coverPlays}
			<LandingCover onlift={() => (covered = false)} />
		{/if}

		<div
			bind:this={marketsLayer}
			class="lp-markets"
			class:is-on={view === 'markets'}
			inert={view !== 'markets'}
		>
			{#if marketsMounted}
				<LandingMarkets
					{arrival}
					calls={$landingCallsStore}
					{focusDetail}
					{focusSeriesId}
					oncall={onMarketsCall}
					onchallenge={onChallenge}
					onclose={onMarketsClose}
					onshare={onShare}
				>
					{#snippet footer()}
						<LandingFooter
							oncards={deckEmpty ? undefined : () => onView('cards')}
							onclaim={() => landingClaimStore.open({ source: 'footer' })}
							onsheet={openSheet}
						/>
					{/snippet}
				</LandingMarkets>
			{/if}
		</div>
	</main>

	<LandingHowSheet
		isOpen={sheet === 'how'}
		onClose={closeSheet}
		oninfo={openSheet}
		onmarkets={() => {
			closeSheet();
			onView('markets');
		}}
	/>
	<LandingInfoSheet isOpen={sheet === info} kind={info} onClose={closeSheet} />
</div>

<style lang="postcss">
	.lp {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: var(--ink);
		color: var(--parchment);
		color-scheme: dark;
		/* The landing stays dark whatever the app theme: the shared pieces
		   it hosts (the price chart) read these theme tokens. */
		--text-base: var(--parchment);
		--bg-base: var(--ink);
		--color-success: var(--yes);
		--color-destructive: var(--no);
	}

	.lp-top {
		display: contents;
	}

	.lp-markets {
		/* Markets moves on the landing's ease-out. */
		--ease-vici: var(--lp-out);
		position: fixed;
		inset: 0;
		z-index: 20;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 200ms var(--lp-out),
			visibility 0s linear 200ms;
	}

	.lp-markets.is-on {
		opacity: 1;
		visibility: visible;
		transition: opacity 260ms var(--lp-out);
	}

	@media (prefers-reduced-motion: reduce) {
		.lp-markets,
		.lp-markets.is-on {
			transition: opacity 160ms ease;
		}
	}
</style>
