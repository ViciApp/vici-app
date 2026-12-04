<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import LandingFriendsLine from '#lib/components/landing/LandingFriendsLine.svelte';
	import LandingMarketsArt from '#lib/components/landing/LandingMarketsArt.svelte';
	import LandingMarketsRowAct from '#lib/components/landing/LandingMarketsRowAct.svelte';
	import MarketProbabilitySkeleton from '#lib/components/market/MarketProbabilitySkeleton.svelte';
	import { LANDING_MARKETS_PRICE_FLASH_MS } from '#lib/constants/landing-markets.constants.ts';
	import { LANDING_SPONSORED_SERIES } from '#lib/constants/landing-sponsored.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { SIDE_LABEL_KEYS, sidePercents } from '#lib/utils/landing-markets.utils.ts';
	import { formatSettlesCountdown } from '#lib/utils/market-settle.utils.ts';
	import { prefersReducedMotion } from '#lib/utils/reduced-motion.utils.ts';

	/**
	 * One market in the Markets list: one decision per row. Art, the
	 * question with when it settles (and the visitor's deck call once made),
	 * the price, the row's call. The row opens the market in the detail
	 * panel or sheet (`controls`); it never opens in place. On phones the
	 * picture spans both lines and Yes / No sit under the question.
	 */
	interface Props {
		market: Market;
		view: LandingMarketsView;
		nowMs: number;
		/** Position in the list, for the staggered entrance. */
		index: number;
		selected: boolean;
		/** Id of the detail panel the row opens, while it is on the page. */
		controls?: string;
		onselect: () => void;
		table?: boolean;
	}

	const {
		market,
		view,
		nowMs,
		index,
		selected,
		controls,
		onselect,
		table = false
	}: Props = $props();

	// Only the first screen of rows animates in; the rest render in place.
	const STAGGER_LIMIT = 10;

	const title = $derived(view.titleOf(market));
	const called = $derived(view.calledOf(market));
	const percents = $derived(sidePercents(market.yesProbability));

	// A live price that moves flashes the side it moved to.
	let flash = $state<'up' | 'down'>();
	let shownYes: number | undefined;

	$effect(() => {
		const yes = percents?.yes;
		const before = shownYes;

		shownYes = yes;

		if (isNullish(yes) || isNullish(before) || yes === before || prefersReducedMotion()) {
			return;
		}

		flash = yes > before ? 'up' : 'down';

		const timer = setTimeout(() => (flash = undefined), LANDING_MARKETS_PRICE_FLASH_MS);

		return () => clearTimeout(timer);
	});
	const sponsored = $derived(nonNullish(LANDING_SPONSORED_SERIES[market.id]));
	const settlesIn = $derived(
		formatSettlesCountdown({
			expiryMs: Number(market.expiryDate),
			nowMs,
			locale: $localeStore,
			short: true
		})
	);
</script>

<li
	style:--lmr-i={index}
	class="lmr"
	class:is-called={nonNullish(called)}
	class:is-entering={index < STAGGER_LIMIT}
	class:is-selected={selected}
	class:is-table={table}
>
	<span class="lmr-art" aria-hidden="true">
		<LandingMarketsArt {market} size={152} {title} {view} />
	</span>
	<button
		class="lmr-open"
		aria-controls={controls}
		aria-current={selected ? 'true' : undefined}
		data-series-id={market.id}
		onclick={onselect}
		type="button"
	>
		<span class="lmr-text">
			<b>{title}</b>
			{#if nonNullish(called)}
				<em>
					{t({
						locale: $localeStore,
						key: 'landing.markets.called.at',
						params: {
							side: t({ locale: $localeStore, key: SIDE_LABEL_KEYS[called.side] }),
							pct: called.pricePercent
						}
					})}
				</em>
			{/if}
			<small>
				{#if sponsored}
					<span class="lmr-spon">
						{t({ locale: $localeStore, key: 'landing.markets.sponsored' })}
					</span>
				{/if}
				<LandingFriendsLine
					after={settlesIn}
					friendCall={view.friendCallOf(market)}
					seriesId={market.id}
					variant="row"
				/>
			</small>
		</span>
		<span class="lmr-price" class:is-down={flash === 'down'} class:is-up={flash === 'up'}>
			{#if nonNullish(percents)}
				{percents.yes}%
			{:else}
				<MarketProbabilitySkeleton variant={market.priceLoaded ? 'empty' : 'loading'} />
			{/if}
		</span>
	</button>
	<LandingMarketsRowAct {market} {title} {view} />
</li>

<style lang="postcss">
	/* A row off screen skips its style, layout and paint: Markets lists every
	   open market, and restyling all of them each time it shows took a
	   phone's whole frame. The content height (the row less its padding)
	   stands in until the row is first drawn, then its drawn size does. */
	.lmr {
		position: relative;
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		padding: 10px 12px;
		border-radius: 20px;
		content-visibility: auto;
		contain-intrinsic-block-size: auto 44px;
	}

	/* iOS WebKit draws a skipped row only once a fast scroll settles, so rows
	   flash empty while the list flies, and a row already drawn keeps its old
	   layout when the width crosses a breakpoint (a foldable closing on
	   Markets). There every row stays drawn. */
	:global(html[data-ios]) .lmr {
		content-visibility: visible;
	}

	/* A deck call adds its line under the question. */
	.lmr.is-called {
		contain-intrinsic-block-size: auto 60px;
	}

	/* The first screen of rows comes in each time Markets opens, a step apart.
	   Only those animate: every row below the fold starts in place, so switching
	   views never runs one animation per market. */
	:global(.lp-markets.is-on) .lmr.is-entering {
		animation:
			lmr-fade 300ms var(--ease-vici) both,
			lmr-rise 420ms var(--ease-vici) both;
		animation-delay: calc(var(--lmr-i) * 30ms);
	}

	@keyframes lmr-rise {
		from {
			transform: translateY(8px);
		}
	}

	.lmr + :global(.lmr) {
		box-shadow: 0 -1px 0 color-mix(in srgb, var(--parchment) 6%, transparent);
	}

	.lmr.is-selected {
		background: var(--lm-pane-a);
		box-shadow: var(--lm-ring);
	}

	.lmr.is-selected + :global(.lmr) {
		box-shadow: none;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmr:not(.is-selected):hover {
			background: var(--lm-pane-a);
		}
	}

	.lmr-open {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		min-width: 0;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		text-align: left;
		font: inherit;
		cursor: pointer;
	}

	/* The whole row is the target; the call buttons sit above it. */
	.lmr-open::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 20px;
	}

	.lmr-open:focus-visible {
		outline: none;
	}

	.lmr-open:focus-visible::after {
		outline: 2px solid var(--parchment);
		outline-offset: -2px;
	}

	.lmr-art {
		position: relative;
		display: block;
		width: 44px;
		height: 44px;
		overflow: hidden;
		border-radius: 12px;
		background: linear-gradient(140deg, var(--landing-art), var(--ink-raised));
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--parchment) 10%, transparent);
		pointer-events: none;
	}

	.lmr-art :global(.market-artwork) {
		position: absolute;
		inset: 0;
	}

	.lmr-text {
		display: grid;
		gap: 4px;
		min-width: 0;
	}

	.lmr-text b {
		display: -webkit-box;
		overflow: hidden;
		font: 600 15px/1.25 var(--font-display);
		letter-spacing: -0.005em;
		text-wrap: pretty;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	.lmr-text em {
		font: 600 13px/1.2 var(--font-display);
		font-style: normal;
		color: var(--parchment);
		font-variant-numeric: tabular-nums;
	}

	.lmr-text small {
		overflow: hidden;
		font: 400 13px/1.3 var(--font-display);
		color: var(--lm-quiet);
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	/* The label keeps its width; the friends line after it shortens. */
	.lmr-text small:has(.lmr-spon) {
		display: flex;
		align-items: center;
	}

	.lmr-spon {
		flex: none;
		color: var(--parchment);
		font-weight: 600;
		white-space: pre;
	}

	.lmr-spon::after {
		content: ' · ';
		color: var(--lm-quiet);
		font-weight: 500;
	}

	.lmr-price {
		justify-self: end;
		font: 800 20px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
		font-variant-numeric: tabular-nums;
		transition: color 480ms ease;
	}

	.lmr-price.is-up {
		color: var(--yes);
		transition: none;
	}

	.lmr-price.is-down {
		color: var(--no);
		transition: none;
	}

	@media (min-width: 901px) {
		.lmr.is-table {
			margin-left: -10px;
		}
	}

	/* Phones: the picture spans both lines, the price beside the question,
	   Yes / No under it. */
	@media (max-width: 900px) {
		.lmr {
			grid-template-areas:
				'art open'
				'art act';
			grid-template-columns: 76px minmax(0, 1fr);
			align-items: start;
			gap: 8px 12px;
			padding: 12px 10px;
			contain-intrinsic-block-size: auto 115px;
		}

		.lmr.is-called {
			contain-intrinsic-block-size: auto 134px;
		}

		.lmr-art {
			grid-area: art;
			align-self: stretch;
			width: 76px;
			height: auto;
			min-height: 76px;
			border-radius: 12px;
		}

		.lmr-open {
			grid-area: open;
			align-items: start;
			gap: 12px;
		}

		.lmr > :global(.lmra) {
			grid-area: act;
		}

		/* The question at body size, still cut at two lines. */
		.lmr-text b {
			font-size: 17px;
			line-height: 1.2;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.lp-markets.is-on) .lmr.is-entering {
			animation: lmr-fade 160ms ease both;
		}
	}

	@keyframes lmr-fade {
		from {
			opacity: 0;
		}
	}
</style>
