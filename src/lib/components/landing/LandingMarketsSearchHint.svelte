<script lang="ts">
	import { LANDING_SEARCH_HINT_EVERY_MS } from '#lib/constants/landing-markets.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The search field's hint, drawn over the empty field because a native
	 * placeholder cannot animate: "Search" with one word that alternates
	 * every three seconds, "markets" then "@friends". It holds still while
	 * the field has focus. Decorative: the field's label says both.
	 */
	interface Props {
		paused: boolean;
	}

	const { paused }: Props = $props();

	const TARGET_KEYS = [
		'landing.markets.search.target_markets',
		'landing.markets.search.target_friends'
	] as const;

	// The catalog decides where the word goes in the sentence.
	const MARK = '\u0000';
	const [before = '', after = ''] = $derived(
		t({ locale: $localeStore, key: 'landing.markets.search.hint', params: { target: MARK } }).split(
			MARK
		)
	);

	let shown = $state(0);

	$effect(() => {
		if (paused) {
			return;
		}

		const timer = setInterval(
			() => (shown = (shown + 1) % TARGET_KEYS.length),
			LANDING_SEARCH_HINT_EVERY_MS
		);

		return () => clearInterval(timer);
	});
</script>

<span class="lmqh" aria-hidden="true">
	{before}<span class="lmqh-words">
		{#each TARGET_KEYS as key, i (key)}
			<b class:is-on={i === shown}>{t({ locale: $localeStore, key })}</b>
		{/each}
	</span>{after}
</span>

<style lang="postcss">
	.lmqh {
		position: absolute;
		top: 50%;
		left: 16px;
		color: var(--lm-quiet);
		font: 400 16px/1.2 var(--font-display);
		white-space: nowrap;
		translate: 0 -50%;
		pointer-events: none;
	}

	.lmqh-words {
		display: inline-grid;
		vertical-align: top;
	}

	.lmqh-words b {
		grid-area: 1 / 1;
		font-weight: 400;
		opacity: 0;
		transform: translateY(6px);
		transition:
			opacity 240ms ease,
			transform 240ms var(--lp-out);
	}

	.lmqh-words b.is-on {
		opacity: 1;
		transform: none;
	}
</style>
