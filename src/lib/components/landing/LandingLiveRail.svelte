<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingLiveTile from '#lib/components/landing/LandingLiveTile.svelte';
	import { LANDING_LIVE_UPCOMING } from '#lib/constants/landing-live.constants.ts';
	import type { MacroId } from '#lib/constants/market-taxonomy.constants.ts';
	import type { LandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveUpcomingWords } from '#lib/utils/landing-live-words.utils.ts';

	/**
	 * "Live now" between Trending and Moving now: a tile per live event the
	 * category shows, then the next event to start, whose only action is a
	 * reminder (`onremind`, with the line the claim opens with). Nothing
	 * when the category has no live event.
	 */
	interface Props {
		rooms: LandingLiveRooms;
		category?: MacroId;
		headingId: string;
		onremind: (ack: string) => void;
	}

	const { rooms, category, headingId, onremind }: Props = $props();

	const events = $derived(rooms.eventsIn(category));
	const next = $derived(
		landingLiveUpcomingWords({ event: LANDING_LIVE_UPCOMING[0], locale: $localeStore })
	);
</script>

{#if events.length > 0}
	<section class="llr" aria-labelledby={headingId}>
		<h2 id={headingId} class="llr-heading">
			{t({ locale: $localeStore, key: 'landing.live.now' })}
		</h2>
		<div class="llr-rail">
			{#each events as config (config.id)}
				{@const state = rooms.state(config.id)}
				{#if nonNullish(state)}
					<LandingLiveTile
						{config}
						onopen={() => rooms.select(config.id)}
						selected={rooms.selectedId === config.id}
						{state}
					/>
				{/if}
			{/each}
			<button class="llr-next" onclick={() => onremind(next.remindAck)} type="button">
				<small>
					{t({
						locale: $localeStore,
						key: LANDING_LIVE_UPCOMING[0].startsIn.key,
						params: { count: LANDING_LIVE_UPCOMING[0].startsIn.count }
					})}
				</small>
				<b>{next.name}</b>
				<span class="llr-remind">{t({ locale: $localeStore, key: 'landing.live.remind' })}</span>
			</button>
		</div>
	</section>
{/if}

<style lang="postcss">
	.llr {
		display: grid;
		gap: 14px;
		min-width: 0;
		margin-top: 6px;
	}

	.llr-heading {
		margin: 0;
		font: 700 18px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.02em;
	}

	.llr-rail {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
	}

	.llr-next {
		display: flex;
		flex-direction: column;
		gap: 10px;
		align-items: flex-start;
		padding: 14px;
		border: 0;
		border-radius: 22px;
		background: color-mix(in srgb, var(--parchment) 6%, transparent);
		box-shadow: var(--lm-ring);
		color: inherit;
		text-align: left;
		font: inherit;
		cursor: pointer;
	}

	.llr-next:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	.llr-next small {
		color: var(--lm-quiet);
		font: 500 13px/1 var(--font-display);
	}

	.llr-next b {
		font: 600 15px/1.25 var(--font-display);
	}

	.llr-remind {
		display: inline-flex;
		align-items: center;
		height: 36px;
		margin-top: auto;
		padding: 0 14px;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		font: 600 14px/1 var(--font-display);
	}

	/* Phones: one row that scrolls sideways, a tile at a time. */
	@media (max-width: 900px) {
		.llr-rail {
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

		.llr-rail::-webkit-scrollbar {
			display: none;
		}

		.llr-next {
			scroll-snap-align: center;
		}
	}
</style>
