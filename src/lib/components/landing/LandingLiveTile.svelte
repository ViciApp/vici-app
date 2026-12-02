<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import LandingLiveDot from '#lib/components/landing/LandingLiveDot.svelte';
	import { LANDING_LIVE_SQUAD } from '#lib/constants/landing-live.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingLiveEventConfig, LandingLiveState } from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveScoreLine, landingLiveStatus } from '#lib/utils/landing-live-words.utils.ts';

	/**
	 * A live event in the "Live now" rail: the live dot and the clock (or the
	 * open Moment's countdown), the score, the chance of the anchor question
	 * and the squad's faces. An event with footage shows a frame of it behind
	 * the text and names the game. Pressing it opens the room.
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		selected?: boolean;
		onopen: () => void;
	}

	const { config, replay, selected = false, onopen }: Props = $props();

	const status = $derived(landingLiveStatus({ config, state: replay, locale: $localeStore }));
	const price = $derived(
		replay.done
			? t({
					locale: $localeStore,
					key: 'landing.live.settled_side',
					params: {
						side: t({
							locale: $localeStore,
							key: config.result === 'yes' ? 'outcome.yes' : 'outcome.no'
						})
					}
				})
			: `${replay.percent}%`
	);
</script>

<button
	class="llt"
	class:is-done={replay.done}
	class:is-selected={selected}
	aria-pressed={selected}
	data-live-event={config.id}
	onclick={onopen}
	type="button"
>
	{#if nonNullish(config.footage)}
		<span style:background-image="url({config.footage.poster})" class="llt-frame" aria-hidden="true"
		></span>
	{/if}
	<small>
		<LandingLiveDot
			done={replay.done}
			label={t({
				locale: $localeStore,
				key: replay.done ? 'landing.live.replay' : 'landing.live.live'
			})}
		/>
		<span class="llt-clock">{status}</span>
	</small>
	{#if nonNullish(config.footage)}
		<span class="llt-kind">{t({ locale: $localeStore, key: config.kind })}</span>
	{/if}
	<b>{landingLiveScoreLine({ config, state: replay, locale: $localeStore })}</b>
	<span class="llt-row">
		<span class="llt-px">
			<b>{price}</b>
			<i>
				{t({ locale: $localeStore, key: config.tileLabel.key, params: config.tileLabel.params })}
			</i>
		</span>
		<span class="llt-faces">
			{#each LANDING_LIVE_SQUAD as handle (handle)}
				<LandingAvatar {handle} />
			{/each}
		</span>
	</span>
</button>

<style lang="postcss">
	.llt {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 10px;
		min-width: 0;
		padding: 14px;
		overflow: hidden;
		border: 0;
		border-radius: 20px;
		background: color-mix(in srgb, var(--parchment) 6%, transparent);
		color: inherit;
		text-align: left;
		font: inherit;
		cursor: pointer;
		transition:
			transform 120ms var(--ease-vici),
			background 120ms ease;
	}

	/* The live ring is drawn above the footage frame. */
	.llt::after {
		position: absolute;
		inset: 0;
		z-index: 2;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--live) 45%, transparent);
		content: '';
		pointer-events: none;
	}

	.llt.is-done::after {
		box-shadow: var(--lm-ring);
	}

	.llt.is-selected {
		background: var(--lm-pane-a);
	}

	.llt:active {
		transform: scale(0.985);
	}

	.llt:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.llt:hover {
			background: var(--lm-pane-a);
		}
	}

	.llt > :not(.llt-frame) {
		position: relative;
		z-index: 1;
	}

	.llt-frame {
		position: absolute;
		inset: 0;
		z-index: 0;
		border-radius: inherit;
		background: var(--ink-deep) center / cover no-repeat;
	}

	.llt-frame::after {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to right,
			color-mix(in srgb, var(--ink) 90%, transparent),
			color-mix(in srgb, var(--ink) 72%, transparent)
		);
		content: '';
	}

	.llt small {
		display: flex;
		gap: 8px;
		align-items: center;
		justify-content: space-between;
		width: 100%;
	}

	.llt-clock {
		min-width: 0;
		color: var(--lm-quiet);
		font: 600 13px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.llt-kind {
		margin: -4px 0 -6px;
		color: var(--lm-quiet);
		font: 400 13px/1.2 var(--font-display);
	}

	/* Two lines at most, and always two lines' room, so the tiles line up. */
	.llt > b {
		display: -webkit-box;
		min-height: 2.5em;
		overflow: hidden;
		font: 600 15px/1.25 var(--font-display);
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	.llt-row {
		display: flex;
		gap: 10px;
		align-items: end;
		justify-content: space-between;
		margin-top: auto;
	}

	.llt-px {
		display: grid;
		gap: 3px;
		justify-items: start;
		font-variant-numeric: tabular-nums;
	}

	.llt-px b {
		font: 800 20px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
	}

	.llt-px i {
		color: var(--lm-quiet);
		font: 400 13px/1 var(--font-display);
		font-style: normal;
	}

	.llt-faces {
		--lav-size: 22px;
		display: flex;
		flex: none;
	}

	.llt-faces > :global(.lav) {
		box-shadow: 0 0 0 2px var(--ink-raised);
	}

	.llt-faces > :global(.lav + .lav) {
		margin-left: -6px;
	}

	@media (max-width: 900px) {
		.llt {
			scroll-snap-align: center;
		}
	}
</style>
