<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import { getMarketActivity } from '#lib/services/market.services.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { Market, MarketActivity } from '#lib/types/market.ts';
	import { formatCompactTokenAmount } from '#lib/utils/format.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The activity behind the price: all-time volume, the last 24 hours of it
	 * and how many people hold a call. Shown once the read answers, and left
	 * out if it fails, so the panel never shows a figure it does not have.
	 */
	interface Props {
		market: Market;
	}

	const { market }: Props = $props();

	const seriesId = $derived(market.id);
	const tokenDecimals = $derived(market.token.decimals);

	let loaded = $state<{ seriesId: string; activity: MarketActivity } | undefined>();

	$effect(() => {
		const id = seriesId;
		let stale = false;

		void getMarketActivity({ seriesId: id, tokenDecimals }).then((activity) => {
			if (!stale && nonNullish(activity)) {
				loaded = { seriesId: id, activity };
			}
		});

		return () => {
			stale = true;
		};
	});

	const activity = $derived(loaded?.seriesId === seriesId ? loaded.activity : undefined);

	const vxp = (value: bigint): string =>
		t({
			locale: $localeStore,
			key: 'landing.markets.size.value',
			params: {
				amount: formatCompactTokenAmount({ value, decimals: tokenDecimals, locale: $localeStore })
			}
		});
</script>

{#if nonNullish(activity)}
	<dl class="lma">
		<div>
			<dt>{t({ locale: $localeStore, key: 'landing.markets.detail.volume' })}</dt>
			<dd>{vxp(activity.totalVolume)}</dd>
		</div>
		<div>
			<dt>{t({ locale: $localeStore, key: 'landing.markets.detail.volume_24h' })}</dt>
			<dd>{vxp(activity.volume24h)}</dd>
		</div>
		<div>
			<dt>{t({ locale: $localeStore, key: 'landing.markets.detail.callers' })}</dt>
			<dd>{new Intl.NumberFormat($localeStore).format(activity.callers)}</dd>
		</div>
	</dl>
{/if}

<style lang="postcss">
	.lma {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
		margin: 0;
		padding-top: 14px;
		box-shadow: inset 0 1px 0 color-mix(in srgb, var(--parchment) 10%, transparent);
	}

	.lma div {
		display: grid;
		align-content: space-between;
		gap: 5px;
		min-width: 0;
	}

	dt {
		font: 500 13px/1.2 var(--font-display);
		color: color-mix(in srgb, var(--parchment) 64%, transparent);
	}

	dd {
		margin: 0;
		font: 600 15px/1.2 var(--font-display);
		color: var(--parchment);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
</style>
