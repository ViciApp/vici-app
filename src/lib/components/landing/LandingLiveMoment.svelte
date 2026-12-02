<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import LandingLiveSides from '#lib/components/landing/LandingLiveSides.svelte';
	import { LANDING_LIVE_SQUAD } from '#lib/constants/landing-live.constants.ts';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveMoment,
		LandingLiveSide,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveMomentClock } from '#lib/utils/landing-live-words.utils.ts';
	import { landingLiveEarns, landingLiveMomentSecondsLeft } from '#lib/utils/landing-live.utils.ts';

	/**
	 * The open Moment: a short question at 50 VXP with its countdown. While
	 * open, Yes / No (or the call said back); once locked, the squad's picks,
	 * sealed until then, and "You vs @name" when a friend took the other side.
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		moment: LandingLiveMoment;
		oncall: (side: LandingLiveSide) => void;
	}

	const { config, replay, moment, oncall }: Props = $props();

	const open = $derived(replay.at < moment.close);
	const call = $derived(replay.momentCalls[moment.id]);
	const left = $derived(landingLiveMomentSecondsLeft({ config, moment, at: replay.at }));
	const remaining = $derived(
		Math.max(0, Math.min(1, (moment.close - replay.at) / (moment.close - moment.open)))
	);
	const rival = $derived(
		nonNullish(call)
			? LANDING_LIVE_SQUAD.find((who) => config.squadPicks[who][moment.id] !== call.side)
			: undefined
	);

	const sideWord = (side: LandingLiveSide): string =>
		t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });
</script>

<section class="llm" data-tid={TestId.LandingLiveMoment}>
	<span class="sr-only" aria-atomic="true" aria-live="polite">
		{open
			? ''
			: [
					t({ locale: $localeStore, key: 'landing.live.moment.locked' }),
					...(nonNullish(rival)
						? [
								t({
									locale: $localeStore,
									key: 'landing.live.moment.you_vs',
									params: { who: rival }
								})
							]
						: [])
				].join('. ')}
	</span>
	<div class="llm-head">
		<small>{t({ locale: $localeStore, key: 'landing.live.moment' })}</small>
		<span>
			{open
				? t({
						locale: $localeStore,
						key: 'landing.live.moment.closes_in',
						params: { clock: landingLiveMomentClock(left) }
					})
				: t({ locale: $localeStore, key: 'landing.live.moment.locked' })}
		</span>
	</div>
	{#if open}
		<div class="llm-bar"><i style:transform="scaleX({remaining.toFixed(3)})"></i></div>
	{/if}
	<p class="llm-q">
		{t({ locale: $localeStore, key: moment.question.key, params: moment.question.params })}
	</p>
	{#if open && isNullish(call)}
		<div class="llm-sides">
			<LandingLiveSides {oncall} yesPercent={moment.yesPercent} />
		</div>
	{:else}
		<p class="llm-said">
			{#if nonNullish(call)}
				<b>
					{t({
						locale: $localeStore,
						key: 'landing.live.you_called',
						params: { side: sideWord(call.side), pct: call.percent }
					})}
				</b>
				{open
					? t({
							locale: $localeStore,
							key: 'landing.live.earns_if_right',
							params: { amount: landingLiveEarns(call.percent) }
						})
					: t({ locale: $localeStore, key: 'landing.live.moment.waiting' })}
			{:else}
				{t({ locale: $localeStore, key: 'landing.live.moment.closed_waiting' })}
			{/if}
		</p>
		{#if !open}
			<p class="llm-picks">
				{LANDING_LIVE_SQUAD.map((who) =>
					t({
						locale: $localeStore,
						key: 'landing.live.feed.pick',
						params: { who, side: sideWord(config.squadPicks[who][moment.id]) }
					})
				).join(' · ')}
				{#if nonNullish(rival)}
					<b>
						{t({ locale: $localeStore, key: 'landing.live.moment.you_vs', params: { who: rival } })}
					</b>
				{/if}
			</p>
		{/if}
	{/if}
</section>

<style lang="postcss">
	.llm {
		display: grid;
		gap: 10px;
		padding: 16px;
		border-radius: 20px;
		/* A white frame with the Live pulse spreading out from it. */
		box-shadow:
			inset 0 0 0 1.5px var(--film-white),
			0 0 0 3px color-mix(in srgb, var(--live) 35%, transparent);
	}

	@media (prefers-reduced-motion: no-preference) {
		.llm {
			animation: llm-pulse 2s var(--lp-out) infinite;
		}
	}

	@keyframes llm-pulse {
		0% {
			box-shadow:
				inset 0 0 0 1.5px var(--film-white),
				0 0 0 0 color-mix(in srgb, var(--live) 70%, transparent);
		}

		70%,
		100% {
			box-shadow:
				inset 0 0 0 1.5px var(--film-white),
				0 0 0 10px transparent;
		}
	}

	.llm-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font: 600 13px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
	}

	.llm-head small {
		font: 600 13px/1 var(--font-display);
	}

	.llm-bar {
		height: 4px;
		overflow: hidden;
		border-radius: 2px;
		background: color-mix(in srgb, var(--parchment) 16%, transparent);
	}

	.llm-bar i {
		display: block;
		width: 100%;
		height: 100%;
		background: var(--parchment);
		transform-origin: 0 50%;
		transition: transform 500ms linear;
	}

	.llm-q {
		margin: 0;
		font: 700 17px/1.25 var(--font-display);
		text-wrap: balance;
	}

	.llm-sides {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.llm-said,
	.llm-picks {
		margin: 0;
		color: var(--lm-quiet);
		font: 500 15px/1.45 var(--font-display);
	}

	.llm-said b {
		color: var(--parchment);
		font-weight: 700;
	}

	.llm-picks {
		font-size: 14px;
	}

	.llm-picks b {
		display: block;
		margin-top: 4px;
		color: var(--parchment);
		font-weight: 700;
	}

	@media (prefers-reduced-motion: reduce) {
		.llm-bar i {
			transition: none;
		}
	}
</style>
