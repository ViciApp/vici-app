<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingLiveDot from '#lib/components/landing/LandingLiveDot.svelte';
	import LandingLiveShare from '#lib/components/landing/LandingLiveShare.svelte';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * A live room's control bar, under its footage: the live marker, Invite,
	 * hide video (rooms with footage), expand and the ×. Nothing sits on the
	 * footage itself.
	 */
	interface Props {
		done: boolean;
		expanded: boolean;
		/** What Invite shares. */
		invite: string;
		videoHidden: boolean;
		/** Shows the hide video button: the room has footage. */
		onvideo?: () => void;
		onexpand: () => void;
		/** Draws the ×. */
		onclose?: () => void;
	}

	const { done, expanded, invite, videoHidden, onvideo, onexpand, onclose }: Props = $props();

	const videoLabel = $derived(
		t({
			locale: $localeStore,
			key: videoHidden ? 'landing.live.show_video' : 'landing.live.hide_video'
		})
	);
</script>

<header class="llr-head" class:is-expanded={expanded} data-tid={TestId.LandingLiveRoomBar}>
	<LandingLiveDot
		{done}
		label={t({
			locale: $localeStore,
			key: done ? 'landing.live.ended' : 'landing.live.live'
		})}
	/>
	<span class="llr-invite">
		<LandingLiveShare
			label={t({ locale: $localeStore, key: 'landing.live.invite' })}
			text={invite}
		/>
	</span>
	{#if nonNullish(onvideo)}
		<button
			class="llr-hide"
			aria-label={videoLabel}
			aria-pressed={videoHidden}
			onclick={onvideo}
			title={videoLabel}
			type="button"
		>
			<svg
				aria-hidden="true"
				fill="none"
				height="16"
				stroke="currentColor"
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="1.5"
				viewBox="0 0 16 16"
				width="16"
			>
				<rect height="8" rx="2" width="9" x="1.5" y="4" />
				<path d="M10.5 7l4-2v6l-4-2" />
				{#if videoHidden}
					<path d="M2 2l12 12" />
				{/if}
			</svg>
		</button>
	{/if}
	<button
		class="llr-expand"
		aria-label={t({
			locale: $localeStore,
			key: expanded ? 'landing.live.back_to_markets' : 'landing.live.expand'
		})}
		aria-pressed={expanded}
		onclick={onexpand}
		title={t({
			locale: $localeStore,
			key: expanded ? 'landing.live.back_to_markets' : 'landing.live.expand'
		})}
		type="button"
	>
		<svg
			aria-hidden="true"
			fill="none"
			height="16"
			stroke="currentColor"
			stroke-linecap="round"
			stroke-linejoin="round"
			stroke-width="1.6"
			viewBox="0 0 16 16"
			width="16"
		>
			{#if expanded}
				<path d="M13 7H9V3M9 7l4.5-4.5M3 9h4v4M7 9l-4.5 4.5" />
			{:else}
				<path d="M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9" />
			{/if}
		</svg>
		<span>{t({ locale: $localeStore, key: 'landing.live.back_to_markets' })}</span>
	</button>
	{#if nonNullish(onclose)}
		<button
			class="llr-close"
			aria-label={t({ locale: $localeStore, key: 'a11y.close' })}
			onclick={onclose}
			type="button"
		>
			<span aria-hidden="true">×</span>
		</button>
	{/if}
</header>

<style lang="postcss">
	.llr-head {
		display: flex;
		flex: none;
		gap: 10px;
		align-items: center;
		padding: 10px 10px 6px 22px;
		white-space: nowrap;
	}

	.llr-invite {
		margin-left: auto;
	}

	.llr-hide {
		display: inline-flex;
		align-items: center;
		height: 36px;
		padding: 0 10px;
		border: 0;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		color: var(--parchment);
		cursor: pointer;
	}

	.llr-hide[aria-pressed='true'] {
		color: var(--lm-quiet);
	}

	.llr-close {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--parchment) 12%, transparent);
		color: inherit;
		font: 400 22px/1 var(--font-display);
		cursor: pointer;
	}

	.llr-hide,
	.llr-expand,
	.llr-close {
		position: relative;
	}

	.llr-hide::after,
	.llr-expand::after,
	.llr-close::after {
		content: '';
		position: absolute;
		inset: -4px;
	}

	.llr-expand {
		display: inline-flex;
		gap: 7px;
		align-items: center;
		height: 36px;
		padding: 0 10px;
		border: 0;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		white-space: nowrap;
		cursor: pointer;
	}

	.llr-expand span {
		display: none;
	}

	.llr-head button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (min-width: 901px) {
		.llr-head.is-expanded {
			padding: 12px 16px 6px 28px;
		}

		.is-expanded .llr-expand {
			padding: 0 14px 0 11px;
		}

		.is-expanded .llr-expand span {
			display: inline;
		}
	}

	/* A short desktop window: the expanded room has no footage, so nothing
	   for the button to hide. */
	@media (min-width: 901px) and (max-height: 720px) {
		.is-expanded .llr-hide {
			display: none;
		}
	}
</style>
