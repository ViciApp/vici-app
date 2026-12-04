<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import type { Snippet } from 'svelte';
	import LandingChallengeButton from '#lib/components/landing/LandingChallengeButton.svelte';
	import LandingFriendsLine from '#lib/components/landing/LandingFriendsLine.svelte';
	import LandingMarketsShare from '#lib/components/landing/LandingMarketsShare.svelte';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { minuteTick_ms } from '#lib/derived/time.derived.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingDeckCard } from '#lib/types/landing.ts';
	import { formatProbability } from '#lib/utils/format.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { formatSettlesCountdown } from '#lib/utils/market-settle.utils.ts';
	import { categoryLabel } from '#lib/utils/market-tags.utils.ts';

	interface Props {
		card: LandingDeckCard;
		/** Question and settlement clause in the reader's language. */
		title: string;
		resolution: string;
		/** The back is the face showing: it is exposed to assistive tech and its controls take focus. */
		shown?: boolean;
		backChart?: Snippet<[{ seriesId: string }]>;
		/** "Challenge a friend", beside the share button; left out without it. */
		onchallenge?: () => void;
		onflip?: () => void;
	}

	const {
		card,
		title,
		resolution,
		shown = false,
		backChart,
		onchallenge,
		onflip = () => {}
	}: Props = $props();

	const settlesLabel = $derived.by(() => {
		const settles = formatSettlesCountdown({
			expiryMs: Number(card.market.expiryDate),
			nowMs: $minuteTick_ms,
			locale: $localeStore
		});

		if (isNullish(card.entry.category)) {
			return settles;
		}

		return t({
			locale: $localeStore,
			key: 'landing.deck.back.settles',
			params: {
				category: categoryLabel({
					category: card.entry.category,
					locale: $localeStore
				}),
				settles
			}
		});
	});
</script>

<div class="back" aria-hidden={!shown} data-tid={TestId.LandingDeckCardBack} inert={!shown}>
	<div class="in">
		<div class="lead">
			<span class="cat">
				{settlesLabel}
			</span>
			<p class="question">{title}</p>
			<p class="price">
				<span class="says">{t({ locale: $localeStore, key: 'landing.deck.back.crowd_says' })}</span>
				<b>{formatProbability(card.yesPercent / 100)}</b>
				<span>{t({ locale: $localeStore, key: 'outcome.yes' })}</span>
			</p>
			{#if nonNullish(backChart)}
				<!-- A press inside the chart reads the chart: the card neither
				     drags nor flips from here. -->
				<div class="chart" data-landing-deck-no-gesture>
					{@render backChart({ seriesId: card.entry.seriesId })}
				</div>
			{/if}
		</div>
		<div class="facts">
			<!-- One band, as in the Markets detail: who called it on the left, challenge one friend or
			     share the question anywhere on the right. -->
			<div class="soc">
				<span class="soc-who">
					<LandingFriendsLine seriesId={card.entry.seriesId} variant="back" />
				</span>
				<!-- A press here challenges or shares: the card neither drags nor flips. -->
				<div class="soc-act" data-landing-deck-no-gesture>
					{#if nonNullish(onchallenge)}
						<LandingChallengeButton onclick={onchallenge} short />
					{/if}
					<LandingMarketsShare market={card.market} {title} />
				</div>
			</div>
			<dl>
				<div>
					<dt>{t({ locale: $localeStore, key: 'landing.deck.back.rule' })}</dt>
					<dd>{resolution}</dd>
				</div>
				<div>
					<dt>{t({ locale: $localeStore, key: 'market.detail.resolution.source_label' })}</dt>
					<dd>{t({ locale: $localeStore, key: 'market.detail.resolution.source_value' })}</dd>
				</div>
			</dl>
			<!-- A pointer tap anywhere on the card already flips it back and
			     never reaches this button as a click of its own; `detail` is 0
			     only for a keyboard or assistive-tech activation, the one path
			     that needs the button. -->
			<button
				class="flip"
				onclick={(event) => {
					if (event.detail === 0) {
						onflip();
					}
				}}
				type="button"
			>
				{t({ locale: $localeStore, key: 'landing.deck.back.flip_back' })}
			</button>
		</div>
	</div>
</div>

<style lang="postcss">
	.back {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-rows: minmax(0, 1fr);
		align-items: end;
		padding: var(--deck-top) var(--deck-pad) var(--deck-foot);
		background: color-mix(in srgb, var(--film-bg) 94%, transparent);
		opacity: 0;
		pointer-events: none;
		transition: opacity 240ms var(--deck-ease);
	}

	.in {
		display: flex;
		flex-direction: column;
		gap: 14px;
		width: 100%;
		max-width: 30em;
		min-height: 0;
		max-height: 100%;
		transform: translateY(10px);
		transition: transform 480ms var(--deck-ease);
	}

	:global(.landing-deck-card.is-back) .back {
		opacity: 1;
	}

	:global(.landing-deck-card.is-back) .in {
		transform: none;
	}

	:global(.landing-deck-card.is-out) .back {
		opacity: 0;
		transition: opacity 240ms var(--deck-ease);
	}

	/* 3D turn: the back is a solid face on the far side of the card. */
	:global(.landing-deck-card.is-flip3d) .back {
		background: var(--film-back);
		transform: rotateY(180deg);
		transition: none;
	}

	:global(.landing-deck-card.is-flip3d) .in {
		transform: none;
		transition: none;
	}

	/* Phones read one column: the two groups dissolve into it. */
	.lead,
	.facts {
		display: contents;
	}

	.lead > *,
	.facts > * {
		flex: none;
	}

	.cat {
		display: block;
		margin-bottom: 14px;
		color: var(--film-fg);
		font: 600 15px/1 var(--font-display);
	}

	.question {
		margin: 0;
		font: 600 clamp(15px, 1.5vw, 18px) / 1.3 var(--font-display);
		opacity: 0.85;
		text-wrap: pretty;
	}

	.price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px 12px;
		margin: 0;
	}

	.price b {
		font: 800 clamp(40px, 6vw, 64px) / 0.9 var(--font-headline, var(--font-display));
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.045em;
	}

	.price span {
		font: 400 15px/1.2 var(--font-display);
		opacity: 0.75;
	}

	.price .says {
		flex-basis: 100%;
	}

	/* The chart gives up height first, so the back always clears the top bar. */
	.in .chart {
		position: relative;
		flex: 0 1 clamp(150px, 27vh, 220px);
		min-height: 88px;
	}

	:global(.landing-deck-card.is-back) .chart {
		pointer-events: auto;
	}

	.soc {
		display: flex;
		gap: 12px;
		align-items: center;
		justify-content: space-between;
		min-width: 0;
		padding-top: 14px;
		border-top: 1px solid color-mix(in srgb, var(--film-fg) 20%, transparent);
	}

	.soc-who {
		flex: 1 1 auto;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.soc-act {
		display: flex;
		flex: none;
		gap: 10px;
		align-items: center;
	}

	:global(.landing-deck-card.is-back) .soc-act {
		pointer-events: auto;
	}

	/* The pair shares one height. */
	.soc-act :global(.landing-challenge) {
		height: 40px;
		min-height: 40px;
		border-radius: 999px;
	}

	.soc-act :global(.lmsh) {
		position: relative;
		top: auto;
		right: auto;
		width: 40px;
		height: 40px;
		background: color-mix(in srgb, var(--film-fg) 8%, transparent);
		color: var(--film-fg);
	}

	@media (hover: hover) and (pointer: fine) {
		.soc-act :global(.lmsh:not(.is-copied):hover) {
			background: color-mix(in srgb, var(--film-fg) 16%, transparent);
		}
	}

	/* "Link copied" opens above the share button, inside the column. */
	.soc-act :global(.lmsh-label) {
		top: auto;
		right: 0;
		bottom: calc(100% + 8px);
		max-width: min(70vw, 260px);
		transform: translateY(4px);
	}

	.soc-act :global(.lmsh.is-said .lmsh-label) {
		transform: none;
	}

	/* A column under about 350px: the challenge shows its icon only (its name stays for screen
	   readers), so the friends line is never cut. */
	@media (max-width: 399px), (min-width: 901px) and (max-width: 1040px) {
		.soc-act :global(.landing-challenge) {
			justify-content: center;
			width: 40px;
			padding: 0;
			gap: 0;
			font-size: 0;
		}
	}

	dl {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 10px;
		margin: 0;
		padding-top: 14px;
		border-top: 1px solid color-mix(in srgb, var(--film-fg) 20%, transparent);
	}

	dt {
		margin-bottom: 4px;
		font: 400 13px/1 var(--font-display);
		opacity: 0.6;
	}

	dd {
		margin: 0;
		font: 400 15px/1.35 var(--font-display);
	}

	.flip {
		align-self: flex-start;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 400 13px/1 var(--font-display);
		opacity: 0.55;
		cursor: inherit;
	}

	.flip:focus-visible {
		outline: 2px solid var(--film-fg);
		outline-offset: 4px;
		opacity: 1;
	}

	@media (max-height: 740px) {
		.question {
			display: none;
		}

		.in {
			gap: 10px;
		}
	}

	/* A phone that is not tall: the source and the flip-back line go, so the
	   chart keeps its height. */
	@media (max-width: 900px) {
		.in {
			gap: 12px;
		}
	}

	@media (max-width: 900px) and (max-height: 820px) {
		dl > div + div,
		.flip {
			display: none;
		}
	}

	@media (max-width: 900px) and (max-height: 700px) {
		.in .chart {
			min-height: 72px;
		}
	}

	@media (max-width: 900px) and (max-height: 600px) {
		.in {
			gap: 9px;
		}

		.in .chart {
			flex-basis: 118px;
		}
	}

	@media (max-height: 600px) {
		.price b {
			font-size: 36px;
		}

		.flip {
			display: none;
		}
	}

	/* An unfolded phone or a tablet held upright: the column sits centred. */
	@media (min-width: 561px) and (max-width: 900px) {
		.in {
			justify-self: center;
			max-width: 34em;
			margin-right: auto;
			margin-left: auto;
		}
	}

	/* Wide screens: two columns that end on the same line. Left, the
	   question, the price and the chart; right, the return and the rule. */
	@media (min-width: 901px) {
		.back {
			padding-right: clamp(32px, 6vw, 96px);
			padding-left: clamp(32px, 6vw, 96px);
		}

		.in {
			display: grid;
			grid-template-rows: minmax(0, 1fr);
			grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
			column-gap: clamp(48px, 7vw, 120px);
			align-items: end;
			max-width: 1180px;
			margin: 0 auto;
		}

		.lead,
		.facts {
			display: flex;
			flex-direction: column;
			min-height: 0;
			max-height: 100%;
		}

		.lead {
			gap: 20px;
		}

		.facts {
			gap: 18px;
		}

		.question {
			display: block;
			max-width: 24ch;
			font: 700 clamp(22px, 2.2vw, 32px) / 1.15 var(--font-headline, var(--font-display));
			letter-spacing: -0.03em;
			opacity: 1;
		}

		.price b {
			font-size: clamp(56px, 6.4vw, 88px);
		}

		.price .says {
			flex-basis: auto;
		}

		.in .chart {
			flex: 0 1 clamp(230px, 42vh, 400px);
			min-height: 150px;
		}

		dl {
			gap: 14px;
			padding-top: 18px;
		}

		dd {
			font-size: 15px;
		}
	}

	@media (min-width: 901px) and (max-height: 600px) {
		.flip {
			display: none;
		}

		.question {
			font-size: 20px;
		}

		.price b {
			font-size: 48px;
		}

		.lead {
			gap: 14px;
		}

		.facts {
			gap: 12px;
		}
	}

	/* A phone on its side: one column would run under the call bar, so the
	   back spreads across the strip between the top bar and the call bar (a
	   flipped card shows no line over the bar). Left, the settle line, the
	   price and the challenge; the chart in the middle at the strip's full
	   height, which its range buttons and axis need; the rule on the right. */
	@media (orientation: landscape) and (max-height: 500px) {
		.back {
			padding-bottom: calc(var(--deck-bar-bottom) + var(--deck-bar-height) + 12px);
		}

		/* The full height is set, not left to the content, so Safari knows it
		   and the chart fills it instead of running under the bar. */
		.in {
			display: grid;
			grid-template-areas:
				'. chart rule'
				'cat chart rule'
				'price chart rule'
				'soc chart rule';
			grid-template-rows: minmax(0, 1fr) auto auto auto;
			grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
			gap: 10px 24px;
			align-items: end;
			max-width: none;
			height: 100%;
			margin: 0;
		}

		.cat {
			grid-area: cat;
			margin-bottom: 0;
		}

		.price {
			grid-area: price;
		}

		.price .says {
			flex-basis: auto;
		}

		.in .chart {
			grid-area: chart;
			align-self: stretch;
			min-height: 0;
		}

		/* An unpriced or loading chart holds a taller floor elsewhere; here it
		   takes the strip's height. */
		.in .chart :global(.pch-empty),
		.in .chart :global(.pch-skeleton) {
			min-height: 0;
		}

		.soc {
			grid-area: soc;
			padding-top: 0;
			border-top: 0;
		}

		dl {
			grid-area: rule;
			padding-top: 0;
			border-top: 0;
		}

		dd {
			font-size: 13px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.back,
		.in {
			transition: none;
		}
	}
</style>
