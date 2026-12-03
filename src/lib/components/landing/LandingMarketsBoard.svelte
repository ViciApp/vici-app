<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import LandingLiveList from '#lib/components/landing/LandingLiveList.svelte';
	import LandingLiveRail from '#lib/components/landing/LandingLiveRail.svelte';
	import LandingMarketsLead from '#lib/components/landing/LandingMarketsLead.svelte';
	import LandingMarketsMovers from '#lib/components/landing/LandingMarketsMovers.svelte';
	import LandingMarketsRow from '#lib/components/landing/LandingMarketsRow.svelte';
	import type { LandingMarketsLayout } from '#lib/constants/landing-markets.constants.ts';
	import { getLandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import type { SettleGroup } from '#lib/utils/landing-markets.utils.ts';

	/**
	 * The Markets board under the filters; with the Live chip on, the live
	 * events only (`LandingLiveList`). Both layouts open on the lead
	 * ("Trending") and "Moving now". Front page: then the list in sections by
	 * when markets settle. Table: a compact lead, then one list soonest first.
	 * The lead, a tile or a row opens its market in the detail panel. While
	 * filtering, one list of every match.
	 */
	interface Props {
		layout: LandingMarketsLayout;
		view: LandingMarketsView;
		/** `undefined` while the first read is in flight. */
		lead?: Market;
		movers: Market[];
		/** One section per settlement window; a single untitled one for a flat list. */
		sections: { group?: SettleGroup; markets: Market[] }[];
		filtering: boolean;
		loading: boolean;
		/** On a phone the loading lead is where a card floating in lands; on wider layouts its shape differs from the artwork, so it is not a target. */
		phone?: boolean;
		nowMs: number;
		selectedId?: string;
		/** Id of the detail panel a market opens in, while it is on the page. */
		panelId?: string;
		uid: string;
		onselect: (market: Market) => void;
	}

	const {
		layout,
		view,
		lead,
		movers,
		sections,
		filtering,
		loading,
		phone = false,
		nowMs,
		selectedId,
		panelId,
		uid,
		onselect: selectMarket
	}: Props = $props();

	// The live events: "Live now" between Trending and Moving now, those of
	// the category; hidden while a search is typed.
	const live = getLandingLiveRooms();
	const liveShown = $derived(nonNullish(live) && !live.searching);

	// A market picked takes the detail container from an open live room.
	const onselect = (market: Market): void => {
		live?.close();
		selectMarket(market);
	};

	const table = $derived(layout === 'table');
	const empty = $derived(sections.every(({ markets }) => markets.length === 0));

	const GROUP_KEYS = {
		this_year: 'landing.markets.group.this_year',
		early_next: 'landing.markets.group.early_next',
		later_next: 'landing.markets.group.later_next',
		beyond: 'landing.markets.group.beyond'
	} as const;

	const groupTitle = (group: SettleGroup): string =>
		t({
			locale: $localeStore,
			key: GROUP_KEYS[group.key],
			params: 'year' in group ? { year: group.year } : undefined
		});
</script>

{#snippet liveRail()}
	{#if liveShown && nonNullish(live)}
		<LandingLiveRail category={live.category} headingId="{uid}-live" rooms={live} />
	{/if}
{/snippet}

{#if liveShown && live?.only === true}
	<LandingLiveList rooms={live} {uid} />
{:else if loading}
	<!-- On a phone, a card floating in before the list has loaded lands on the lead's place. -->
	<div
		class="lmb-skeleton is-lead"
		aria-busy="true"
		data-landing-markets-lead-art={phone ? '' : undefined}
	></div>
	{#each [0, 1, 2, 3, 4] as row (row)}
		<div class="lmb-skeleton" aria-hidden="true"></div>
	{/each}
{:else}
	{#if nonNullish(lead)}
		<section class="lmb-top" aria-labelledby="{uid}-trending">
			<h2 id="{uid}-trending" class="lmb-heading">
				{t({ locale: $localeStore, key: 'markets.section.trending' })}
			</h2>
			<LandingMarketsLead
				compact={table}
				detailId={panelId}
				market={lead}
				{nowMs}
				onselect={() => onselect(lead)}
				selected={selectedId === lead.id}
				{view}
			/>
			{@render liveRail()}
			{#if movers.length > 0}
				<LandingMarketsMovers
					controls={panelId}
					headingId="{uid}-movers"
					{movers}
					{onselect}
					{selectedId}
					{view}
				/>
			{/if}
		</section>
	{/if}

	{#if isNullish(lead)}
		{@render liveRail()}
	{/if}

	{#if !empty}
		<div class="lmb-list" class:is-table={table}>
			{#each sections as section, sectionIndex (section.group?.key ?? 'all')}
				{@const offset = sections
					.slice(0, sectionIndex)
					.reduce((count, { markets }) => count + markets.length, 0)}
				{#if nonNullish(section.group)}
					<h2 class="lmb-heading is-section">{groupTitle(section.group)}</h2>
				{/if}
				<ul
					class="lmb-rows"
					aria-label={isNullish(section.group)
						? t({ locale: $localeStore, key: 'landing.markets.list' })
						: groupTitle(section.group)}
				>
					{#each section.markets as market, index (market.id)}
						<LandingMarketsRow
							controls={panelId}
							index={offset + index}
							{market}
							{nowMs}
							onselect={() => onselect(market)}
							selected={selectedId === market.id}
							{table}
							{view}
						/>
					{/each}
				</ul>
			{/each}
		</div>
	{:else if isNullish(lead)}
		<p class="lmb-none" role="status">
			{t({
				locale: $localeStore,
				key: filtering ? 'landing.markets.no_match' : 'landing.markets.none_open'
			})}
		</p>
	{/if}
{/if}

<style lang="postcss">
	.lmb-top {
		display: grid;
		gap: 20px;
	}

	.lmb-heading {
		margin: 0 0 -6px;
		font: 700 17px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.02em;
	}

	.lmb-heading.is-section {
		margin: 22px 12px 8px;
	}

	.lmb-list > .lmb-heading.is-section:first-child {
		margin-top: 4px;
	}

	.lmb-rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.lmb-none {
		margin: 0;
		padding: 28px 12px;
		font: 400 15px/1.4 var(--font-display);
		color: var(--lm-quiet);
	}

	.lmb-skeleton {
		height: 64px;
		border-radius: 20px;
		background: var(--lm-pane-a);
		opacity: 0.6;
	}

	.lmb-skeleton.is-lead {
		height: 220px;
		border-radius: 20px;
	}
</style>
