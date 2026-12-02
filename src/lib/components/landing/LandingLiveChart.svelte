<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveSide,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveMark } from '#lib/utils/landing-live-words.utils.ts';
	import { landingLiveScoreAt, landingLiveSidePrice } from '#lib/utils/landing-live.utils.ts';

	/**
	 * The live room's chance line, drawn as the event runs. At every size:
	 * the even-odds line, a pin on each jump (pulsing as it lands), the pause
	 * as a hatched strip, and the viewer's entry line with the gap to the
	 * live line shaded green when the crowd has moved their way and red when
	 * it has not. `detailed` (the expanded room on a wide screen) adds each
	 * Moment's call window and result, the friends' faces where they called,
	 * and a readout under the pointer (clock, chance, score).
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		detailed?: boolean;
	}

	const { config, replay, detailed = false }: Props = $props();

	const WIDTH = 320;
	const HEIGHT = 120;
	const PULSE_MS = 900;
	const EVEN_ODDS = 50;
	// Labels near the right edge or the top flip inwards so they stay on the chart.
	const RIGHT_FLIP = 0.76;
	const TOP_FLIP = 24;

	const share = (at: number): number => (at - config.from) / (config.to - config.from);
	const xOf = (at: number): string => (share(at) * WIDTH).toFixed(1);
	const yOf = (percent: number): string => ((1 - percent / 100) * HEIGHT).toFixed(1);
	const pct = (at: number): string => `${(share(at) * 100).toFixed(1)}%`;

	const line = $derived(
		replay.points.map(([at, percent]) => `${xOf(at)},${yOf(percent)}`).join(' ')
	);

	// The viewer's entry, on the Yes scale of the line.
	const entry = $derived.by(() => {
		const { call } = replay;

		if (isNullish(call)) {
			return;
		}

		const level = landingLiveSidePrice({ side: call.side, yes: call.percent });
		const after = replay.points.filter(([at]) => at >= call.at);
		const y = yOf(level);
		const last = after.at(-1);
		const gap =
			after.length > 0 && nonNullish(last)
				? `${xOf(call.at)},${y} ${after.map(([at, percent]) => `${xOf(at)},${yOf(percent)}`).join(' ')} ${xOf(last[0])},${y}`
				: '';

		return { call, level, y, gap };
	});

	const uid = $props.id();

	let pulsing = $state(false);
	let seenPins = 0;
	let pulseTimer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		const count = replay.pins.length;

		if (count > seenPins) {
			pulsing = true;
			clearTimeout(pulseTimer);
			pulseTimer = setTimeout(() => (pulsing = false), PULSE_MS);
		}

		seenPins = count;
	});

	$effect(() => () => clearTimeout(pulseTimer));

	let plot = $state<HTMLElement | undefined>(undefined);
	let cursor = $state<{ at: number; percent: number } | undefined>(undefined);

	const read = (event: PointerEvent): void => {
		if (!detailed || isNullish(plot) || replay.points.length === 0) {
			return;
		}

		const box = plot.getBoundingClientRect();
		const at = Math.min(
			replay.at,
			config.from +
				Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * (config.to - config.from)
		);
		const [first] = replay.points;
		const point = replay.points.findLast(([pointAt]) => pointAt <= at) ?? first;

		cursor = { at: point[0], percent: point[1] };
	};

	const readout = ({ at, percent }: { at: number; percent: number }): string =>
		[
			landingLiveMark({ config, at }),
			`${percent}%`,
			landingLiveScoreAt({ config, at }).join('–')
		].join(' · ');

	const sideWord = (side: LandingLiveSide): string =>
		t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });

	const calledAt = ({ side, percent }: { side: LandingLiveSide; percent: number }): string =>
		t({
			locale: $localeStore,
			key: 'landing.live.chart.at',
			params: { side: sideWord(side), pct: percent }
		});

	// What the drawing shows, as text for screen readers: the plot itself is decoration.
	const summary = $derived(
		[
			t({
				locale: $localeStore,
				key: 'landing.live.chart.summary',
				params: { now: readout({ at: replay.at, percent: replay.percent }) }
			}),
			...(nonNullish(entry)
				? [`${t({ locale: $localeStore, key: 'landing.live.chart.you' })}: ${calledAt(entry.call)}`]
				: []),
			...(detailed
				? Object.entries(replay.friendCalls).flatMap(([who, call]) =>
						nonNullish(call) ? [`@${who}: ${calledAt(call)}`] : []
					)
				: [])
		].join('. ')
	);
</script>

<div class="llch-wrap">
	<p class="sr-only">{summary}</p>
	<div
		bind:this={plot}
		class="llch"
		class:is-detailed={detailed}
		class:is-no={entry?.call.side === 'no'}
		aria-hidden="true"
		onpointerdown={read}
		onpointerleave={() => (cursor = undefined)}
		onpointermove={read}
	>
		<svg preserveAspectRatio="none" viewBox="0 0 {WIDTH} {HEIGHT}">
			<defs>
				<clipPath id="{uid}-above">
					<rect height={entry?.y ?? 0} width={WIDTH} x="0" y="0" />
				</clipPath>
				<clipPath id="{uid}-below">
					<rect
						height={nonNullish(entry) ? HEIGHT - Number(entry.y) : 0}
						width={WIDTH}
						x="0"
						y={entry?.y ?? 0}
					/>
				</clipPath>
			</defs>
			<line class="even" x1="0" x2={WIDTH} y1={yOf(EVEN_ODDS)} y2={yOf(EVEN_ODDS)} />
			{#if nonNullish(entry)}
				<polygon class="above" clip-path="url(#{uid}-above)" points={entry.gap} />
				<polygon class="below" clip-path="url(#{uid}-below)" points={entry.gap} />
			{/if}
			<polyline points={line} />
		</svg>
		<span class="llch-even">{`${EVEN_ODDS}%`}</span>

		<span class="llch-bands">
			{#each config.moments as moment (moment.id)}
				<span
					style:left={pct(moment.open)}
					style:width={pct(config.from + moment.close - moment.open)}
					class="llch-band"
					class:is-live={replay.at >= moment.open && replay.at < moment.close}
					class:is-on={replay.at >= moment.open}
				>
					<em>{t({ locale: $localeStore, key: 'landing.live.moment' })}</em>
				</span>
				<i
					style:left={pct(moment.settle)}
					class="llch-settle {moment.result}"
					class:is-on={replay.settled.includes(moment.id)}
				></i>
			{/each}
			<span
				style:left={pct(config.pause[0])}
				style:width={pct(config.from + config.pause[1] - config.pause[0])}
				class="llch-pause"
				class:is-on={replay.at >= config.pause[0]}
			></span>
		</span>

		{#if nonNullish(entry)}
			<span
				style:top="{100 - entry.level}%"
				style:left={pct(entry.call.at)}
				class="llch-mine"
				class:is-below={entry.level < 22}
			>
				<span>{t({ locale: $localeStore, key: 'landing.live.chart.you' })}</span>
				<span class="llch-mine-at">
					{t({
						locale: $localeStore,
						key: 'landing.live.chart.at',
						params: {
							side: t({
								locale: $localeStore,
								key: entry.call.side === 'yes' ? 'outcome.yes' : 'outcome.no'
							}),
							pct: entry.call.percent
						}
					})}
				</span>
			</span>
		{/if}

		{#each Object.entries(replay.friendCalls) as [who, call] (who)}
			{#if nonNullish(call)}
				<span
					style:left={pct(call.at)}
					style:top="{100 - landingLiveSidePrice({ side: call.side, yes: call.percent })}%"
					class="llch-friend"
				>
					<LandingAvatar handle={who} />
				</span>
			{/if}
		{/each}

		{#each replay.pins as pin, index (index)}
			<span
				style:left={pct(pin.at)}
				style:top="{100 - pin.percent}%"
				class="llch-pin"
				class:is-below={100 - pin.percent < TOP_FLIP}
				class:is-new={pulsing && index === replay.pins.length - 1}
				class:is-right={share(pin.at) > RIGHT_FLIP}
			>
				<i></i>{t({ locale: $localeStore, key: pin.label })}
				{landingLiveMark({ config, at: pin.at })}
			</span>
		{/each}

		<i
			style:left={pct(replay.at)}
			style:top="{100 - replay.percent}%"
			class="llch-dot"
			class:is-done={replay.done}
			class:is-hit={pulsing}
		></i>

		{#if nonNullish(cursor)}
			<span style:left={pct(cursor.at)} class="llch-cursor" class:is-right={share(cursor.at) > 0.7}>
				<i style:top="{100 - cursor.percent}%"></i>
				<em>{readout(cursor)}</em>
			</span>
		{/if}
	</div>
	<div class="llch-axis" aria-hidden="true">
		<span>{landingLiveMark({ config, at: config.from })}</span>
		<span>{landingLiveMark({ config, at: config.to })}</span>
	</div>
</div>

<style lang="postcss">
	.llch-wrap {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-height: 0;
	}

	.llch {
		position: relative;
		flex: 1 1 auto;
		height: var(--llch-height, 120px);
		min-height: var(--llch-min, 0px);
		margin: 14px 6px 0 0;
	}

	.llch.is-detailed {
		cursor: crosshair;
	}

	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	polyline {
		fill: none;
		stroke: var(--parchment);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}

	.even {
		stroke: color-mix(in srgb, var(--parchment) 22%, transparent);
		stroke-width: 1;
		stroke-dasharray: 2 4;
		vector-effect: non-scaling-stroke;
	}

	.above {
		fill: color-mix(in srgb, var(--film-yes) 24%, transparent);
	}

	.below {
		fill: color-mix(in srgb, var(--film-no) 24%, transparent);
	}

	.llch.is-no .above {
		fill: color-mix(in srgb, var(--film-no) 24%, transparent);
	}

	.llch.is-no .below {
		fill: color-mix(in srgb, var(--film-yes) 24%, transparent);
	}

	.llch-even {
		position: absolute;
		top: 50%;
		left: 0;
		color: var(--lm-quiet);
		font: 400 12px/1 var(--font-display);
		transform: translateY(-130%);
	}

	.llch-bands {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.llch-band {
		position: absolute;
		top: 0;
		bottom: 0;
		display: none;
		border-radius: 6px;
		background: color-mix(in srgb, var(--live) 9%, transparent);
	}

	.llch-band.is-live {
		background: color-mix(in srgb, var(--live) 20%, transparent);
	}

	.llch-band em {
		position: absolute;
		top: 5px;
		left: 5px;
		color: var(--live);
		font: 600 12px/1 var(--font-display);
		font-style: normal;
	}

	.llch.is-detailed .llch-band.is-on,
	.llch.is-detailed .llch-settle.is-on {
		display: block;
	}

	.llch-settle {
		position: absolute;
		bottom: -4px;
		display: none;
		width: 8px;
		height: 8px;
		margin-left: -4px;
		border-radius: 2px;
		transform: rotate(45deg);
	}

	.llch-settle.yes {
		background: var(--film-yes);
	}

	.llch-settle.no {
		background: var(--film-no);
	}

	.llch-pause {
		position: absolute;
		top: 0;
		bottom: 0;
		display: none;
		background: repeating-linear-gradient(
			135deg,
			color-mix(in srgb, var(--parchment) 16%, transparent) 0 3px,
			transparent 3px 6px
		);
	}

	.llch-pause.is-on {
		display: block;
	}

	.llch-mine {
		position: absolute;
		right: 0;
		display: flex;
		justify-content: flex-end;
		padding-top: 5px;
		border-top: 1px dashed color-mix(in srgb, var(--parchment) 62%, transparent);
		color: var(--parchment);
		font: 600 12px/1 var(--font-display);
		white-space: nowrap;
		pointer-events: none;
	}

	.llch-mine.is-below {
		padding: 0 0 5px;
		border-top: 0;
		border-bottom: 1px dashed color-mix(in srgb, var(--parchment) 62%, transparent);
		transform: translateY(-100%);
	}

	.llch-mine-at::before {
		content: '\00a0·\00a0';
	}

	.llch-friend {
		--lav-size: 20px;
		position: absolute;
		display: none;
		transform: translate(-50%, 6px);
	}

	.llch-friend :global(.lav) {
		box-shadow: 0 0 0 2px var(--ink-raised);
	}

	.llch.is-detailed .llch-friend {
		display: block;
	}

	.llch-pin {
		position: absolute;
		color: var(--parchment);
		font: 600 12px/1 var(--font-display);
		white-space: nowrap;
		transform: translate(-50%, calc(-100% - 8px));
	}

	.llch-pin.is-right {
		transform: translate(calc(-100% + 4px), calc(-100% - 8px));
	}

	.llch-pin.is-below {
		transform: translate(-50%, 10px);
	}

	.llch-pin.is-right.is-below {
		transform: translate(calc(-100% + 4px), 10px);
	}

	.llch-pin i {
		position: absolute;
		top: calc(100% + 5px);
		left: 50%;
		width: 7px;
		height: 7px;
		margin-left: -3.5px;
		border-radius: 50%;
		background: var(--parchment);
		box-shadow: 0 0 0 2px var(--ink-raised);
	}

	.llch-pin.is-right i {
		right: 0.5px;
		left: auto;
		margin: 0;
	}

	.llch-pin.is-below i {
		top: auto;
		bottom: calc(100% + 6.5px);
	}

	.llch-dot {
		position: absolute;
		width: 10px;
		height: 10px;
		margin: -5px 0 0 -5px;
		border-radius: 50%;
		background: var(--live);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--live) 25%, transparent);
		transition:
			left 480ms linear,
			top 480ms linear;
	}

	.llch-dot.is-done {
		background: var(--lm-quiet);
		box-shadow: none;
	}

	@keyframes llch-ring {
		from {
			box-shadow: 0 0 0 0 color-mix(in srgb, var(--parchment) 60%, transparent);
		}

		to {
			box-shadow: 0 0 0 14px transparent;
		}
	}

	.llch-pin.is-new i,
	.llch-dot.is-hit {
		animation: llch-ring 800ms ease-out;
	}

	.llch-cursor {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 0;
		border-left: 1px solid color-mix(in srgb, var(--parchment) 45%, transparent);
		pointer-events: none;
	}

	.llch-cursor i {
		position: absolute;
		left: -4.5px;
		width: 8px;
		height: 8px;
		margin-top: -4px;
		border-radius: 50%;
		background: var(--parchment);
	}

	.llch-cursor em {
		position: absolute;
		top: -19px;
		left: 8px;
		color: var(--parchment);
		font: 600 12px/1 var(--font-display);
		font-style: normal;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.llch-cursor.is-right em {
		right: 8px;
		left: auto;
	}

	.llch-axis {
		display: flex;
		justify-content: space-between;
		margin-right: 6px;
		color: var(--lm-quiet);
		font: 400 12px/1 var(--font-display);
	}

	@media (prefers-reduced-motion: reduce) {
		.llch-dot {
			transition: none;
		}

		.llch-pin.is-new i,
		.llch-dot.is-hit {
			animation: none;
		}
	}
</style>
