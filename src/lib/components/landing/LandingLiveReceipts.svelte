<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingLiveShare from '#lib/components/landing/LandingLiveShare.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type {
		LandingLiveEventConfig,
		LandingLiveReceipt,
		LandingLiveSide,
		LandingLiveState
	} from '#lib/types/landing-live.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { landingLiveEarns } from '#lib/utils/landing-live.utils.ts';

	/**
	 * "Called it" cards: the crowd moved 10 points or more towards the
	 * viewer's earlier call (its price and how long before what proved it),
	 * or a Moment settled their way; a Moment that went the other way gets a
	 * plain card. The two newest show; a right call can be shared or claimed.
	 */
	interface Props {
		config: LandingLiveEventConfig;
		replay: LandingLiveState;
		onclaim: () => void;
	}

	const { config, replay, onclaim }: Props = $props();

	const sideWord = (side: LandingLiveSide): string =>
		t({ locale: $localeStore, key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });

	const ahead = (count: number): string =>
		t({
			locale: $localeStore,
			key:
				config.unit === 'minute'
					? count === 1
						? 'landing.live.receipt.ahead_minute_one'
						: 'landing.live.receipt.ahead_minute_other'
					: count === 1
						? 'landing.live.receipt.ahead_round_one'
						: 'landing.live.receipt.ahead_round_other',
			params: { count }
		});

	const words = (receipt: LandingLiveReceipt): { kick: string; text: string; sub?: string } => {
		switch (receipt.kind) {
			case 'called':
				return {
					kick: t({ locale: $localeStore, key: 'landing.live.receipt.called_it' }),
					text: t({
						locale: $localeStore,
						key: 'landing.live.receipt.called',
						params: {
							side: sideWord(receipt.side),
							pct: receipt.percent,
							ahead: ahead(receipt.ahead),
							cause: t({
								locale: $localeStore,
								key: receipt.cause.key,
								params: receipt.cause.params
							})
						}
					}),
					sub: t({
						locale: $localeStore,
						key: 'landing.live.receipt.crowd_now',
						params: { pct: receipt.now }
					})
				};
			case 'moment-won':
				return {
					kick: t({ locale: $localeStore, key: 'landing.live.receipt.called_it' }),
					text: t({
						locale: $localeStore,
						key: 'landing.live.receipt.moment_won',
						params: {
							side: sideWord(receipt.result),
							pct: receipt.percent,
							amount: landingLiveEarns(receipt.percent)
						}
					})
				};
			default:
				return {
					kick: t({
						locale: $localeStore,
						key: 'landing.live.receipt.moment_settled',
						params: { side: sideWord(receipt.result) }
					}),
					text: t({
						locale: $localeStore,
						key: 'landing.live.receipt.moment_lost',
						params: { side: sideWord(receipt.side), pct: receipt.percent }
					})
				};
		}
	};
</script>

{#each replay.receipts as receipt (receipt.id)}
	{@const said = words(receipt)}
	<div class="llrc" class:is-plain={receipt.kind === 'moment-lost'}>
		<small>{said.kick}</small>
		<b>{said.text}</b>
		{#if nonNullish(said.sub)}
			<span>{said.sub}</span>
		{/if}
		{#if receipt.kind !== 'moment-lost'}
			<div class="llrc-actions">
				<LandingLiveShare
					label={t({ locale: $localeStore, key: 'landing.live.share' })}
					text={t({ locale: $localeStore, key: 'landing.live.share.call' })}
					variant="link"
				/>
				<button onclick={onclaim} type="button">
					{t({ locale: $localeStore, key: 'landing.deck.claim' })}
				</button>
			</div>
		{/if}
	</div>
{/each}

<style lang="postcss">
	.llrc {
		display: grid;
		gap: 6px;
		padding: 16px;
		border-radius: 20px;
		background: var(--lm-pane-a);
		box-shadow: var(--lm-ring);
		animation:
			llrc-fade 260ms ease both,
			llrc-in 360ms var(--ease-vici) both;
	}

	@keyframes llrc-fade {
		from {
			opacity: 0;
		}
	}

	@keyframes llrc-in {
		from {
			transform: translateY(8px);
		}
	}

	.llrc small {
		font: 600 13px/1 var(--font-display);
	}

	.llrc b {
		font: 800 17px/1.2 var(--font-headline, var(--font-display));
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.llrc span {
		font: 400 15px/1.35 var(--font-display);
	}

	.llrc-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 20px;
		margin-bottom: -8px;
	}

	.llrc-actions button {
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

	@media (prefers-reduced-motion: reduce) {
		.llrc {
			animation: none;
		}
	}
</style>
