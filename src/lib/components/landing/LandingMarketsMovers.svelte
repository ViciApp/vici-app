<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingMarketsArt from '#lib/components/landing/LandingMarketsArt.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { sidePercents } from '#lib/utils/landing-markets.utils.ts';
	import { formatPriceMove } from '#lib/utils/market-price-move.utils.ts';

	/**
	 * "Moving now": the markets with the biggest real move in 24 hours, as
	 * compact tiles in the same pane as the rest of Markets: the row's
	 * picture, the question, then the price and the move. A tile opens its
	 * market's detail, as a row does. The host passes only markets that moved.
	 */
	interface Props {
		movers: Market[];
		view: LandingMarketsView;
		headingId: string;
		selectedId?: string;
		/** Id of the detail panel a tile opens, while it is on the page. */
		controls?: string;
		onselect: (market: Market) => void;
	}

	const { movers, view, headingId, selectedId, controls, onselect }: Props = $props();
</script>

<h2 id={headingId} class="lmv-heading">
	{t({ locale: $localeStore, key: 'landing.markets.moving_now' })}
</h2>
<div class="lmv" aria-labelledby={headingId} role="group">
	{#each movers as market (market.id)}
		{@const move = view.moveOf(market) ?? 0}
		{@const percents = sidePercents(market.yesProbability)}
		{@const title = view.titleOf(market)}
		<button
			class="lmv-tile"
			aria-controls={controls}
			aria-current={selectedId === market.id ? 'true' : undefined}
			data-series-id={market.id}
			onclick={() => onselect(market)}
			type="button"
		>
			<span class="lmv-art" aria-hidden="true">
				<LandingMarketsArt {market} size={80} {title} {view} />
			</span>
			<b>{title}</b>
			<span class="lmv-px">
				<b>{nonNullish(percents) ? `${percents.yes}%` : ''}</b>
				<i class:dn={move < 0} class:up={move > 0}>
					{formatPriceMove({ move, locale: $localeStore })}
				</i>
			</span>
		</button>
	{/each}
</div>

<style lang="postcss">
	.lmv-heading {
		margin: 6px 0 -6px;
		font: 700 17px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.02em;
	}

	.lmv {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
	}

	.lmv-tile {
		display: grid;
		grid-template-columns: 56px minmax(0, 1fr) auto;
		align-items: center;
		gap: 10px;
		padding: 12px;
		border: 0;
		border-radius: 20px;
		background: color-mix(in srgb, var(--parchment) 6%, transparent);
		box-shadow: var(--lm-ring);
		color: inherit;
		text-align: left;
		font: inherit;
		cursor: pointer;
		transition:
			transform 120ms var(--ease-vici),
			background 120ms ease;
	}

	.lmv-tile:active {
		transform: scale(0.985);
	}

	.lmv-tile:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmv-tile:hover {
			background: var(--lm-pane-a);
		}
	}

	.lmv-art {
		position: relative;
		display: block;
		width: 56px;
		height: 56px;
		overflow: hidden;
		border-radius: 12px;
		background: linear-gradient(140deg, var(--landing-art), var(--ink-raised));
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--parchment) 10%, transparent);
	}

	.lmv-art :global(.market-artwork) {
		position: absolute;
		inset: 0;
	}

	.lmv-tile > b {
		display: -webkit-box;
		overflow: hidden;
		font: 600 13px/1.3 var(--font-display);
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 4;
		line-clamp: 4;
	}

	.lmv-px {
		display: grid;
		justify-items: end;
		gap: 4px;
		font-variant-numeric: tabular-nums;
	}

	.lmv-px b {
		font: 800 17px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
	}

	.lmv-px i {
		font: 600 13px/1 var(--font-display);
		font-style: normal;
		color: var(--lm-quiet);
	}

	.lmv-px i.up {
		color: var(--yes);
	}

	.lmv-px i.dn {
		color: var(--no);
	}

	/* A small arrow leads the move, a no-break space after it. */
	.lmv-px i.up::before {
		content: '\25B2\00a0';
		font-size: 0.72em;
	}

	.lmv-px i.dn::before {
		content: '\25BC\00a0';
		font-size: 0.72em;
	}

	/* Beside the table's side panel, four across only on very wide screens. */
	@media (min-width: 901px) and (max-width: 1560px) {
		:global(.lm.is-table) .lmv {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 1240px) {
		.lmv {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* Phones: one row that scrolls sideways, a tile at a time. */
	@media (max-width: 900px) {
		.lmv {
			grid-auto-columns: 74%;
			grid-auto-flow: column;
			grid-template-columns: none;
			margin: 0 calc(var(--lm-pad) * -1);
			padding: 2px var(--lm-pad);
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scrollbar-width: none;
			touch-action: pan-x pan-y;
		}

		.lmv::-webkit-scrollbar {
			display: none;
		}

		.lmv-tile {
			scroll-snap-align: center;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lmv-tile {
			transition: none;
		}
	}
</style>
