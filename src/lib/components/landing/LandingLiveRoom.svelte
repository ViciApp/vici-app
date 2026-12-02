<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import { MediaQuery } from 'svelte/reactivity';
	import LandingLiveCallBar from '#lib/components/landing/LandingLiveCallBar.svelte';
	import LandingLiveChart from '#lib/components/landing/LandingLiveChart.svelte';
	import LandingLiveFeed from '#lib/components/landing/LandingLiveFeed.svelte';
	import LandingLiveFootage from '#lib/components/landing/LandingLiveFootage.svelte';
	import LandingLiveMoment from '#lib/components/landing/LandingLiveMoment.svelte';
	import LandingLiveRecap from '#lib/components/landing/LandingLiveRecap.svelte';
	import LandingLiveReceipts from '#lib/components/landing/LandingLiveReceipts.svelte';
	import LandingLiveRoomBar from '#lib/components/landing/LandingLiveRoomBar.svelte';
	import LandingLiveSquad from '#lib/components/landing/LandingLiveSquad.svelte';
	import type { LandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveFootage as LandingLiveFootageConfig,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveClock } from '#lib/utils/landing-live-words.utils.ts';
	import { currentLandingLiveMoment } from '#lib/utils/landing-live.utils.ts';

	/**
	 * A live room, in the same place as any market's detail (the right panel
	 * on desktop, the sheet on phones): the footage pinned at the top, if the
	 * event has any; the control bar under it (the live marker, Invite, hide
	 * video, expand, the ×); the replay bar (the kind and "Sample replay",
	 * score, clock); the anchor question with its chance line; the feed; and
	 * the call bar at the bottom edge. `expanded` (remembered by the host)
	 * lays it out in two columns on wide screens: the match on the left, its
	 * footage inset at the top, kept in view; the people and the feed on the
	 * right.
	 */
	interface Props {
		rooms: LandingLiveRooms;
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		expanded: boolean;
		onexpand: () => void;
		/** Draws the × in the control bar. */
		onclose?: () => void;
		/** The id the container's `aria-labelledby` names: the room's title. */
		titleId: string;
	}

	const { rooms, config, replay, expanded, onexpand, onclose, titleId }: Props = $props();

	const wide = new MediaQuery('(min-width: 901px)');
	// Pinned at the top of the room everywhere but the expanded room on a
	// wide screen, where it moves into the match's column.
	const pinned = $derived(!(expanded && wide.current));

	const event = $derived(
		t({
			locale: $localeStore,
			key: 'landing.live.versus',
			params: { home: config.home, away: config.away }
		})
	);

	const clock = $derived.by(() => {
		if (replay.done) {
			return t({ locale: $localeStore, key: config.endLabel });
		}

		const running = landingLiveClock({ config, at: replay.at, locale: $localeStore });

		return replay.paused
			? t({
					locale: $localeStore,
					key: 'landing.live.paused_clock',
					params: { clock: running, pause: t({ locale: $localeStore, key: config.pauseLabel }) }
				})
			: running;
	});

	const move = $derived(
		nonNullish(replay.move) && replay.move.delta !== 0
			? t({
					locale: $localeStore,
					key: 'landing.live.moved',
					params: {
						delta: `${replay.move.delta > 0 ? '+' : '−'}${Math.abs(replay.move.delta)}`,
						cause: t({
							locale: $localeStore,
							key: replay.move.cause.key,
							params: replay.move.cause.params
						})
					}
				})
			: undefined
	);

	const waitlist = (): void =>
		rooms.claim(t({ locale: $localeStore, key: 'landing.live.waitlist_ack' }));

	const moment = $derived(currentLandingLiveMoment({ config, state: replay }));
	const invite = $derived(
		t({ locale: $localeStore, key: 'landing.live.share.invite', params: { event } })
	);
</script>

{#snippet footage(clip: LandingLiveFootageConfig)}
	<LandingLiveFootage
		footage={clip}
		hidden={rooms.videoHidden}
		onexpand={pinned && wide.current ? onexpand : undefined}
		onshow={() => rooms.setVideoHidden(false)}
		{pinned}
		running={!replay.done}
	/>
{/snippet}

<div class="llr-room" class:is-done={replay.done} class:is-expanded={expanded} tabindex="-1">
	<h3 id={titleId} class="sr-only">
		{t({ locale: $localeStore, key: 'landing.live.room_label', params: { event } })}
	</h3>
	{#if nonNullish(config.footage) && pinned}
		{@render footage(config.footage)}
	{/if}
	<LandingLiveRoomBar
		done={replay.done}
		{expanded}
		{invite}
		{onclose}
		{onexpand}
		onvideo={nonNullish(config.footage)
			? () => rooms.setVideoHidden(!rooms.videoHidden)
			: undefined}
		videoHidden={rooms.videoHidden}
	/>

	<div class="llr-scroll">
		<div class="llr-c1">
			{#if nonNullish(config.footage) && !pinned}
				{@render footage(config.footage)}
			{/if}
			<div class="llr-sb">
				<span class="llr-kind">
					<span>{t({ locale: $localeStore, key: config.kind })}</span>
					<span class="llr-sample">
						{t({ locale: $localeStore, key: 'landing.live.sample_replay' })}
					</span>
				</span>
				<span class="llr-team">{config.home}</span>
				<b class="llr-score">{replay.score.join('–')}</b>
				<span class="llr-team is-away">{config.away}</span>
				<span class="llr-clock">{clock}</span>
			</div>

			<section class="llr-anchor">
				<p class="llr-q">
					{t({ locale: $localeStore, key: config.question.key, params: config.question.params })}
				</p>
				<div class="llr-big">
					<b>{`${replay.percent}%`}</b>
					<span>{t({ locale: $localeStore, key: 'outcome.yes' })}</span>
					{#if nonNullish(move)}
						<em>{move}</em>
					{/if}
				</div>
				<LandingLiveChart {config} detailed={expanded && wide.current} {replay} />
			</section>
		</div>

		<div class="llr-c2">
			<div class="llr-rc">
				{#if replay.done}
					<LandingLiveRecap
						{config}
						onsquad={() =>
							rooms.claim(t({ locale: $localeStore, key: 'landing.live.recap.squad_ack' }))}
						{replay}
						takeReveal={() => rooms.takeRecapReveal(config.id)}
					/>
				{:else}
					<div class="llr-receipts" aria-live="polite">
						<LandingLiveReceipts {config} onclaim={waitlist} {replay} />
					</div>
				{/if}
			</div>
			{#if nonNullish(moment)}
				{#key moment.id}
					<LandingLiveMoment
						{config}
						{moment}
						oncall={(side) => rooms.callMoment({ id: config.id, side })}
						{replay}
					/>
				{/key}
			{/if}
			<LandingLiveSquad {config} {invite} {replay} />
			<LandingLiveFeed {config} pinLast={expanded && wide.current} {replay} />
			<p class="llr-fine">{t({ locale: $localeStore, key: 'landing.live.fine' })}</p>
		</div>
	</div>

	<div class="llr-foot">
		<LandingLiveCallBar
			{config}
			oncall={(side) => rooms.call({ id: config.id, side })}
			onclaim={waitlist}
			onreplay={() => rooms.replay(config.id)}
			{replay}
		/>
	</div>
</div>

<style lang="postcss">
	.llr-room {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		color: var(--parchment);
		outline: none;
	}

	.llr-scroll {
		display: grid;
		flex: 1 1 auto;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 16px;
		min-height: 0;
		padding: 6px 22px 16px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}

	.llr-scroll::-webkit-scrollbar {
		display: none;
	}

	/* One column: the two halves interleave by `order` (the match, the
	   people, the anchor, the feed). */
	.llr-c1,
	.llr-c2 {
		display: contents;
	}

	.llr-sb {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		gap: 6px 12px;
		align-items: center;
		order: 1;
		padding: 14px 16px;
		border-radius: 18px;
		background: var(--lm-pane-a);
	}

	.llr-kind,
	.llr-clock {
		grid-column: 1 / -1;
		justify-self: center;
		font: 500 13px/1 var(--font-display);
	}

	/* The kind and "Sample replay" each hold together, so a narrow panel
	   breaks the line only between them. */
	.llr-kind {
		color: var(--lm-quiet);
		line-height: 1.3;
		text-align: center;
		text-wrap: balance;
	}

	.llr-kind > span {
		white-space: nowrap;
	}

	.llr-sample::before {
		content: '· ';
	}

	.llr-clock {
		color: var(--live);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.is-done .llr-clock {
		color: var(--lm-quiet);
	}

	.llr-team {
		font: 600 15px/1.2 var(--font-display);
	}

	.llr-team.is-away {
		text-align: right;
	}

	.llr-score {
		font: 800 30px/1 var(--font-headline, var(--font-display));
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.02em;
	}

	.llr-anchor {
		display: grid;
		gap: 12px;
		order: 4;
	}

	.llr-q {
		margin: 0;
		font: 800 22px/1.12 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
		text-wrap: balance;
	}

	.llr-big {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
		align-items: baseline;
	}

	.llr-big b {
		font: 800 40px/1 var(--font-headline, var(--font-display));
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.03em;
	}

	.llr-big span {
		color: var(--lm-quiet);
		font: 500 14px/1 var(--font-display);
	}

	.llr-big em {
		font: 600 13px/1 var(--font-display);
		font-style: normal;
		font-variant-numeric: tabular-nums;
	}

	.llr-rc {
		display: grid;
		gap: 10px;
		order: 2;
	}

	.llr-rc:empty,
	.llr-rc:has(> .llr-receipts:empty) {
		display: none;
	}

	.llr-receipts {
		display: grid;
		gap: 10px;
	}

	.llr-c2 > :global(.llm) {
		order: 3;
	}

	.llr-c2 > :global(.llsq) {
		order: 5;
	}

	.llr-c2 > :global(.llf) {
		order: 6;
	}

	.llr-fine {
		order: 7;
		margin: 0;
		color: var(--lm-quiet);
		font: 500 13px/1.45 var(--font-display);
	}

	.llr-foot {
		flex: none;
		padding: 14px 22px calc(18px + var(--docked-footer-inset));
		box-shadow: inset 0 1px 0 var(--lm-line);
	}

	/* Expanded on a wide screen: two columns, the match on the left filling
	   the height (the chart takes what is left), the people and the feed
	   scrolling on the right. */
	@media (min-width: 901px) {
		.is-expanded .llr-scroll {
			grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr);
			grid-template-rows: minmax(0, 1fr);
			align-items: stretch;
			gap: 0 36px;
			padding: 10px 28px 0;
			overflow: hidden;
		}

		.is-expanded .llr-c1,
		.is-expanded .llr-c2 {
			display: flex;
			flex-direction: column;
			gap: 18px;
			min-width: 0;
			min-height: 0;
			padding-bottom: 20px;
			overflow-y: auto;
			overscroll-behavior: contain;
			scrollbar-width: none;
		}

		.is-expanded .llr-c1::-webkit-scrollbar,
		.is-expanded .llr-c2::-webkit-scrollbar {
			display: none;
		}

		.is-expanded .llr-sb {
			flex: none;
		}

		.is-expanded .llr-anchor {
			display: flex;
			flex: 1 0 auto;
			flex-direction: column;
			--llch-min: 180px;
		}

		.is-expanded .llr-anchor > :global(.llch-wrap) {
			flex: 1 1 0;
		}

		.is-expanded .llr-anchor :global(.llch) {
			margin-top: 22px;
			height: auto;
		}

		.is-expanded .llr-q {
			font-size: 30px;
		}

		.is-expanded .llr-big b {
			font-size: 56px;
		}

		.is-expanded .llr-score {
			font-size: 40px;
		}

		.is-expanded .llr-team {
			font-size: 18px;
		}

		.is-expanded .llr-foot {
			padding: 14px 28px calc(18px + var(--docked-footer-inset));
		}

		.is-expanded .llr-foot > :global(.llcb) {
			max-width: 560px;
		}
	}

	/* A short desktop window: the question and the price share a row, so the
	   chart and its axis both fit. */
	@media (min-width: 901px) and (max-height: 720px) {
		.is-expanded .llr-q {
			font-size: 22px;
		}

		.is-expanded .llr-big b {
			font-size: 40px;
		}

		.is-expanded .llr-score {
			font-size: 30px;
		}

		.is-expanded .llr-sb {
			padding: 8px 16px;
		}

		.is-expanded .llr-anchor {
			--llch-min: 140px;
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-rows: auto minmax(0, 1fr);
			gap: 8px 16px;
			align-items: center;
		}

		.is-expanded .llr-q {
			grid-area: 1 / 1;
		}

		.is-expanded .llr-big {
			grid-area: 1 / 2;
			justify-content: flex-end;
			justify-self: end;
			max-width: 60%;
		}

		.is-expanded .llr-anchor > :global(.llch-wrap) {
			grid-column: 1 / -1;
			grid-row: 2;
			align-self: stretch;
		}

		.is-expanded .llr-team {
			font-size: 15px;
		}

		.is-expanded .llr-c1 {
			gap: 12px;
			padding-bottom: 6px;
		}

		/* The chart keeps to its lines: no band labels, no friends' faces,
		   and "You" without its price. */
		.llr-room.is-expanded :global(.llch.is-detailed .llch-band em),
		.llr-room.is-expanded :global(.llch.is-detailed .llch-friend),
		.llr-room.is-expanded :global(.llch.is-detailed .llch-mine-at) {
			display: none;
		}
	}
</style>
