<script lang="ts">
	import { onMount } from 'svelte';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { ChallengeView } from '#lib/types/challenge.ts';
	import { challengeLineText } from '#lib/utils/challenge.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	interface Props {
		/** The link as the server read it; the line repeats it and adds nothing. */
		challenge: ChallengeView;
		/** The deck is the view in front; behind Markets the line steps back with it. */
		active?: boolean;
	}

	const { challenge, active = true }: Props = $props();

	const line = $derived(challengeLineText({ view: challenge, locale: $localeStore }));

	// The line rises in once its first frame has painted.
	let shown = $state(false);

	onMount(() => {
		const frame = requestAnimationFrame(() => (shown = true));

		return () => cancelAnimationFrame(frame);
	});
</script>

<aside
	class="challenge-line"
	class:is-off={!active || !shown}
	aria-hidden={!active || !shown}
	data-tid={TestId.LandingChallengeLine}
>
	<span class="eyebrow">{t({ locale: $localeStore, key: 'landing.deck.challenge.eyebrow' })}</span>
	<p class="line">{line}</p>
</aside>

<style lang="postcss">
	.challenge-line {
		position: fixed;
		top: calc(76px + env(safe-area-inset-top, 0px));
		left: 50%;
		z-index: 25;
		box-sizing: border-box;
		width: max-content;
		max-width: calc(100vw - 2 * clamp(16px, 3vw, 32px));
		padding: 10px 16px;
		border-radius: 20px;
		background: var(--film-glass);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--film-fg) 18%, transparent);
		color: var(--film-fg);
		text-align: center;
		transform: translateX(-50%);
		transition:
			opacity 240ms var(--lp-out),
			transform 240ms var(--lp-out);
		pointer-events: none;
	}

	.challenge-line.is-off {
		opacity: 0;
		transform: translate(-50%, -6px);
	}

	.eyebrow {
		display: block;
		margin-bottom: 3px;
		font: 600 13px/1.2 var(--font-display);
	}

	.line {
		margin: 0;
		font: 400 15px/1.3 var(--font-display);
		text-wrap: balance;
	}

	@media (max-width: 520px) {
		.line {
			font-size: 13px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.challenge-line {
			transition: none;
		}
	}
</style>
