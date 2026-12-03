<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import { untrack } from 'svelte';
	import { MILLISECOND_IN_NANOSECONDS } from '#lib/constants/time.constants.ts';
	import { loadLanding, type LandingSnapshot } from '#lib/services/landing.services.ts';
	import { loadMarketPriceCandles } from '#lib/services/trade.services.ts';
	import { minuteWhile } from '#lib/stores/minute-while.svelte.ts';
	import type {
		LandingMarketsHistory,
		LandingMarketsHistoryRequest
	} from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { landingPriceHistory } from '#lib/utils/landing-markets.utils.ts';
	import { priceHistoryQueryWindow } from '#lib/utils/market-price-history.utils.ts';

	/**
	 * Renderless data feed of the landing Markets view: the open markets and
	 * their tags out of the landing's one read (refreshed on the shared minute
	 * tick), and the history of each series and window in `histories`, given
	 * once per mount: the week from that read, the month read on its own.
	 */
	interface Props {
		histories: LandingMarketsHistoryRequest[];
		/** Markets is on screen: the list refreshes each minute only then. */
		live?: boolean;
		onmarkets: (markets: Market[]) => void;
		ontags: (tags: Record<string, string[]>) => void;
		onhistory: (loaded: LandingMarketsHistoryRequest & { history: LandingMarketsHistory }) => void;
	}

	const { histories, live = true, onmarkets, ontags, onhistory }: Props = $props();

	let snapshot = $state<LandingSnapshot | undefined>(undefined);

	// Off screen the list keeps what it read: no refresh reads, and no
	// re-render landing under a card being swiped. Back on screen it catches up.
	const minute = minuteWhile(() => live);

	$effect(() => {
		void minute();

		let stale = false;

		void loadLanding()
			.then((read) => {
				if (stale) {
					return;
				}

				snapshot = read;
				untrack(() => {
					onmarkets(read.markets);
					ontags(read.tags);
				});
			})
			.catch(() => {
				// An unreadable landing reads as "nothing open", never a skeleton forever.
				if (!stale && isNullish(untrack(() => snapshot))) {
					untrack(() => onmarkets([]));
				}
			});

		return () => {
			stale = true;
		};
	});

	const readOnItsOwn = ({ seriesId, period }: LandingMarketsHistoryRequest): void => {
		const { startTimeNs, endTimeNs } = priceHistoryQueryWindow(period);
		const windowEndMs = Number(endTimeNs / MILLISECOND_IN_NANOSECONDS);
		const windowStartMs = Number((startTimeNs ?? endTimeNs) / MILLISECOND_IN_NANOSECONDS);

		void loadMarketPriceCandles({
			seriesId,
			period,
			onLoad: ({ response: { yes, xs } }) =>
				onhistory({ seriesId, period, history: { yes, xs, windowStartMs, windowEndMs } })
		});
	};

	// Plain bookkeeping, not state: a series and window is given once per mount.
	const requested: Record<string, true> = {};

	$effect(() => {
		const read = snapshot;

		histories
			.filter(({ seriesId, period }) => !requested[`${period}:${seriesId}`])
			.forEach((request) => {
				const { seriesId, period } = request;

				if (period === '7d') {
					// The read's week covers every market it holds: wait for it.
					if (isNullish(read)) {
						return;
					}

					requested[`${period}:${seriesId}`] = true;

					if (read.markets.some(({ id }) => id === seriesId)) {
						onhistory({
							...request,
							history: landingPriceHistory({ history: read.history, seriesId, period })
						});

						return;
					}
				}

				requested[`${period}:${seriesId}`] = true;
				readOnItsOwn(request);
			});
	});
</script>
