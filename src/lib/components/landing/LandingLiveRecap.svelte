<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import LandingLiveShare from '#lib/components/landing/LandingLiveShare.svelte';
	import { LANDING_LIVE_RECAP_SCROLL_GAP_PX } from '#lib/constants/landing-live.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveSide,
		LandingLiveStanding,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLivePoints, landingLiveWho } from '#lib/utils/landing-live-words.utils.ts';
	import {
		landingLiveBestCall,
		landingLivePlayed,
		landingLiveStandings
	} from '#lib/utils/landing-live.utils.ts';

	/**
	 * The result card at the end: a podium that rises third to first, the
	 * winner's total counting up and a warm light sweeping across, fourth
	 * place as a line, a "Best call" badge on whoever made the right call at
	 * the lowest price, and a line for the viewer's own place. The reveal
	 * plays the first time the card shows (`takeReveal`, asked once); after
	 * that, and with reduced motion, the finished card shows.
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		takeReveal: () => boolean;
		onsquad: () => void;
	}

	const { config, replay, takeReveal, onsquad }: Props = $props();

	const COUNT_DELAY_MS = 1250;
	const COUNT_MS = 700;
	const REVEAL_MS = 3300;
	const PLACE_KEYS = {
		1: 'landing.live.recap.behind_2',
		2: 'landing.live.recap.behind_3'
	} as const;

	const standings = $derived(landingLiveStandings({ config, state: replay }));
	const best = $derived(landingLiveBestCall({ config, state: replay }));
	const mine = $derived(landingLiveBestCall({ config, state: replay, who: 'you' }));

	const sideWord = (side: LandingLiveSide): string =>
		t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });
	const who = (name: string): string => landingLiveWho({ who: name, locale: $localeStore });

	const head = $derived(
		t({
			locale: $localeStore,
			key: 'landing.live.recap.head',
			params: {
				end: t({ locale: $localeStore, key: config.endLabel }),
				home: config.home,
				away: config.away,
				score: replay.score.join('–')
			}
		})
	);

	const line = $derived.by(() => {
		const place = standings.findIndex((row) => row.who === 'you');

		if (place === 0) {
			return t({ locale: $localeStore, key: 'landing.live.recap.won' });
		}

		if (!landingLivePlayed(replay)) {
			return t({ locale: $localeStore, key: 'landing.live.recap.watched' });
		}

		if (place === 1 || place === 2) {
			return t({
				locale: $localeStore,
				key: PLACE_KEYS[place],
				params: {
					gap: standings[0].points - standings[place].points,
					name: who(standings[0].who)
				}
			});
		}

		return nonNullish(mine)
			? t({
					locale: $localeStore,
					key: 'landing.live.recap.best_mine',
					params: { side: sideWord(mine.side), pct: mine.percent }
				})
			: t({ locale: $localeStore, key: 'landing.live.recap.none' });
	});

	// Decided once, when the card appears.
	const playing =
		untrack(() => takeReveal()) && !new MediaQuery('(prefers-reduced-motion: reduce)').current;
	let played = $state(false);
	let counted = $state<number | undefined>(undefined);
	// Read once the count is done, never its passing totals.
	let announced = $state(false);
	let card = $state<HTMLElement | undefined>(undefined);

	// The card comes to the top of whatever scrolls it, so the reveal is seen
	// wherever the visitor had scrolled.
	const bringToTop = (element: HTMLElement): void => {
		for (let node = element.parentElement; nonNullish(node); node = node.parentElement) {
			const { overflowY } = getComputedStyle(node);

			if (
				(overflowY === 'auto' || overflowY === 'scroll') &&
				node.scrollHeight > node.clientHeight
			) {
				node.scrollTop = Math.max(
					0,
					node.scrollTop +
						element.getBoundingClientRect().top -
						node.getBoundingClientRect().top -
						LANDING_LIVE_RECAP_SCROLL_GAP_PX
				);

				return;
			}
		}
	};

	$effect(() => {
		if (nonNullish(card)) {
			bringToTop(card);
		}

		if (!playing) {
			const now = setTimeout(() => (announced = true));

			return () => clearTimeout(now);
		}

		const total = untrack(() => standings[0].points);
		let frame = 0;

		counted = 0;

		const start = setTimeout(() => {
			const from = performance.now();

			const step = (now: number) => {
				const share = Math.min(1, (now - from) / COUNT_MS);

				counted = Math.round(total * (1 - (1 - share) ** 3));

				if (share < 1) {
					frame = requestAnimationFrame(step);
				}
			};

			frame = requestAnimationFrame(step);
		}, COUNT_DELAY_MS);
		const end = setTimeout(() => {
			played = true;
			counted = undefined;
			announced = true;
		}, REVEAL_MS);

		return () => {
			clearTimeout(start);
			clearTimeout(end);
			cancelAnimationFrame(frame);
		};
	});

	const pointsShown = ({ row, place }: { row: LandingLiveStanding; place: number }): string =>
		landingLivePoints(place === 0 && nonNullish(counted) ? counted : row.points);
</script>

{#snippet step(place: number, rank: 'p1' | 'p2' | 'p3')}
	{@const row = standings[place]}
	<div class="llrp-step {rank}">
		<LandingAvatar
			handle={row.who === 'you' ? t({ locale: $localeStore, key: 'landing.live.you' }) : row.who}
		/>
		<span class="llrp-name">{who(row.who)}</span>
		{#if best?.who === row.who}
			<span class="llrp-badge">
				{t({ locale: $localeStore, key: 'landing.live.recap.best_badge' })}
			</span>
		{/if}
		<span class="llrp-points">{pointsShown({ row, place })}</span>
		<span class="llrp-stand">{place + 1}</span>
	</div>
{/snippet}

<div
	bind:this={card}
	class="llrp"
	class:is-play={playing && !played}
	class:is-won={standings[0].who === 'you'}
>
	<span class="sr-only" aria-atomic="true" aria-live="polite">
		{announced ? `${head}. ${line}` : ''}
	</span>
	<small>
		{head}
	</small>
	<b class="llrp-line">{line}</b>
	<div class="llrp-podium">
		{@render step(1, 'p2')}
		{@render step(0, 'p1')}
		{@render step(2, 'p3')}
	</div>
	<p class="llrp-fourth">
		{t({
			locale: $localeStore,
			key: 'landing.live.recap.fourth',
			params: { name: who(standings[3].who), points: landingLivePoints(standings[3].points) }
		})}
		{#if best?.who === standings[3].who}
			<span class="llrp-badge">
				{t({ locale: $localeStore, key: 'landing.live.recap.best_badge' })}
			</span>
		{/if}
	</p>
	{#if nonNullish(best)}
		<span class="llrp-best">
			{t({
				locale: $localeStore,
				key: 'landing.live.recap.best',
				params: {
					name: who(best.who),
					side: sideWord(best.side),
					pct: best.percent,
					question: t({
						locale: $localeStore,
						key: best.question.key,
						params: best.question.params
					})
				}
			})}
		</span>
	{/if}
	<div class="llrp-actions">
		<LandingLiveShare
			label={t({ locale: $localeStore, key: 'landing.live.recap.share' })}
			text={t({ locale: $localeStore, key: 'landing.live.recap.share_text' })}
			variant="link"
		/>
		<button onclick={onsquad} type="button">
			{t({ locale: $localeStore, key: 'landing.live.recap.squad' })}
		</button>
	</div>
</div>

<style lang="postcss">
	.llrp {
		position: relative;
		display: grid;
		gap: 12px;
		padding: 18px 16px 16px;
		overflow: hidden;
		border-radius: 20px;
		background: var(--lm-pane-a);
		box-shadow: var(--lm-ring);
	}

	.llrp small {
		font: 600 13px/1 var(--font-display);
	}

	.llrp-line {
		font: 800 21px/1.2 var(--font-headline, var(--font-display));
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.llrp-podium {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		align-items: end;
		margin-top: 8px;
	}

	.llrp-step {
		--lav-size: 36px;
		position: relative;
		display: grid;
		gap: 6px;
		justify-items: center;
		min-width: 0;
		text-align: center;
	}

	.llrp-step.p1 {
		--lav-size: 48px;
	}

	.llrp-name {
		max-width: 100%;
		overflow: hidden;
		font: 600 13px/1.2 var(--font-display);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.llrp-points {
		font: 800 17px/1 var(--font-headline, var(--font-display));
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.02em;
	}

	.p1 .llrp-points {
		font-size: 26px;
	}

	.llrp-stand {
		display: grid;
		place-items: center;
		width: 100%;
		border-radius: 12px 12px 6px 6px;
		background: color-mix(in srgb, var(--parchment) 12%, transparent);
		font: 800 15px/1 var(--font-headline, var(--font-display));
	}

	.p1 .llrp-stand {
		height: 60px;
		background: var(--parchment);
		color: var(--ink);
	}

	.p2 .llrp-stand {
		height: 42px;
	}

	.p3 .llrp-stand {
		height: 28px;
	}

	.llrp-badge {
		display: inline-block;
		padding: 3px 6px;
		border-radius: 6px;
		background: var(--parchment);
		color: var(--ink);
		font: 600 12px/1 var(--font-display);
		white-space: nowrap;
	}

	.llrp-fourth {
		margin: 0;
		font: 400 15px/1.4 var(--font-display);
	}

	.llrp-best {
		font: 400 15px/1.35 var(--font-display);
	}

	.llrp-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 20px;
		margin-bottom: -8px;
	}

	.llrp-actions button {
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 600 13px/1 var(--font-display);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	@keyframes llrp-rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}

	.llrp.is-play .p3 {
		animation: llrp-rise 520ms var(--ease-vici) 300ms both;
	}

	.llrp.is-play .p2 {
		animation: llrp-rise 520ms var(--ease-vici) 700ms both;
	}

	.llrp.is-play .p1 {
		animation: llrp-rise 560ms var(--ease-vici) 1100ms both;
	}

	.llrp.is-play .llrp-fourth,
	.llrp.is-play .llrp-line,
	.llrp.is-play .llrp-best,
	.llrp.is-play .llrp-actions {
		animation: llrp-rise 420ms ease-out 1750ms both;
	}

	/* One warm light sweeps across the card as the winner lands. */
	.llrp.is-play::after {
		position: absolute;
		inset: -20% -60%;
		background: linear-gradient(
			105deg,
			transparent 42%,
			color-mix(in srgb, var(--landing-accent) 30%, transparent) 50%,
			transparent 58%
		);
		content: '';
		transform: translateX(-70%);
		animation: llrp-sheen 1100ms cubic-bezier(0.3, 0, 0.2, 1) 1150ms both;
		pointer-events: none;
	}

	@keyframes llrp-sheen {
		to {
			transform: translateX(70%);
		}
	}

	@media (max-height: 720px) {
		.llrp {
			gap: 8px;
			padding: 14px 14px 12px;
		}

		.llrp-podium {
			gap: 6px;
			margin-top: 2px;
		}

		.llrp-step {
			--lav-size: 28px;
			gap: 4px;
		}

		.llrp-step.p1 {
			--lav-size: 36px;
		}

		.p1 .llrp-stand {
			height: 36px;
		}

		.p2 .llrp-stand {
			height: 26px;
		}

		.p3 .llrp-stand {
			height: 18px;
		}

		.llrp-stand {
			font-size: 13px;
		}

		.llrp-points {
			font-size: 15px;
		}

		.p1 .llrp-points {
			font-size: 20px;
		}

		.llrp-line {
			font-size: 17px;
		}
	}
</style>
