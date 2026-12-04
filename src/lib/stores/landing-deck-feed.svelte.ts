import {
	LANDING_DECK_APPLY_TIMEOUT_MS,
	LANDING_DECK_REFRESH_INTERVAL_MS,
	LANDING_DECK_RETRY_MS
} from '#lib/constants/landing.constants.ts';
import { minuteTick_ms } from '#lib/derived/time.derived.ts';
import { loadLanding, type LandingSnapshot } from '#lib/services/landing.services.ts';
import type { LandingDeckCard, LandingDeckSeries } from '#lib/types/landing.ts';
import type { Market } from '#lib/types/market.ts';
import { onIdleOutsideGesture, startPolling } from '#lib/utils/async.utils.ts';
import { isTopClipLoaded } from '#lib/utils/landing-deck-clip.utils.ts';
import type { DeckItem } from '#lib/utils/landing-deck-table.utils.ts';
import { toLandingDeckCard } from '#lib/utils/landing-deck.utils.ts';
import { landingPriceHistory } from '#lib/utils/landing-markets.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { fromStore } from 'svelte/store';

/**
 * Live data behind the landing deck: the curated series, out of the
 * landing's one read, refreshed while the tab is visible.
 *
 * `cards` holds only the series that can be shown honestly (loaded, Yes/No,
 * open, released and priced), in curated order; a series that fails is
 * simply absent. `ready` turns true once every series has answered one way
 * or the other, which is when the deck can tell which card comes first.
 */
export class LandingDeckFeed {
	readonly #series: readonly LandingDeckSeries[];
	readonly #markets = new SvelteMap<string, Market>();
	readonly #histories = new SvelteMap<string, NonNullable<LandingDeckCard['history']>>();
	readonly #answered = new SvelteSet<string>();
	// Series whose clip no longer needs the network.
	readonly #clipsLoaded = new SvelteSet<string>();
	// A scheduled series joins the deck within a minute of its start.
	readonly #now = fromStore(minuteTick_ms);

	readonly cards: LandingDeckCard[] = $derived.by(() =>
		this.#series
			.map((entry) =>
				toLandingDeckCard({
					entry,
					market: this.#markets.get(entry.seriesId),
					history: this.#histories.get(entry.seriesId),
					now: this.#now.current
				})
			)
			.filter(nonNullish)
	);

	readonly ready: boolean = $derived.by(() =>
		this.#series.every(({ seriesId }) => this.#answered.has(seriesId))
	);

	constructor(series: readonly LandingDeckSeries[]) {
		this.#series = series;
	}

	card(seriesId: string): LandingDeckCard | undefined {
		return this.cards.find(({ entry }) => entry.seriesId === seriesId);
	}

	clipLoaded(seriesId: string): void {
		this.#clipsLoaded.add(seriesId);
	}

	/**
	 * The card underneath loads its clip only once this is true, so the film on
	 * screen gets the whole bandwidth before the next one starts.
	 */
	topClipLoaded(items: readonly DeckItem[]): boolean {
		return isTopClipLoaded({
			items,
			loaded: this.#clipsLoaded,
			card: (seriesId) => this.card(seriesId)
		});
	}

	/** Read now, then keep the prices fresh. Returns the stop function. */
	start(): () => void {
		const stopPolling = startPolling({
			onLoad: async () => {
				// A hidden tab shows nothing: skip the read, keep the schedule.
				if (!document.hidden) {
					await this.#load();
				}
			},
			onShouldUseSlowInterval: () => Promise.resolve(false),
			fastIntervalMs: LANDING_DECK_REFRESH_INTERVAL_MS,
			slowIntervalMs: LANDING_DECK_REFRESH_INTERVAL_MS,
			runImmediately: true
		});

		this.#stopped = false;

		return () => {
			this.#stopped = true;
			clearTimeout(this.#retry);
			stopPolling();
		};
	}

	#retry: ReturnType<typeof setTimeout> | undefined;
	#stopped = false;

	// A retry honours what the polling does: nothing once the feed is stopped,
	// and no read while the tab is hidden (it tries again when it comes back).
	#scheduleRetry(): void {
		clearTimeout(this.#retry);

		if (this.#stopped) {
			return;
		}

		this.#retry = setTimeout(() => {
			if (this.#stopped) {
				return;
			}

			if (document.hidden) {
				this.#scheduleRetry();

				return;
			}

			void this.#load();
		}, LANDING_DECK_RETRY_MS);
	}

	async #load(): Promise<void> {
		const snapshot = await loadLanding().catch(() => undefined);

		// A read that failed or timed out is no answer: an empty deck would hand
		// the page over to Markets. Until the first read lands the deck keeps its
		// film and tries again soon; after it, the cards keep what they show.
		if (isNullish(snapshot) && !this.ready) {
			this.#scheduleRetry();

			return;
		}

		// Read everything first, then apply it in one go once no finger is
		// down: a price refresh never re-renders a card mid-swipe.
		await new Promise<void>((resolve) => {
			onIdleOutsideGesture({
				run: () => {
					if (nonNullish(snapshot)) {
						this.#apply(snapshot);
					}

					this.#series.forEach(({ seriesId }) => this.#answered.add(seriesId));
					resolve();
				},
				timeout_ms: LANDING_DECK_APPLY_TIMEOUT_MS
			});
		});
	}

	/** A series that is no longer open leaves the deck: the read holds only open ones. */
	#apply({ markets, history }: LandingSnapshot): void {
		this.#series.forEach(({ seriesId }) => {
			const market = markets.find(({ id }) => id === seriesId);

			if (isNullish(market)) {
				this.#markets.delete(seriesId);
				this.#histories.delete(seriesId);

				return;
			}

			const { yes, xs } = landingPriceHistory({ history, seriesId, period: '1d' });

			this.#markets.set(seriesId, market);
			this.#histories.set(seriesId, { yes, xs });
		});
	}
}
