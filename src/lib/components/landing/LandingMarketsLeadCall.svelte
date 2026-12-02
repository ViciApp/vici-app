<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { SIDE_LABEL_KEYS, sidePercents } from '#lib/utils/landing-markets.utils.ts';
	import { formatWholeVxpMagnitude } from '#lib/utils/playground-display.utils.ts';

	/**
	 * The lead's call: Yes / No, which open the claim (the tapped side held
	 * while it is up); once the visitor called this market on the deck, what
	 * was called and what it earns.
	 */
	interface Props {
		market: Market;
		view: LandingMarketsView;
	}

	const { market, view }: Props = $props();

	const percents = $derived(sidePercents(market.yesProbability));
	const called = $derived(view.calledOf(market));
	const held = $derived(view.heldOf(market));
</script>

{#if nonNullish(called)}
	<p class="lmlk-pay">
		<b>
			{t({
				locale: $localeStore,
				key: 'landing.markets.called.with',
				params: {
					side: t({ locale: $localeStore, key: SIDE_LABEL_KEYS[called.side] }),
					amount: called.amountVxp
				}
			})}
		</b>
		{t({
			locale: $localeStore,
			key: 'landing.markets.called.earn',
			params: { amount: formatWholeVxpMagnitude(called.earnsVxp) }
		})}
	</p>
{:else}
	<div class="lmlk-cta">
		{#each ['yes', 'no'] as const as side (side)}
			<button
				class="is-{side} tap-area"
				class:is-dim={nonNullish(held) && held !== side}
				class:is-held={held === side}
				class:landing-call-hit={held === side}
				disabled={isNullish(percents)}
				onclick={() => view.oncall({ market, side })}
				type="button"
			>
				{t({ locale: $localeStore, key: SIDE_LABEL_KEYS[side] })}
			</button>
		{/each}
	</div>
{/if}

<style lang="postcss">
	.lmlk-cta {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
		pointer-events: auto;
	}

	.lmlk-cta button {
		height: var(--lml-cta-height, 46px);
		padding: 0 14px;
		border: 0;
		border-radius: var(--r-pill);
		font: 600 15px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		transition:
			transform 120ms var(--ease-vici),
			background 120ms ease,
			filter 120ms ease;
	}

	.lmlk-cta button:active:not(:disabled) {
		transform: scale(0.96);
	}

	.lmlk-cta button:disabled {
		cursor: default;
		opacity: 0.5;
	}

	.lmlk-cta button:focus-visible {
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
	.lmlk-cta .is-held {
		box-shadow: inset 0 0 0 2px currentColor;
		filter: brightness(1.2);
	}

	.lmlk-cta .is-dim {
		opacity: 0.4;
	}

	.lmlk-pay {
		margin: -6px 0 0;
		min-height: 18px;
		font: 400 13px/1.4 var(--font-display);
		color: var(--lm-quiet);
	}

	.lmlk-pay b {
		font-weight: 700;
		color: var(--parchment);
	}

	@media (pointer: coarse) {
		.lmlk-cta button {
			min-height: 44px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lmlk-cta button {
			transition: none;
		}
	}
</style>
