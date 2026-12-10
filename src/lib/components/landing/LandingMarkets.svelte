<script lang="ts">
	import { isNullish, nonNullish, notEmptyString } from '@dfinity/utils';
	import { untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import LandingMarketsBoard from '#lib/components/landing/LandingMarketsBoard.svelte';
	import LandingMarketsDetailPanel from '#lib/components/landing/LandingMarketsDetailPanel.svelte';
	import LandingMarketsFilters from '#lib/components/landing/LandingMarketsFilters.svelte';
	import LandingMarketsGround from '#lib/components/landing/LandingMarketsGround.svelte';
	import LandingMarketsList from '#lib/components/landing/LandingMarketsList.svelte';
	import LandingMarketsLoader from '#lib/components/landing/LandingMarketsLoader.svelte';
	import LandingMarketsSearch from '#lib/components/landing/LandingMarketsSearch.svelte';
	import {
		LANDING_MARKETS_LAYOUT_STORAGE_KEY,
		LANDING_MARKETS_LAYOUTS,
		LANDING_MARKETS_PHONE_QUERY,
		LANDING_MOVERS_CANDIDATES,
		LANDING_MOVERS_LIMIT,
		type LandingMarketsLayout
	} from '#lib/constants/landing-markets.constants.ts';
	import {
		classificationMacros,
		MACRO_IDS,
		primaryMacro,
		type MacroId
	} from '#lib/constants/market-taxonomy.constants.ts';
	import { VXP_DEFAULT_CALL_SIZE } from '#lib/constants/vxp-economy.constants.ts';
	import { LandingFriendSearchState } from '#lib/stores/landing-friend-search.svelte.ts';
	import { getLandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { LandingMarketsHold } from '#lib/stores/landing-markets-hold.svelte.ts';
	import { LandingSearchScroll } from '#lib/stores/landing-search-scroll.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { marketLanguagePreference } from '#lib/stores/market-language.store.ts';
	import {
		hydrate as hydrateMarketTranslations,
		marketTranslations
	} from '#lib/stores/market-translations.store.ts';
	import { minuteWhile } from '#lib/stores/minute-while.svelte.ts';
	import type { LandingCall, LandingCallSide } from '#lib/types/landing-call.ts';
	import type {
		LandingFriendCall,
		LandingMarketsCalled,
		LandingMarketsHistory,
		LandingMarketsHistoryRequest,
		LandingMarketsView
	} from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { resolveFlowArtCategory } from '#lib/utils/flow-art.utils.ts';
	import {
		callableMarkets,
		compareBySoonest,
		groupBySettlement,
		matchesSearchQuery,
		pickMovers,
		pickTrendingMarket,
		sidePercents
	} from '#lib/utils/landing-markets.utils.ts';
	import {
		landingFriendCall,
		landingFriendQuery,
		landingFriendSearchHandle,
		landingFriendSearchKeeps
	} from '#lib/utils/landing-sample-friends.utils.ts';
	import { priceMove24h } from '#lib/utils/market-price-move.utils.ts';
	import { categoryLabel } from '#lib/utils/market-tags.utils.ts';
	import { marketDisplayText } from '#lib/utils/market-translation.utils.ts';
	import { get as getStored, set as setStored } from '#lib/utils/storage.utils.ts';
	import { vxpNetWin } from '#lib/utils/vxp-economy.utils.ts';

	/**
	 * The landing Markets view: every open market on real data, for a
	 * signed-out visitor. Both layouts open on the same top sections: the
	 * most traded market as the lead ("Trending") and "Moving now". The
	 * front page (the only layout on phones) then lists the markets in
	 * sections by when they settle; the table (the default on wide screens)
	 * lists them soonest first. Every market opens in one detail container:
	 * the panel beside the list on wide screens (always there in the table,
	 * opened and closed on the front page) and a bottom sheet on phones. It
	 * is look-only: calls open with the waitlist, so a Yes / No goes to the
	 * page through `oncall` (which opens the claim) and the tapped side is
	 * held while the claim is up. `focusSeriesId` makes a market the lead (a
	 * deck card floating in, landing on the lead's artwork,
	 * `[data-landing-markets-lead-art]`), with its detail open when
	 * `focusDetail` is set (a link to a market with no deck card); `arrival`
	 * holds the content back while a card flies in on a phone, then reveals
	 * it; `calls` shows calls made on the deck. It fills its positioned
	 * parent; the page's top bar floats over its first 72px (124px on
	 * phones), where the search sits.
	 */
	interface Props {
		oncall?: (call: { seriesId: string; side: LandingCallSide }) => void;
		/** "Challenge a friend" in the detail of a market the deck has a card for. */
		onchallenge?: (seriesId: string) => void;
		/** Escape with nothing left to dismiss (no open detail, empty search). */
		onclose?: () => void;
		focusSeriesId?: string;
		/** Open the focused market's detail as well. */
		focusDetail?: boolean;
		/** A card is flying in (`holding`), then has landed (`revealing`). */
		arrival?: 'holding' | 'revealing';
		/** Markets is on screen: its list refreshes each minute only then. */
		onScreen?: boolean;
		calls?: LandingCall[];
		/** A market's link was shared or copied (the table's detail header). */
		onshare?: (seriesId: string) => void;
		/** The page's footer, at the end of the list. */
		footer?: Snippet;
	}

	const {
		oncall = () => {},
		onchallenge = () => {},
		onclose = () => {},
		focusSeriesId,
		focusDetail = false,
		arrival,
		onScreen = true,
		calls = [],
		onshare,
		footer
	}: Props = $props();

	const uid = $props.id();
	const panelId = `${uid}-panel`;
	const titleId = `${uid}-title`;

	const phone = new MediaQuery(LANDING_MARKETS_PHONE_QUERY);

	// Decided once, from the screen Markets first opens on.
	const readLayout = (): LandingMarketsLayout => {
		const stored = getStored<string>({ key: LANDING_MARKETS_LAYOUT_STORAGE_KEY });

		return (
			LANDING_MARKETS_LAYOUTS.find((value) => value === stored) ??
			(phone.current ? 'front' : 'table')
		);
	};

	let allMarkets = $state<Market[] | undefined>(undefined);
	let tagsById = $state<Record<string, string[]>>({});
	let histories = $state<Record<string, LandingMarketsHistory>>({});
	let query = $state('');
	let category = $state<MacroId | undefined>(undefined);
	let size = $state<number>(VXP_DEFAULT_CALL_SIZE);
	let chosenLayout = $state<LandingMarketsLayout>(readLayout());
	let selectedId = $state<string | undefined>(undefined);
	let leadId = $state<string | undefined>(undefined);
	let searchInput: HTMLInputElement | undefined;
	let mainEl = $state<HTMLElement | undefined>(undefined);

	const search = new LandingSearchScroll();

	$effect(() => {
		if (!phone.current) {
			untrack(() => search.show());
		}
	});

	const layout = $derived<LandingMarketsLayout>(phone.current ? 'front' : chosenLayout);

	const nowMs = $derived.by(minuteWhile(() => onScreen));
	const open = $derived(
		isNullish(allMarkets) ? [] : callableMarkets({ markets: allMarkets, nowMs })
	);
	// Volume is public for signed-out visitors: the API reads it server-side,
	// since the engine refuses an anonymous volume read. A market with none
	// sends the lead and the mover candidates to the soonest to settle.
	const trending = $derived(pickTrendingMarket(open));

	const tagsOf = (id: string): string[] => tagsById[id] ?? [];
	const macrosOf = (id: string): MacroId[] => classificationMacros(tagsOf(id));
	const labelOf = (macro: MacroId): string =>
		categoryLabel({ category: macro, locale: $localeStore });

	const categories = $derived(
		MACRO_IDS.filter((macro) => open.some(({ id }) => macrosOf(id).includes(macro)))
	);

	$effect(() => {
		const ids = open.map(({ id }) => id);

		if (ids.length > 0) {
			void hydrateMarketTranslations(ids);
		}
	});

	const display = (market: Market) =>
		marketDisplayText({
			market,
			translation: $marketTranslations.get(market.id),
			showOriginal: $marketLanguagePreference === 'original'
		});

	const filtering = $derived(nonNullish(category) || notEmptyString(query.trim()));

	// "@handle" lists that sample friend's calls, a mistyped one the closest
	// friend's, a handle nobody is close to none; "@" or a partial handle
	// lists everything.
	const searchFriend = $derived(landingFriendQuery(query));
	const friendSearch = new LandingFriendSearchState();

	$effect(() => {
		friendSearch.typed(searchFriend);

		return () => friendSearch.stop();
	});

	const friendCallOf = (market: Market): LandingFriendCall | undefined => {
		const handle = landingFriendSearchHandle(friendSearch.current);
		const side = nonNullish(handle)
			? landingFriendCall({
					seriesId: market.id,
					handle,
					yesPercent: sidePercents(market.yesProbability)?.yes
				})
			: undefined;

		return nonNullish(handle) && nonNullish(side) ? { handle, side } : undefined;
	};

	const matches = (market: Market): boolean =>
		(isNullish(category) || macrosOf(market.id).includes(category)) &&
		(nonNullish(searchFriend)
			? landingFriendSearchKeeps({
					search: friendSearch.current,
					called: nonNullish(friendCallOf(market))
				})
			: matchesSearchQuery({
					texts: [display(market).title, market.title, ...macrosOf(market.id).map(labelOf)],
					query
				}));

	const lead = $derived(filtering ? undefined : (open.find(({ id }) => id === leadId) ?? trending));

	const groundMarket = $derived(lead ?? trending);

	const sections = $derived.by(() => {
		if (filtering) {
			return [{ markets: open.filter(matches).sort(compareBySoonest) }];
		}

		const rest = open.filter(({ id }) => id !== lead?.id);

		return layout === 'front'
			? groupBySettlement({ markets: rest, nowMs })
			: [{ markets: [...rest].sort(compareBySoonest) }];
	});

	const moveOf = (market: Market): number | undefined => {
		const history = histories[market.id];

		return isNullish(history)
			? undefined
			: priceMove24h({
					yes: history.yes,
					xs: history.xs,
					windowMs: history.windowEndMs - history.windowStartMs,
					currentPercent: sidePercents(market.yesProbability)?.yes
				});
	};

	// The 24h move is read for the most traded markets only: one history read
	// each, bounded however large the catalog.
	const moverCandidates = $derived(
		[...open]
			.sort((a, b) =>
				a.totalVolume === b.totalVolume ? 0 : a.totalVolume > b.totalVolume ? -1 : 1
			)
			.slice(0, LANDING_MOVERS_CANDIDATES)
	);

	const movers = $derived(
		filtering
			? []
			: pickMovers({
					candidates: moverCandidates
						.filter(({ id }) => id !== lead?.id)
						.map((market) => ({ market, move: moveOf(market) })),
					limit: LANDING_MOVERS_LIMIT
				}).map(({ market }) => market)
	);

	const historyRequests = $derived<LandingMarketsHistoryRequest[]>(
		[lead?.id, selectedId, ...moverCandidates.map(({ id }) => id)]
			.filter(nonNullish)
			.map((seriesId) => ({ seriesId, period: '7d' as const }))
	);

	// The table always shows a detail, the lead's until a market is picked;
	// the front page shows one while a market is picked. A closed sheet keeps
	// its last market, so it slides away with it.
	let shownId = $state<string | undefined>(undefined);

	// A live room takes the same container.
	const live = getLandingLiveRooms();
	const detailOpen = $derived(
		layout === 'table' || nonNullish(selectedId) || nonNullish(live?.selectedId)
	);
	const detailId = $derived(
		layout === 'table' ? (selectedId ?? lead?.id) : (selectedId ?? shownId)
	);
	const detailMarket = $derived(open.find(({ id }) => id === detailId));
	// The panel renders only while it holds a market or a room: an
	// `aria-controls` naming an absent id is invalid, so it names the panel
	// only then (a phone shows no panel until a market is picked).
	const controlsId = $derived(
		nonNullish(detailMarket) || nonNullish(live?.selectedId) ? panelId : undefined
	);

	$effect(() => {
		if (nonNullish(selectedId)) {
			shownId = selectedId;
		}
	});

	let focusedFor: string | undefined;

	$effect(() => {
		const id = focusSeriesId;

		if (nonNullish(id) && id !== focusedFor && open.some((market) => market.id === id)) {
			focusedFor = id;
			untrack(() => {
				pick(id);

				if (focusDetail) {
					selectedId = id;
				}
			});
		}
	});

	// Where the list was last scrolled to, as its scroll events report it.
	let listY = 0;

	// Writing `scrollTop` forces a style and layout pass over the whole view
	// at once, in the middle of a switch to Markets: skipped when the list is
	// already at the top, so the pass runs once, in the next frame.
	const scrollToTop = (): void => {
		if (nonNullish(mainEl) && listY > 0) {
			mainEl.scrollTop = 0;
		}
	};

	const pick = (id: string): void => {
		leadId = id;
		selectedId = undefined;
		scrollToTop();
	};

	// On the front page a second click on the open market closes its detail.
	const select = (market: Market): void => {
		selectedId = layout === 'front' && selectedId === market.id ? undefined : market.id;
	};

	const closeDetail = (): void => {
		selectedId = undefined;
	};

	const setLayout = (next: LandingMarketsLayout): void => {
		chosenLayout = next;
		setStored({ key: LANDING_MARKETS_LAYOUT_STORAGE_KEY, value: next });
		selectedId = undefined;
		scrollToTop();
	};

	const hold = new LandingMarketsHold();

	const callOn = ({ market, side }: { market: Market; side: LandingCallSide }): void => {
		if (isNullish(sidePercents(market.yesProbability))) {
			return;
		}

		hold.hold({ seriesId: market.id, side });
		oncall({ seriesId: market.id, side });
	};

	const deckCall = (market: Market): LandingMarketsCalled | undefined => {
		const call = calls.findLast(({ seriesId }) => seriesId === market.id);

		if (isNullish(call)) {
			return;
		}

		const amountVxp = call.amountVxp ?? VXP_DEFAULT_CALL_SIZE;

		return {
			side: call.side,
			pricePercent: call.pricePercent,
			amountVxp,
			earnsVxp: vxpNetWin({ amount: amountVxp, pWin: call.pricePercent / 100 })
		};
	};

	const view: LandingMarketsView = {
		titleOf: (market) => display(market).title,
		resolutionOf: (market) => display(market).resolution,
		artOf: (market) => resolveFlowArtCategory({ tags: tagsOf(market.id), seed: market.id }),
		categoryOf: (market) => {
			const macro = primaryMacro(tagsOf(market.id));

			return nonNullish(macro) ? labelOf(macro) : undefined;
		},
		moveOf,
		historyOf: (market) => histories[market.id],
		calledOf: deckCall,
		friendCallOf,
		heldOf: (market) => hold.sideOf(market.id),
		oncall: callOn,
		onchallenge: (market) => onchallenge(market.id)
	};

	const onWindowKeydown = (event: KeyboardEvent): void => {
		if (event.defaultPrevented || event.key !== 'Escape') {
			return;
		}

		if (layout === 'front' && nonNullish(selectedId)) {
			closeDetail();
		} else if (
			event.target instanceof HTMLInputElement &&
			event.target.type === 'search' &&
			notEmptyString(query)
		) {
			query = '';
		} else {
			onclose();
		}
	};
</script>

<svelte:window onkeydown={onWindowKeydown} />

<LandingMarketsLoader
	histories={historyRequests}
	live={onScreen}
	onhistory={({ seriesId, history }) => {
		histories[seriesId] = history;
	}}
	onmarkets={(markets) => (allMarkets = markets)}
	ontags={(tags) => (tagsById = tags)}
/>

<div
	class="lm landing-palette"
	class:has-detail={detailOpen}
	class:is-holding={arrival === 'holding'}
	class:is-revealing={arrival === 'revealing'}
	class:is-search-off={search.hidden}
	class:is-table={layout === 'table'}
>
	{#if nonNullish(groundMarket)}
		<LandingMarketsGround market={groundMarket} {view} />
	{/if}

	<LandingMarketsSearch
		active={onScreen}
		friendSearch={friendSearch.current}
		hidden={search.hidden}
		markets={open}
		onfocus={() => search.show()}
		onjoin={select}
		onquery={(value) => (query = value)}
		onready={(input) => (searchInput = input)}
		{query}
		{view}
	/>

	<LandingMarketsFilters
		canSwitch={!phone.current}
		{categories}
		{category}
		{layout}
		oncategory={(value) => (category = value)}
		onlayout={setLayout}
	/>

	<LandingMarketsList
		onready={(element) => (mainEl = element)}
		onscrolly={(y) => {
			listY = y;
			search.scrolled({
				y,
				pinned: !phone.current || notEmptyString(query) || document.activeElement === searchInput
			});
		}}
	>
		<LandingMarketsBoard
			{filtering}
			{layout}
			lead={isNullish(allMarkets) ? undefined : lead}
			loading={isNullish(allMarkets)}
			{movers}
			{nowMs}
			onselect={select}
			panelId={controlsId}
			phone={phone.current}
			{sections}
			selectedId={detailOpen ? detailId : undefined}
			{uid}
			{view}
		/>

		{@render footer?.()}
	</LandingMarketsList>

	<LandingMarketsDetailPanel
		id={panelId}
		closable={layout === 'front'}
		market={detailMarket}
		{nowMs}
		onclose={closeDetail}
		{onshare}
		onsizechange={(value) => (size = value)}
		open={detailOpen}
		{size}
		{titleId}
		{view}
	/>
</div>

<style lang="postcss">
	.lm {
		--lm-pad: var(--lp-gutter);
		/* The top bar's height: the sheet and the list start under it. */
		--lm-nav: calc(72px + env(safe-area-inset-top, 0px));
		--lm-top: var(--lm-nav);
		/* Where the category bar hangs: under the search, or under the top
		   bar while a phone has the search hidden. */
		--lm-bar-top: var(--lm-top);
		--lm-quiet: color-mix(in srgb, var(--parchment) 64%, transparent);
		--lm-line: color-mix(in srgb, var(--parchment) 10%, transparent);
		--lm-pane-a: color-mix(in srgb, var(--parchment) 7%, transparent);
		--lm-ring:
			inset 0 1px 0 color-mix(in srgb, var(--parchment) 24%, transparent),
			inset 0 0 0 1px color-mix(in srgb, var(--parchment) 8%, transparent);
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		/* Clip, not hidden: the ground bleeds 90px past every edge, and a
		   hidden box still scrolls when focus lands in an opened sheet. */
		overflow: clip;
		isolation: isolate;
		background: var(--ink);
		color: var(--parchment);
		font-family: var(--font-display);
		color-scheme: dark;
	}

	.lm.is-table {
		grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
	}

	@media (min-width: 901px) and (max-width: 1240px) {
		.lm.is-table {
			grid-template-columns: minmax(0, 1fr) minmax(280px, 320px);
		}
	}

	/* The front page gives the list's right side to the detail while it is open. */
	@media (min-width: 901px) {
		.lm.has-detail:not(.is-table) {
			grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
		}
	}

	@media (min-width: 1241px) {
		.lm.has-detail:not(.is-table) {
			grid-template-columns: minmax(0, 1fr) minmax(340px, 400px);
		}
	}

	@media (max-width: 900px) {
		.lm {
			--lm-top: calc(124px + env(safe-area-inset-top, 0px));
		}

		.lm.is-search-off {
			--lm-bar-top: var(--lm-nav);
		}
	}

	/* A card flying in on a phone lands on the lead's picture alone: the rest
	   holds back, then rises in under it. */
	.lm.is-holding :global(.lmq) {
		opacity: 0;
		transform: translateY(-6px);
		transition: none;
	}

	.lm.is-holding :global(.lmf-bar),
	.lm.is-holding :global(.lm-wrap > :not(.lmb-top)),
	.lm.is-holding :global(.lmb-top > :not(.lml)),
	.lm.is-holding :global(.lml-body) {
		opacity: 0;
		transform: translateY(12px);
		transition: none;
	}

	.lm.is-revealing :global(.lmq),
	.lm.is-revealing :global(.lmf-bar),
	.lm.is-revealing :global(.lm-wrap > :not(.lmb-top)),
	.lm.is-revealing :global(.lmb-top > :not(.lml)),
	.lm.is-revealing :global(.lml-body) {
		transition:
			opacity 240ms ease,
			transform 480ms var(--lp-out);
	}

	.lm.is-revealing :global(.lmb-top > :not(.lml)) {
		transition-delay: 90ms;
	}

	.lm.is-revealing :global(.lm-wrap > :not(.lmb-top)) {
		transition-delay: 170ms;
	}

	@media (prefers-contrast: more) {
		.lm {
			--lm-ring: inset 0 0 0 1px color-mix(in srgb, var(--parchment) 50%, transparent);
		}
	}
</style>
