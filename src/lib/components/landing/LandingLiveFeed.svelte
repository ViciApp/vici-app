<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import { untrack } from 'svelte';
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveFeedItem,
		LandingLiveSide,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveMark } from '#lib/utils/landing-live-words.utils.ts';

	/**
	 * The event feed, newest first, on a timeline: match events in bold with
	 * the clock in red, rounds and Moment results in full colour, friends'
	 * calls and background lines quiet. A line arrives with a short
	 * highlight. In the expanded room the latest match event is pinned above
	 * it (`pinLast`).
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		pinLast?: boolean;
	}

	const { config, replay, pinLast = false }: Props = $props();

	const sideWord = (side: LandingLiveSide): string =>
		t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });

	const level = (item: LandingLiveFeedItem): string => {
		switch (item.kind) {
			case 'play':
				return item.major ? 'is-event' : 'is-round';
			case 'end':
				return 'is-event';
			case 'mine':
			case 'settled':
				return 'is-strong';
			case 'friend':
				return 'is-friend';
			default:
				return 'is-quiet';
		}
	};

	// The first paint shows the feed as it is (deliberately read once); only
	// lines added after it get the arrival cue.
	const firstId = untrack(() => replay.feed[0]?.id ?? 0);
</script>

{#snippet line(item: LandingLiveFeedItem)}
	{#if item.kind === 'info'}
		{t({ locale: $localeStore, key: item.text.key, params: item.text.params })}
	{:else if item.kind === 'play'}
		{#if item.major}
			<b>{t({ locale: $localeStore, key: item.text.key, params: item.text.params })}</b>
		{:else}
			{t({ locale: $localeStore, key: item.text.key, params: item.text.params })}
		{/if}
	{:else if item.kind === 'friend'}
		{t({
			locale: $localeStore,
			key: 'landing.live.feed.friend',
			params: { who: item.who, side: sideWord(item.side), pct: item.percent }
		})}
	{:else if item.kind === 'mine'}
		<i class="llf-tag">{t({ locale: $localeStore, key: 'landing.live.you' })}</i>{t({
			locale: $localeStore,
			key: item.moment ? 'landing.live.feed.mine_moment' : 'landing.live.feed.mine',
			params: { side: sideWord(item.side), pct: item.percent }
		})}
	{:else if item.kind === 'reveal'}
		{t({
			locale: $localeStore,
			key: 'landing.live.feed.revealed',
			params: {
				picks: item.picks
					.map(([who, side]) =>
						t({
							locale: $localeStore,
							key: 'landing.live.feed.pick',
							params: { who, side: sideWord(side) }
						})
					)
					.join(', ')
			}
		})}
	{:else if item.kind === 'settled'}
		<i class="llf-tag">{t({ locale: $localeStore, key: 'landing.live.moment' })}</i><b
			class={item.result}
		>
			{t({
				locale: $localeStore,
				key: 'landing.live.settled_side',
				params: { side: sideWord(item.result) }
			})}
		</b>
		{t({ locale: $localeStore, key: item.question.key, params: item.question.params })}
	{:else if item.kind === 'end'}
		<b>
			{t({
				locale: $localeStore,
				key: 'landing.live.feed.end',
				params: {
					end: t({ locale: $localeStore, key: config.endLabel }),
					score: item.score.join('–')
				}
			})}
		</b>
		{t({
			locale: $localeStore,
			key: 'landing.live.settled_end',
			params: { side: sideWord(config.result) }
		})}
	{/if}
{/snippet}

<div class="llf">
	<h3 class="llf-head">{t({ locale: $localeStore, key: 'landing.live.feed.title' })}</h3>
	{#if pinLast && nonNullish(replay.lastEvent)}
		<p class="llf-last">
			<span>{landingLiveMark({ config, at: replay.lastEvent.at })}</span>
			<span>{@render line(replay.lastEvent)}</span>
		</p>
	{/if}
	<ol class="llf-list">
		{#each replay.feed as item (item.id)}
			<li class={level(item)} class:is-new={item.id > firstId}>
				<span>{landingLiveMark({ config, at: item.at })}</span>
				<span class="llf-mark">
					{#if item.kind === 'friend'}
						<LandingAvatar handle={item.who} />
					{/if}
				</span>
				<span>{@render line(item)}</span>
			</li>
		{/each}
	</ol>
</div>

<style lang="postcss">
	.llf {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.llf-head {
		margin: 0;
		font: 700 15px/1.2 var(--font-display);
	}

	.llf-last {
		display: none;
		margin: 0;
	}

	.llf-list {
		position: relative;
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.llf-list::before {
		position: absolute;
		top: 16px;
		bottom: 16px;
		left: 50.5px;
		width: 1px;
		background: color-mix(in srgb, var(--parchment) 14%, transparent);
		content: '';
	}

	.llf-list li {
		display: grid;
		grid-template-columns: 34px 14px minmax(0, 1fr);
		gap: 10px;
		align-items: start;
		padding: 8px 0;
		border-radius: 8px;
		color: var(--lm-quiet);
		font: 500 14px/1.4 var(--font-display);
	}

	.llf-list li > span:first-child {
		font-variant-numeric: tabular-nums;
	}

	.llf-list li > span:last-child {
		min-width: 0;
	}

	.llf-list li.is-round,
	.llf-list li.is-strong {
		color: var(--parchment);
	}

	.llf-list li.is-event {
		color: var(--parchment);
		font-weight: 700;
	}

	.llf-list li.is-event > span:first-child {
		color: var(--live);
		font-weight: 700;
	}

	.llf-mark {
		position: relative;
		z-index: 1;
		display: grid;
		place-items: center;
		justify-self: center;
		width: 14px;
		height: 20px;
		--lav-size: 18px;
	}

	.llf-mark::before {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--lm-quiet);
		content: '';
	}

	.is-event .llf-mark::before {
		width: 10px;
		height: 10px;
		background: var(--live);
	}

	.is-round .llf-mark::before,
	.is-strong .llf-mark::before {
		width: 8px;
		height: 8px;
		background: var(--parchment);
	}

	.is-friend .llf-mark::before {
		display: none;
	}

	.llf-tag {
		display: inline-block;
		margin-right: 8px;
		padding: 3px 7px;
		border-radius: 6px;
		background: color-mix(in srgb, var(--parchment) 12%, transparent);
		color: var(--parchment);
		font: 700 12px/1 var(--font-display);
		font-style: normal;
		vertical-align: 1px;
	}

	b.yes {
		color: var(--film-yes);
	}

	b.no {
		color: var(--film-no);
	}

	b {
		font-weight: 700;
	}

	@keyframes llf-in {
		from {
			opacity: 0;
			transform: translateY(-6px);
		}
	}

	@keyframes llf-glow {
		from {
			background: color-mix(in srgb, var(--parchment) 12%, transparent);
		}

		to {
			background: transparent;
		}
	}

	.llf-list li.is-new {
		animation:
			llf-in 320ms var(--ease-vici),
			llf-glow 1400ms ease-out;
	}

	/* The latest event is pinned only where the expanded room fills the board. */
	@media (min-width: 901px) {
		:global(.llr-room.is-expanded) .llf-last {
			display: flex;
			gap: 12px;
			align-items: baseline;
			padding: 14px 16px;
			border-radius: 16px;
			background: var(--lm-pane-a);
			color: var(--parchment);
			font: 700 18px/1.25 var(--font-display);
		}

		:global(.llr-room.is-expanded) .llf-last > span:first-child {
			color: var(--live);
			font-variant-numeric: tabular-nums;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.llf-list li.is-new {
			animation: none;
		}
	}
</style>
