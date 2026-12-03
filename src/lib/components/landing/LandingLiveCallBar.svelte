<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingLiveSides from '#lib/components/landing/LandingLiveSides.svelte';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveSide,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveWhen } from '#lib/utils/landing-live-words.utils.ts';
	import { landingLiveEarns } from '#lib/utils/landing-live.utils.ts';

	/**
	 * The room's call bar on the anchor question: Yes / No with what each
	 * earns at the live price; once called, the call said back; frozen during
	 * a pause; at the end, the result with "Watch again" and the claim.
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		oncall: (side: LandingLiveSide) => void;
		onreplay: () => void;
		onclaim: () => void;
	}

	const { config, replay, oncall, onreplay, onclaim }: Props = $props();

	const sideWord = (side: LandingLiveSide): string =>
		t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });
</script>

<div class="llcb" class:is-done={replay.done} data-tid={TestId.LandingLiveCallBar}>
	{#if replay.done}
		<p class="llcb-said">
			<b>
				{t({
					locale: $localeStore,
					key: 'landing.live.settled_end',
					params: { side: sideWord(config.result) }
				})}
			</b>
			{t({ locale: $localeStore, key: config.endText.key, params: config.endText.params })}
		</p>
		<button class="llcb-again" onclick={onreplay} type="button">
			{t({ locale: $localeStore, key: 'landing.live.watch_again' })}
		</button>
		<button class="llcb-claim" onclick={onclaim} type="button">
			{t({ locale: $localeStore, key: 'landing.deck.claim' })}
		</button>
	{:else if nonNullish(replay.call)}
		<p class="llcb-said">
			<b>
				{t({
					locale: $localeStore,
					key: 'landing.live.you_called',
					params: { side: sideWord(replay.call.side), pct: replay.call.percent }
				})}
			</b>
			{landingLiveWhen({ config, at: replay.call.at, locale: $localeStore })}
			{t({
				locale: $localeStore,
				key: 'landing.live.earns_if_right',
				params: { amount: landingLiveEarns(replay.call.percent) }
			})}
		</p>
	{:else if replay.paused}
		<p class="llcb-paused">{t({ locale: $localeStore, key: 'landing.live.paused' })}</p>
	{:else}
		<LandingLiveSides {oncall} yesPercent={replay.percent} />
	{/if}
</div>

<style lang="postcss">
	.llcb {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.llcb-said,
	.llcb-paused {
		grid-column: 1 / -1;
		margin: 0;
		color: var(--lm-quiet);
		font: 400 15px/1.45 var(--font-display);
		text-wrap: pretty;
	}

	.llcb-said b {
		color: var(--parchment);
		font-weight: 700;
	}

	.llcb-paused {
		padding: 18px 16px;
		border-radius: 12px;
		background: var(--lm-pane-a);
		text-align: center;
	}

	.llcb-again,
	.llcb-claim {
		height: 52px;
		border: 0;
		border-radius: 999px;
		font: 600 15px/1 var(--font-display);
		cursor: pointer;
	}

	.llcb-again {
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		color: var(--parchment);
	}

	.llcb-claim {
		background: var(--parchment);
		color: var(--ink);
	}

	.llcb button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}
</style>
