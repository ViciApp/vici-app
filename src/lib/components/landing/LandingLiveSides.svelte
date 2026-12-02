<script lang="ts">
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingLiveSide } from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveEarns, landingLiveSidePrice } from '#lib/utils/landing-live.utils.ts';

	/**
	 * Yes and No for a live question, each with what a right 50 VXP call
	 * earns at the price: the anchor question in the call bar, a Moment in
	 * its card.
	 */
	interface Props {
		yesPercent: number;
		oncall: (side: LandingLiveSide) => void;
	}

	const { yesPercent, oncall }: Props = $props();
</script>

{#each ['yes', 'no'] as const as side (side)}
	<button class="llsd is-{side}" onclick={() => oncall(side)} type="button">
		<b>{t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' })}</b>
		<span>
			{t({
				locale: $localeStore,
				key: 'landing.markets.earns',
				params: { amount: landingLiveEarns(landingLiveSidePrice({ side, yes: yesPercent })) }
			})}
		</span>
	</button>
{/each}

<style lang="postcss">
	.llsd {
		display: grid;
		gap: 5px;
		align-content: center;
		justify-items: center;
		height: 60px;
		border: 0;
		border-radius: 12px;
		font: 400 13px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		transition: transform 120ms ease;
	}

	.llsd b {
		font: 600 17px/1 var(--font-display);
	}

	.llsd:active {
		transform: scale(0.97);
	}

	.llsd:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	.llsd.is-yes {
		background: color-mix(in srgb, var(--film-yes) 18%, transparent);
		color: var(--film-yes);
	}

	.llsd.is-no {
		background: color-mix(in srgb, var(--film-no) 18%, transparent);
		color: var(--film-no);
	}

	@media (prefers-reduced-motion: reduce) {
		.llsd {
			transition: none;
		}
	}
</style>
