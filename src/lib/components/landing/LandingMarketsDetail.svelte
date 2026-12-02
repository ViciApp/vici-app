<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingChallengeButton from '#lib/components/landing/LandingChallengeButton.svelte';
	import LandingFriendsLine from '#lib/components/landing/LandingFriendsLine.svelte';
	import LandingMarketsActivity from '#lib/components/landing/LandingMarketsActivity.svelte';
	import LandingMarketsArt from '#lib/components/landing/LandingMarketsArt.svelte';
	import LandingMarketsCallBar from '#lib/components/landing/LandingMarketsCallBar.svelte';
	import LandingMarketsShare from '#lib/components/landing/LandingMarketsShare.svelte';
	import MarketProbabilitySkeleton from '#lib/components/market/MarketProbabilitySkeleton.svelte';
	import PriceChart from '#lib/components/market/PriceChart.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { hasDeckCard, hasLandingPicture } from '#lib/utils/landing-deck.utils.ts';
	import { sidePercents } from '#lib/utils/landing-markets.utils.ts';
	import { formatPriceMove24h } from '#lib/utils/market-price-move.utils.ts';
	import { formatSettlesCountdown } from '#lib/utils/market-settle.utils.ts';

	/**
	 * Market detail, in the order a visitor decides: the question and its
	 * price (over the market's picture, when it has one), the price history to drag through, the 24h move, the activity
	 * behind the price, the full rule, then Yes / No with the call size in a
	 * bar fixed under the scrolling body. It fills `LandingMarketsPanel`, the
	 * one detail container.
	 */
	interface Props {
		market: Market;
		view: LandingMarketsView;
		nowMs: number;
		size: number;
		onsizechange: (size: number) => void;
		titleId: string;
		/** A share or copy of the market's link completed. */
		onshare?: (seriesId: string) => void;
	}

	const { market, view, nowMs, size, onsizechange, titleId, onshare }: Props = $props();

	const percents = $derived(sidePercents(market.yesProbability));
	const move = $derived(view.moveOf(market));
	const wall = $derived(hasLandingPicture({ seriesId: market.id, coverUrl: market.coverUrl }));
	const settlesIn = $derived(
		formatSettlesCountdown({ expiryMs: Number(market.expiryDate), nowMs, locale: $localeStore })
	);
</script>

<div class="lmd-scroll">
	<div class="lmd-head" class:has-wall={wall}>
		{#if wall}
			<span class="lmd-wall" aria-hidden="true">
				<LandingMarketsArt {market} size={360} {view} />
			</span>
		{/if}
		<LandingMarketsShare {market} {onshare} title={view.titleOf(market)} />
		<h3 id={titleId}>{view.titleOf(market)}</h3>
		<p class="lmd-sub">
			{#if nonNullish(percents)}
				<b>{percents.yes}%</b>
			{:else}
				<b><MarketProbabilitySkeleton variant={market.priceLoaded ? 'empty' : 'loading'} /></b>
			{/if}
			{t({
				locale: $localeStore,
				key: 'landing.markets.detail.sub',
				params: { settles: settlesIn }
			})}
		</p>
	</div>

	<!-- The social row: who called it, and "Challenge a friend" on the markets the deck has a card for. -->
	<div class="lmd-soc">
		<span class="lmd-friends">
			<LandingFriendsLine seriesId={market.id} variant="panel" yesPercent={percents?.yes} />
		</span>
		{#if hasDeckCard({ market, now: nowMs })}
			<LandingChallengeButton onclick={() => view.onchallenge(market)} />
		{/if}
	</div>

	<PriceChart
		livePercent={percents?.yes}
		openedAtMs={Number(market.startDate ?? market.createdAt)}
		seriesId={market.id}
	/>

	{#if nonNullish(move)}
		<p class="lmd-why">{formatPriceMove24h({ move, locale: $localeStore })}</p>
	{/if}

	<LandingMarketsActivity {market} />

	<details class="lmd-more">
		<summary>{t({ locale: $localeStore, key: 'landing.markets.detail.full_rule' })}</summary>
		<p>{view.resolutionOf(market)}</p>
	</details>
</div>

<LandingMarketsCallBar
	held={view.heldOf(market)}
	{market}
	oncall={(side) => view.oncall({ market, side })}
	{onsizechange}
	{size}
/>

<style lang="postcss">
	.lmd-scroll {
		display: grid;
		flex: 1 1 auto;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 14px;
		min-height: 0;
		padding: 24px 22px 16px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}

	.lmd-scroll::-webkit-scrollbar {
		display: none;
	}

	.lmd-head {
		position: relative;
		display: grid;
		gap: 8px;
	}

	/* The market's picture as a wallpaper behind the header, from the panel's
	   top edge, fading into the panel: a clear band above the question holds
	   the share and close buttons, so the question runs the full width. */
	.lmd-head.has-wall {
		isolation: isolate;
		padding-top: 44px;
	}

	.lmd-wall {
		position: absolute;
		inset: -32px -22px -10px;
		z-index: -1;
		display: block;
		overflow: hidden;
	}

	.lmd-wall::after {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to bottom,
			color-mix(in srgb, var(--ink-elevated) 10%, transparent) 0%,
			color-mix(in srgb, var(--ink-elevated) 62%, transparent) 52%,
			var(--ink-elevated) 100%
		);
		content: '';
	}

	.lmd-head.has-wall h3 {
		padding-right: 0;
		text-wrap: pretty;
	}

	.lmd-head.has-wall :global(.lmsh) {
		background: color-mix(in srgb, var(--ink-deep) 62%, transparent);
	}

	@media (min-width: 901px) {
		.lmd-head.has-wall {
			padding-top: 56px;
		}

		.lmd-wall {
			top: -24px;
		}

		.lmd-head.has-wall :global(.lmsh) {
			top: -16px;
		}
	}

	.lmd-soc {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 16px;
		align-items: center;
		justify-content: space-between;
		padding: 12px 0;
		border-block: 1px solid var(--lm-line);
	}

	.lmd-friends {
		flex: 1 1 180px;
		min-width: 0;
	}

	.lmd-head h3 {
		padding-right: calc(56px + var(--lmp-close-title-room, 0px));
	}

	h3 {
		margin: 0;
		font: 800 clamp(20px, 1.7vw, 26px) / 1.12 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
		color: var(--parchment);
		text-wrap: balance;
	}

	.lmd-sub {
		margin: 0;
		font: 400 15px/1.3 var(--font-display);
		color: color-mix(in srgb, var(--parchment) 64%, transparent);
	}

	.lmd-sub b {
		margin-right: 2px;
		font: 800 22px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
		color: var(--parchment);
		font-variant-numeric: tabular-nums;
	}

	.lmd-why {
		margin: -4px 0 0;
		font: 400 15px/1.4 var(--font-display);
		color: color-mix(in srgb, var(--parchment) 64%, transparent);
	}

	.lmd-more {
		font: 400 15px/1.5 var(--font-display);
		color: color-mix(in srgb, var(--parchment) 64%, transparent);
	}

	.lmd-more summary {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--parchment);
		font-weight: 600;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
		list-style: none;
		cursor: pointer;
	}

	.lmd-more summary::-webkit-details-marker {
		display: none;
	}

	.lmd-more summary:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	.lmd-more[open] summary {
		margin-bottom: 4px;
	}

	.lmd-more p {
		margin: 0 0 10px;
		white-space: pre-line;
	}
</style>
