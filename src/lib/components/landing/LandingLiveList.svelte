<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingLiveDot from '#lib/components/landing/LandingLiveDot.svelte';
	import { LANDING_LIVE_UPCOMING } from '#lib/constants/landing-live.constants.ts';
	import type { LandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import {
		landingLiveScoreLine,
		landingLiveStatus,
		landingLiveUpcomingWords
	} from '#lib/utils/landing-live-words.utils.ts';
	import { categoryLabel } from '#lib/utils/market-tags.utils.ts';

	/**
	 * Markets with the Live chip on: every live event as a row ("Enter"
	 * opens its room), then the events about to start ("Remind me").
	 */
	interface Props {
		rooms: LandingLiveRooms;
		uid: string;
		/** With the line the claim opens with. */
		onremind: (ack: string) => void;
	}

	const { rooms, uid, onremind }: Props = $props();

	const upcoming = $derived(
		LANDING_LIVE_UPCOMING.map((event) => ({
			...event,
			...landingLiveUpcomingWords({ event, locale: $localeStore })
		}))
	);
</script>

<section class="lll" aria-label={t({ locale: $localeStore, key: 'landing.live.events_label' })}>
	<h2 id="{uid}-live-now" class="lll-heading">
		{t({ locale: $localeStore, key: 'landing.live.now' })}
	</h2>
	<ul class="lll-rows" aria-labelledby="{uid}-live-now">
		{#each rooms.events as config (config.id)}
			{@const state = rooms.state(config.id)}
			{#if nonNullish(state)}
				<li>
					<button
						class="lll-row"
						class:is-selected={rooms.selectedId === config.id}
						aria-pressed={rooms.selectedId === config.id}
						data-live-event={config.id}
						onclick={() => rooms.select(config.id)}
						type="button"
					>
						<span class="lll-th" aria-hidden="true">
							{categoryLabel({
								category: config.category,
								variant: 'full',
								locale: $localeStore
							}).charAt(0)}
						</span>
						<span class="lll-tx">
							<b>{landingLiveScoreLine({ config, state, locale: $localeStore })}</b>
							<small>
								<LandingLiveDot
									done={state.done}
									label={t({
										locale: $localeStore,
										key: state.done ? 'landing.live.replay' : 'landing.live.live'
									})}
								/>
								<span class="lll-clock">
									{landingLiveStatus({ config, state, locale: $localeStore })}
								</span>
								<span class="lll-meta">
									{t({
										locale: $localeStore,
										key: 'landing.live.row_meta',
										params: {
											kind: t({ locale: $localeStore, key: config.kind }),
											question: t({ locale: $localeStore, key: config.question })
										}
									})}
								</span>
							</small>
						</span>
						<span class="lll-px">{state.done ? '' : `${state.percent}%`}</span>
						<span class="lll-act">{t({ locale: $localeStore, key: 'landing.live.enter' })}</span>
					</button>
				</li>
			{/if}
		{/each}
	</ul>
	<h2 id="{uid}-live-next" class="lll-heading">
		{t({ locale: $localeStore, key: 'landing.live.up_next' })}
	</h2>
	<ul class="lll-rows" aria-labelledby="{uid}-live-next">
		{#each upcoming as event (event.name)}
			<li>
				<button class="lll-row" onclick={() => onremind(event.remindAck)} type="button">
					<span class="lll-th" aria-hidden="true">
						{categoryLabel({ category: 'sports', variant: 'full', locale: $localeStore }).charAt(0)}
					</span>
					<span class="lll-tx">
						<b>{event.name}</b>
						<small>
							{t({
								locale: $localeStore,
								key: event.startsIn.key,
								params: { count: event.startsIn.count }
							})}
						</small>
					</span>
					<span class="lll-px"></span>
					<span class="lll-act">{t({ locale: $localeStore, key: 'landing.live.remind' })}</span>
				</button>
			</li>
		{/each}
	</ul>
</section>

<style lang="postcss">
	.lll {
		display: grid;
		min-width: 0;
	}

	.lll-heading {
		margin: 22px 12px 8px;
		font: 700 18px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.02em;
	}

	.lll-heading:first-child {
		margin-top: 4px;
	}

	.lll-rows {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.lll-rows li + li {
		box-shadow: 0 -1px 0 color-mix(in srgb, var(--parchment) 6%, transparent);
	}

	.lll-row {
		display: grid;
		grid-template-columns: 48px minmax(0, 1fr) auto auto;
		gap: 14px;
		align-items: center;
		width: 100%;
		padding: 12px;
		border: 0;
		border-radius: 18px;
		background: none;
		color: inherit;
		text-align: left;
		font: inherit;
		cursor: pointer;
	}

	.lll-row.is-selected {
		background: var(--lm-pane-a);
		box-shadow: var(--lm-ring);
	}

	.lll-row:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lll-row:hover {
			background: var(--lm-pane-a);
		}
	}

	.lll-th {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 12px;
		background: var(--lm-pane-a);
		color: var(--lm-quiet);
		font: 700 18px/1 var(--font-headline, var(--font-display));
	}

	.lll-tx {
		display: grid;
		gap: 5px;
		min-width: 0;
	}

	.lll-tx b {
		font: 600 15px/1.25 var(--font-display);
	}

	.lll-tx small {
		display: flex;
		gap: 10px;
		align-items: center;
		min-width: 0;
		color: var(--lm-quiet);
		font: 500 13px/1.3 var(--font-display);
	}

	.lll-clock {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.lll-meta {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.lll-px {
		font: 800 20px/1 var(--font-headline, var(--font-display));
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.03em;
	}

	.lll-act {
		display: inline-flex;
		align-items: center;
		height: 36px;
		padding: 0 14px;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		font: 600 14px/1 var(--font-display);
		white-space: nowrap;
	}

	@media (max-width: 560px) {
		.lll-row {
			grid-template-columns: 40px minmax(0, 1fr) auto;
		}

		.lll-th {
			width: 40px;
			height: 40px;
		}

		.lll-act {
			display: none;
		}
	}
</style>
