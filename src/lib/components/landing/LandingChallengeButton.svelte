<script lang="ts">
	import { Send } from '@lucide/svelte/icons';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	interface Props {
		onclick: () => void;
		/** Reads "Challenge" beside a share button; the full name stays its accessible name. */
		short?: boolean;
	}

	const { onclick, short = false }: Props = $props();

	/**
	 * "Challenge a friend" on the landing: a quiet outlined chip on its own
	 * line, clearly a button but below Yes / No and the gold claim button. It
	 * takes the colour of the text around it.
	 */
</script>

<button
	class="landing-challenge tap-area"
	aria-label={short ? t({ locale: $localeStore, key: 'challenge.action.label' }) : undefined}
	{onclick}
	type="button"
>
	<Send aria-hidden="true" size={14} strokeWidth={1.6} />
	{t({ locale: $localeStore, key: short ? 'challenge.action.short' : 'challenge.action.label' })}
</button>

<style lang="postcss">
	.landing-challenge {
		position: relative;
		display: flex;
		flex: none;
		gap: 7px;
		align-items: center;
		width: max-content;
		max-width: 100%;
		height: 32px;
		margin: 0;
		padding: 0 12px 0 10px;
		border: 0;
		border-radius: 999px;
		background: none;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 34%, transparent);
		color: inherit;
		font: 600 13px/1 var(--font-display);
		white-space: nowrap;
		cursor: pointer;
		transition:
			background 120ms var(--ease-vici),
			box-shadow 120ms var(--ease-vici),
			transform 120ms var(--ease-vici);
	}

	/* A touch leaves :hover stuck on the chip after the claim capsule closes. */
	@media (hover: hover) and (pointer: fine) {
		.landing-challenge:hover {
			background: color-mix(in srgb, currentColor 10%, transparent);
			box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 55%, transparent);
		}
	}

	.landing-challenge:active {
		transform: scale(0.97);
	}

	.landing-challenge:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.landing-challenge {
			transition: none;
		}
	}

	/* A finger gets the full 44px target. */
	@media (pointer: coarse) {
		.landing-challenge {
			min-height: 44px;
		}
	}
</style>
