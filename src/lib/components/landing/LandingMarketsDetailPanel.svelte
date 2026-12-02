<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { MediaQuery } from 'svelte/reactivity';
	import LandingLiveRoom from '#lib/components/landing/LandingLiveRoom.svelte';
	import LandingMarketsDetail from '#lib/components/landing/LandingMarketsDetail.svelte';
	import LandingMarketsPanel from '#lib/components/landing/LandingMarketsPanel.svelte';
	import { LANDING_MARKETS_PHONE_QUERY } from '#lib/constants/landing-markets.constants.ts';
	import { getLandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';

	/**
	 * What the one detail container holds: the open live room, else the
	 * market's detail. A live room closes with the container's × (front page
	 * and phones), Escape, or another market picked; Escape shrinks an
	 * expanded room first. An expanded room fills the board on wide screens.
	 */
	interface Props {
		id: string;
		titleId: string;
		/** The market's detail is shown (a live room opens the container by itself). */
		open: boolean;
		closable: boolean;
		onclose: () => void;
		market?: Market;
		view: LandingMarketsView;
		nowMs: number;
		size: number;
		onsizechange: (size: number) => void;
		onshare?: (seriesId: string) => void;
	}

	const {
		id,
		titleId,
		open,
		closable,
		onclose,
		market,
		view,
		nowMs,
		size,
		onsizechange,
		onshare
	}: Props = $props();

	const live = getLandingLiveRooms();
	// An expanded room fills the board on wide screens and keeps no ×; on a
	// phone it still sits in the sheet, which keeps its ×.
	const phone = new MediaQuery(LANDING_MARKETS_PHONE_QUERY);
	const room = $derived(nonNullish(live?.selectedId) ? live.config(live.selectedId) : undefined);
	const replay = $derived(nonNullish(room) ? live?.state(room.id) : undefined);
	const roomClosable = $derived(closable && !(live?.expanded === true && !phone.current));

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape' || isNullish(room) || event.defaultPrevented) {
			return;
		}

		// Escape in another dialog over the room (the create sheet) is that dialog's.
		const dialog =
			event.target instanceof Element ? event.target.closest('[aria-modal="true"]') : undefined;

		if (nonNullish(dialog) && dialog.id !== id) {
			return;
		}

		event.stopImmediatePropagation();

		if (live?.expanded === true) {
			live.setExpanded(false);
		} else {
			live?.close();
		}
	};
</script>

<svelte:window onkeydowncapture={onkeydown} />

{#if nonNullish(room) && nonNullish(replay) && nonNullish(live)}
	<LandingMarketsPanel
		{id}
		closable={roomClosable}
		cornerClose={false}
		onclose={() => live.close()}
		open
		{titleId}
	>
		{#key room.id}
			<LandingLiveRoom
				config={room}
				expanded={live.expanded}
				onclose={roomClosable ? () => live.close() : undefined}
				onexpand={() => live.setExpanded(!live.expanded)}
				{replay}
				rooms={live}
				{titleId}
			/>
		{/key}
	</LandingMarketsPanel>
{:else if nonNullish(market)}
	<LandingMarketsPanel {id} {closable} {onclose} {open} {titleId}>
		<LandingMarketsDetail {market} {nowMs} {onshare} {onsizechange} {size} {titleId} {view} />
	</LandingMarketsPanel>
{/if}

<style lang="postcss">
	/* An expanded room fills the board on wide screens: the list steps aside. */
	@media (min-width: 901px) {
		:global(div.lm:has(.llr-room.is-expanded)) {
			grid-template-columns: minmax(0, 1fr);
		}

		:global(div.lm:has(.llr-room.is-expanded) .lm-main),
		:global(div.lm:has(.llr-room.is-expanded) .lmf-bar) {
			display: none;
		}

		:global(div.lm:has(.llr-room.is-expanded) .lmp) {
			margin-left: var(--lm-pad);
		}
	}

	/* On phones an expanded room fills the height under the top bar; footage
	   pinned at the top of the sheet runs under its drag handle. */
	@media (max-width: 900px) {
		:global(section.lmp:has(> .llr-room > .llv) > .lmp-grip) {
			position: absolute;
			inset: 0 0 auto;
			margin: 0;
		}

		:global(section.lmp:has(> .llr-room > .llv) > .lmp-grip::before) {
			background: color-mix(in srgb, var(--parchment) 60%, transparent);
		}

		:global(section.lmp:has(.llr-room.is-expanded)) {
			flex: 1 1 auto;
			max-height: none;
			margin-top: var(--lm-top);
			border-radius: 0;
		}
	}
</style>
