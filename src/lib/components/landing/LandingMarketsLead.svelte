<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingFriendsLine from '#lib/components/landing/LandingFriendsLine.svelte';
	import LandingMarketsArt from '#lib/components/landing/LandingMarketsArt.svelte';
	import LandingMarketsLeadCall from '#lib/components/landing/LandingMarketsLeadCall.svelte';
	import MarketProbabilitySkeleton from '#lib/components/market/MarketProbabilitySkeleton.svelte';
	import { LANDING_SPONSORED_SERIES } from '#lib/constants/landing-sponsored.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { sidePercents } from '#lib/utils/landing-markets.utils.ts';
	import { formatSettlesCountdown } from '#lib/utils/market-settle.utils.ts';

	/**
	 * The "Trending" market at the top of Markets, as a banner: its picture
	 * fills the block and the category line, the question, the price, the
	 * friends line and Yes / No sit over a dark fade. The chart is left to the
	 * detail. It opens its detail like a row (`onselect`); in the table, whose
	 * side panel already shows this market with its buttons, it is compact and
	 * has no Yes / No on wide screens, but keeps the line of a market the
	 * visitor called: the side panel does not show the call.
	 */
	interface Props {
		market: Market;
		view: LandingMarketsView;
		nowMs: number;
		compact?: boolean;
		selected?: boolean;
		/** Id of the detail panel it opens, while it is on the page. */
		detailId?: string;
		onselect: () => void;
	}

	const {
		market,
		view,
		nowMs,
		compact = false,
		selected = false,
		detailId,
		onselect
	}: Props = $props();

	const title = $derived(view.titleOf(market));
	const category = $derived(view.categoryOf(market));
	const percents = $derived(sidePercents(market.yesProbability));
	const called = $derived(nonNullish(view.calledOf(market)));
	const sponsored = $derived(nonNullish(LANDING_SPONSORED_SERIES[market.id]));
	const settlesIn = $derived(
		formatSettlesCountdown({ expiryMs: Number(market.expiryDate), nowMs, locale: $localeStore })
	);
</script>

<article class="lml" class:is-compact={compact}>
	<button
		class="lml-open"
		aria-controls={detailId}
		aria-current={selected ? 'true' : undefined}
		aria-label={title}
		data-series-id={market.id}
		onclick={onselect}
		type="button"
	></button>

	<span class="lml-art" aria-hidden="true" data-landing-markets-lead-art>
		<LandingMarketsArt {market} size={320} {title} {view} />
	</span>

	<div class="lml-body">
		<span class="lml-meta">
			{#if sponsored}
				<span class="lml-spon">
					{t({ locale: $localeStore, key: 'landing.markets.sponsored' })}
				</span>
			{/if}
			{nonNullish(category)
				? t({
						locale: $localeStore,
						key: 'landing.markets.lead.meta',
						params: { category, settles: settlesIn }
					})
				: settlesIn}
		</span>
		<h3>{title}</h3>
		<div class="lml-big">
			{#if nonNullish(percents)}
				<b>{percents.yes}%</b>
			{:else}
				<b><MarketProbabilitySkeleton variant={market.priceLoaded ? 'empty' : 'loading'} /></b>
			{/if}
			<span>{t({ locale: $localeStore, key: 'outcome.yes' })}</span>
		</div>
		<span class="lml-friends">
			<LandingFriendsLine seriesId={market.id} variant="lead" />
		</span>
		<span class="lml-call" class:is-called={called}>
			<LandingMarketsLeadCall {market} {view} />
		</span>
	</div>
</article>

<style lang="postcss">
	/* A wallpaper banner: the picture fills the block, the text sits over a
	   dark fade that belongs to the text, and the block grows with it. */
	.lml {
		--lml-cta-height: 46px;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: end;
		min-height: 200px;
		overflow: hidden;
		border-radius: 20px;
		background: var(--ink);
		box-shadow: 0 40px 70px -50px color-mix(in srgb, var(--ink-deep) 90%, transparent);
		container-type: inline-size;
	}

	.lml::after {
		position: absolute;
		inset: 0;
		z-index: 1;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--parchment) 12%, transparent);
		content: '';
		pointer-events: none;
	}

	/* The lead fades in each time Markets opens. */
	:global(.lp-markets.is-on) .lml {
		animation: lml-in 320ms var(--ease-vici) both;
	}

	.lml.is-compact {
		--lml-cta-height: 40px;
		margin: 0 2px 6px;
	}

	@keyframes lml-in {
		from {
			opacity: 0;
		}
	}

	.lml-open {
		position: absolute;
		inset: 0;
		z-index: 1;
		border: 0;
		border-radius: inherit;
		background: none;
		cursor: pointer;
	}

	.lml-open:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: -2px;
	}

	.lml-art {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: linear-gradient(140deg, var(--landing-art), var(--ink));
		pointer-events: none;
		container-type: size;
	}

	/* Generated art is square: size it to the larger side and centre it, so
	   it covers the banner instead of letterboxing. */
	.lml-art :global(.market-artwork) {
		position: absolute;
		top: 50%;
		left: 50%;
		width: max(100cqw, 100cqh);
		height: max(100cqw, 100cqh);
		translate: -50% -50%;
	}

	/* The whole block opens the detail; only the call buttons sit above it. */
	.lml-body {
		position: relative;
		z-index: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas:
			'meta meta'
			'q big'
			'friends call';
		gap: 8px 24px;
		align-items: end;
		align-content: end;
		min-width: 0;
		padding: 72px 20px 18px;
		background: linear-gradient(
			to top,
			color-mix(in srgb, var(--ink) 95%, transparent) 0%,
			color-mix(in srgb, var(--ink) 82%, transparent) 55%,
			transparent 100%
		);
		pointer-events: none;
	}

	.lml-meta {
		grid-area: meta;
		font: 600 15px/1 var(--font-display);
		color: var(--parchment);
	}

	.lml-spon::after {
		content: ' · ';
	}

	h3 {
		grid-area: q;
		margin: 0;
		font: 800 clamp(22px, 2.4vw, 34px) / 1.06 var(--font-headline, var(--font-display));
		letter-spacing: -0.04em;
		text-wrap: balance;
	}

	.lml-big {
		display: flex;
		grid-area: big;
		align-items: baseline;
		justify-self: end;
		gap: 10px;
		font-variant-numeric: tabular-nums;
	}

	.lml-big b {
		font: 800 48px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.045em;
	}

	.is-compact .lml-big b {
		font-size: 34px;
	}

	.lml-big span {
		font: 600 15px/1 var(--font-display);
	}

	.lml-friends {
		grid-area: friends;
		min-width: 0;
		color: var(--parchment);
	}

	.lml-call {
		grid-area: call;
		min-width: 200px;
	}

	/* Over the picture the buttons stand on a dark disc with a light ring. */
	.lml-call :global(.lmlk-cta button) {
		background-color: color-mix(in srgb, var(--ink) 72%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--film-white) 18%, transparent);
	}

	/* The table's side panel already shows this market with its buttons, but
	   not the visitor's call. */
	@media (min-width: 901px) {
		.is-compact .lml-call:not(.is-called) {
			display: none;
		}
	}

	/* A narrow block stacks its text in one column. */
	@container (max-width: 560px) {
		.lml-body {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas:
				'meta'
				'q'
				'big'
				'friends'
				'call';
			gap: 8px;
		}

		.lml-big {
			justify-self: start;
		}
	}

	/* Short windows keep the lead on the first screen. */
	@media (max-height: 700px) {
		.lml:not(.is-compact) .lml-big b {
			font-size: 38px;
		}
	}

	@media (max-width: 900px) {
		.lml,
		.lml.is-compact {
			min-height: 260px;
		}

		.lml-body {
			padding: 72px 16px 16px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.lp-markets.is-on) .lml {
			animation-duration: 160ms;
		}
	}
</style>
