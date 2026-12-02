<script lang="ts">
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import LandingLiveShare from '#lib/components/landing/LandingLiveShare.svelte';
	import { LANDING_LIVE_SQUAD } from '#lib/constants/landing-live.constants.ts';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingLiveEventConfig, LandingLiveState } from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLivePoints, landingLiveWho } from '#lib/utils/landing-live-words.utils.ts';
	import { landingLiveStandings } from '#lib/utils/landing-live.utils.ts';

	/**
	 * The squad for this event: the viewer and three sample friends, ranked
	 * by VXP won or lost so far, rows sliding to their new place. Under it,
	 * "+ Invite a friend".
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		/** What the invite says. */
		invite: string;
	}

	const { config, replay, invite }: Props = $props();

	const ROW_HEIGHT = 44;
	const people = ['you', ...LANDING_LIVE_SQUAD] as const;

	const standings = $derived(landingLiveStandings({ config, state: replay }));
	const placeOf = (who: string): number => standings.findIndex((row) => row.who === who);
	const pointsOf = (who: string): number => standings.find((row) => row.who === who)?.points ?? 0;

	const calls = $derived([replay.call, ...Object.values(replay.friendCalls)]);
	const yes = $derived(calls.filter((call) => call?.side === 'yes').length);
	const no = $derived(calls.filter((call) => call?.side === 'no').length);
</script>

<section class="llsq" data-tid={TestId.LandingLiveSquad}>
	<div class="llsq-head">
		<b>{t({ locale: $localeStore, key: 'landing.live.squad.title' })}</b>
		{#if yes + no > 0}
			<span>
				{t({ locale: $localeStore, key: 'landing.live.squad.split', params: { yes, no } })}
			</span>
		{/if}
	</div>
	<ol style:height="{people.length * ROW_HEIGHT}px" class="llsq-table">
		{#each people as who (who)}
			<li style:transform="translateY({placeOf(who) * ROW_HEIGHT}px)" class:is-me={who === 'you'}>
				<span class="llsq-rank">{placeOf(who) + 1}</span>
				<LandingAvatar
					handle={who === 'you' ? t({ locale: $localeStore, key: 'landing.live.you' }) : who}
				/>
				<span>{landingLiveWho({ who, locale: $localeStore })}</span>
				<b>{landingLivePoints(pointsOf(who))}</b>
			</li>
		{/each}
	</ol>
	<LandingLiveShare
		label={t({ locale: $localeStore, key: 'landing.live.squad.invite' })}
		text={invite}
		variant="dashed"
	/>
	<p class="llsq-note">{t({ locale: $localeStore, key: 'landing.live.squad.note' })}</p>
</section>

<style lang="postcss">
	.llsq {
		display: grid;
		gap: 10px;
	}

	.llsq-head {
		display: flex;
		gap: 10px;
		align-items: baseline;
		justify-content: space-between;
		color: var(--lm-quiet);
		font: 500 13px/1.2 var(--font-display);
	}

	.llsq-head b {
		color: var(--parchment);
		font: 700 15px/1.2 var(--font-display);
	}

	.llsq-table {
		position: relative;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.llsq-table li {
		--lav-size: 22px;
		position: absolute;
		top: 0;
		right: 0;
		left: 0;
		display: grid;
		grid-template-columns: 16px auto minmax(0, 1fr) auto;
		gap: 10px;
		align-items: center;
		height: 44px;
		padding: 0 12px;
		border-radius: 12px;
		font: 500 15px/1 var(--font-display);
		transition: transform 420ms var(--ease-vici);
	}

	.llsq-table li.is-me {
		background: var(--lm-pane-a);
		font-weight: 700;
	}

	.llsq-rank {
		color: var(--lm-quiet);
		font: 600 13px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
	}

	.llsq-table b {
		font: 700 15px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
	}

	.llsq-note {
		margin: 0;
		color: var(--lm-quiet);
		font: 500 13px/1.4 var(--font-display);
	}

	@media (prefers-reduced-motion: reduce) {
		.llsq-table li {
			transition: none;
		}
	}
</style>
