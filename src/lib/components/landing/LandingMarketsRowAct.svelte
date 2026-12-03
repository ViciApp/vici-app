<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { SIDE_LABEL_KEYS, sidePercents } from '#lib/utils/landing-markets.utils.ts';

	/**
	 * A row's call: Yes / No, which open the claim, the tapped side held while
	 * it is up. Empty once this market is called on the deck.
	 */
	interface Props {
		market: Market;
		view: LandingMarketsView;
		title: string;
	}

	const { market, view, title }: Props = $props();

	const percents = $derived(sidePercents(market.yesProbability));
	const held = $derived(view.heldOf(market));

	const LABEL_KEYS = {
		yes: 'landing.markets.call_yes',
		no: 'landing.markets.call_no'
	} as const;
</script>

{#if isNullish(view.calledOf(market))}
	<span class="lmra">
		{#each ['yes', 'no'] as const as side (side)}
			<button
				class="is-{side} tap-area"
				class:is-dim={nonNullish(held) && held !== side}
				class:is-held={held === side}
				class:landing-call-hit={held === side}
				aria-label={t({ locale: $localeStore, key: LABEL_KEYS[side], params: { title } })}
				disabled={isNullish(percents)}
				onclick={() => view.oncall({ market, side })}
				type="button"
			>
				{t({ locale: $localeStore, key: SIDE_LABEL_KEYS[side] })}
			</button>
		{/each}
	</span>
{/if}

<style lang="postcss">
	.lmra {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: flex-end;
		gap: 6px;
		min-width: 112px;
	}

	button {
		height: 34px;
		padding: 0 14px;
		border: 0;
		border-radius: var(--r-pill);
		font: 600 13px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		transition:
			transform 120ms var(--ease-vici),
			background 120ms ease,
			filter 120ms ease;
	}

	button:active:not(:disabled) {
		transform: scale(0.96);
	}

	button:disabled {
		cursor: default;
		opacity: 0.5;
	}

	button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	.is-yes {
		background: color-mix(in srgb, var(--yes) 18%, transparent);
		box-shadow: inset 0 1px 0 color-mix(in srgb, var(--yes) 24%, transparent);
		color: var(--yes);
	}

	.is-no {
		background: color-mix(in srgb, var(--no) 18%, transparent);
		box-shadow: inset 0 1px 0 color-mix(in srgb, var(--no) 24%, transparent);
		color: var(--no);
	}

	@media (hover: hover) and (pointer: fine) {
		.is-yes:hover:not(:disabled) {
			background: color-mix(in srgb, var(--yes) 24%, transparent);
		}

		.is-no:hover:not(:disabled) {
			background: color-mix(in srgb, var(--no) 24%, transparent);
		}
	}

	/* The tapped side stays pressed while the claim it opened is up. */
	.is-held {
		box-shadow: inset 0 0 0 2px currentColor;
		filter: brightness(1.2);
	}

	.is-dim {
		opacity: 0.4;
	}

	@media (max-width: 900px) {
		.lmra {
			flex-wrap: wrap;
			justify-content: flex-start;
			min-width: 0;
		}

		button {
			height: 44px;
			padding: 0 20px;
			font-size: 15px;
		}
	}

	@media (pointer: coarse) {
		button {
			min-height: 44px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>
