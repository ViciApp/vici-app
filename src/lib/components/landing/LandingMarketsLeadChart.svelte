<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingMarketsHistory } from '#lib/types/landing-markets.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { leadChartLabels } from '#lib/utils/landing-markets.utils.ts';
	import {
		buildPriceChartSeries,
		formatPriceChartStart,
		PRICE_CHART_HEIGHT,
		PRICE_CHART_WIDTH,
		priceChartPath,
		priceChartYFraction
	} from '#lib/utils/price-chart.utils.ts';

	/**
	 * The lead's small chart on the front page: the past month's real line,
	 * a dashed guide at where the month opened, a dot on the live price, and
	 * its references: the opening value on the guide, the live value at the
	 * dot, the 50% line when it is in range, the dates underneath.
	 * Decorative: the lead's text already states the price, and the readable
	 * chart lives in the detail.
	 */
	interface Props {
		history: LandingMarketsHistory;
		livePercent?: number;
	}

	const { history, livePercent }: Props = $props();

	// Tight headroom: this line shows the month's shape, not where it sits on 0–100.
	const HEADROOM = 3;

	const series = $derived(buildPriceChartSeries({ yes: history.yes, xs: history.xs, livePercent }));
	const scale = $derived(
		nonNullish(series)
			? {
					lo: Math.min(...series.values) - HEADROOM,
					hi: Math.max(...series.values) + HEADROOM
				}
			: undefined
	);
	const y = (value: number): number =>
		nonNullish(scale) ? priceChartYFraction({ value, scale }) * PRICE_CHART_HEIGHT : 0;
</script>

{#if nonNullish(series) && nonNullish(scale)}
	{@const path = priceChartPath({ series, scale })}
	{@const [first] = series.values}
	{@const last = series.values[series.values.length - 1]}
	{@const labels = leadChartLabels({ values: series.values, scale })}
	<div class="lmlc" aria-hidden="true">
		<svg preserveAspectRatio="none" viewBox="0 0 {PRICE_CHART_WIDTH} {PRICE_CHART_HEIGHT}">
			<path
				class="lmlc-area"
				d="{path} L{PRICE_CHART_WIDTH},{PRICE_CHART_HEIGHT} L0,{PRICE_CHART_HEIGHT} Z"
			/>
			{#if nonNullish(labels.evenPercent)}
				{@const even = (labels.evenPercent / 100) * PRICE_CHART_HEIGHT}
				<line class="lmlc-even" x1="0" x2={PRICE_CHART_WIDTH} y1={even} y2={even} />
			{/if}
			<line class="lmlc-open" x1="0" x2={PRICE_CHART_WIDTH} y1={y(first)} y2={y(first)} />
			<path class="lmlc-line" d={path} />
		</svg>
		<span
			style:top="{labels.start.topPercent}%"
			class="lmlc-value"
			class:is-below={!labels.start.above}
		>
			{Math.round(first)}%
		</span>
		<span
			style:top="{labels.end.topPercent}%"
			class="lmlc-value is-end"
			class:is-below={!labels.end.above}
		>
			{Math.round(last)}%
		</span>
		{#if nonNullish(labels.evenPercent)}
			<span style:top="{labels.evenPercent}%" class="lmlc-value is-even">50%</span>
		{/if}
		<span style:top="{labels.end.topPercent}%" class="lmlc-end"></span>
		<span class="lmlc-axis">
			<span>
				{formatPriceChartStart({ windowStartMs: history.windowStartMs, locale: $localeStore })}
			</span>
			<span>{t({ locale: $localeStore, key: 'market.chart.now' })}</span>
		</span>
	</div>
{/if}

<style lang="postcss">
	.lmlc {
		position: relative;
		height: 112px;
		margin: 2px 10px 20px 0;
	}

	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.lmlc-area {
		fill: color-mix(in srgb, var(--parchment) 6%, transparent);
	}

	.lmlc-open {
		stroke: color-mix(in srgb, var(--parchment) 30%, transparent);
		stroke-width: 1;
		stroke-dasharray: 3 4;
		vector-effect: non-scaling-stroke;
	}

	.lmlc-even {
		stroke: color-mix(in srgb, var(--parchment) 22%, transparent);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.lmlc-line {
		fill: none;
		stroke: var(--parchment);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}

	.lmlc-value {
		position: absolute;
		left: 0;
		transform: translateY(calc(-100% - 6px));
		font: 600 12px/1 var(--font-display);
		color: var(--lm-quiet);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.lmlc-value.is-below {
		transform: translateY(6px);
	}

	.lmlc-value.is-end {
		right: 0;
		left: auto;
		color: var(--parchment);
		transform: translateY(calc(-100% - 10px));
	}

	.lmlc-value.is-end.is-below {
		transform: translateY(10px);
	}

	.lmlc-value.is-even {
		left: 50%;
	}

	.lmlc-end {
		position: absolute;
		left: 100%;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		translate: -50% -50%;
		background: var(--parchment);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--parchment) 14%, transparent);
	}

	.lmlc-axis {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		left: 0;
		display: flex;
		justify-content: space-between;
		font: 500 12px/1 var(--font-display);
		color: var(--lm-quiet);
	}

	/* Short windows keep the lead on the first screen. */
	@media (max-height: 700px) {
		.lmlc {
			display: none;
		}
	}
</style>
