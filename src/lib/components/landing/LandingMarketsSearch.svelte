<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import LandingMarketsFriendPicks from '#lib/components/landing/LandingMarketsFriendPicks.svelte';
	import LandingMarketsSearchHint from '#lib/components/landing/LandingMarketsSearchHint.svelte';
	import { landingClaimStore } from '#lib/stores/landing-claim.store.ts';
	import { getLandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import {
		isLandingSampleFriend,
		landingFriendQuery
	} from '#lib/utils/landing-sample-friends.utils.ts';

	/**
	 * The Markets search field. It sits in the page's top-bar row on wide
	 * screens and on its own row under the bar on phones; "/" focuses it
	 * (handled by `LandingMarkets`). It steps aside while the claim capsule,
	 * which opens over the same rows, is open. It finds markets or, after
	 * "@", a sample friend's calls: while a handle is being typed the
	 * matching friends show under it.
	 */
	interface Props {
		query: string;
		onquery: (query: string) => void;
		/** Receives the input so the host can focus it on "/". */
		onready?: (input: HTMLInputElement) => void;
		/** The field took focus (a phone brings the hidden bar back). */
		onfocus?: () => void;
		/** Phones: hidden while the list scrolls down. */
		hidden?: boolean;
	}

	const { query, onquery, onready, onfocus, hidden = false }: Props = $props();

	const uid = $props.id();
	// A search sets the live events aside while it is there.
	const live = getLandingLiveRooms();

	let input = $state<HTMLInputElement | undefined>(undefined);
	let focused = $state(false);

	// Reduced motion keeps the plain placeholder, which names both.
	const still = new MediaQuery('(prefers-reduced-motion: reduce)');
	const friendPrefix = $derived(landingFriendQuery(query));

	$effect(() => {
		if (input) {
			onready?.(input);
		}
	});

	// From the query itself, so a search cleared by Escape brings them back too.
	$effect(() => {
		const typed = query;

		untrack(() => live?.search(typed));
	});
</script>

<div
	class="lmq"
	class:is-aside={$landingClaimStore.open}
	class:is-hidden={hidden}
	inert={$landingClaimStore.open || hidden}
>
	<label class="sr-only" for="{uid}-q">
		{t({ locale: $localeStore, key: 'landing.markets.search.label' })}
	</label>
	<input
		bind:this={input}
		id="{uid}-q"
		autocomplete="off"
		onblur={() => (focused = false)}
		onfocus={() => {
			focused = true;
			onfocus?.();
		}}
		oninput={(event) => onquery(event.currentTarget.value)}
		placeholder={still.current
			? t({ locale: $localeStore, key: 'landing.markets.search.placeholder' })
			: ' '}
		spellcheck="false"
		type="search"
		value={query}
	/>
	{#if !still.current}
		<LandingMarketsSearchHint paused={focused} />
	{/if}
	<kbd aria-hidden="true">/</kbd>
	{#if nonNullish(friendPrefix) && !isLandingSampleFriend(friendPrefix)}
		<LandingMarketsFriendPicks
			onpick={(handle) => {
				onquery(`@${handle}`);
				input?.focus();
			}}
			prefix={friendPrefix}
		/>
	{/if}
</div>

<style lang="postcss">
	.lmq {
		position: absolute;
		top: calc(16px + env(safe-area-inset-top, 0px));
		left: 50%;
		z-index: 3;
		width: min(440px, 34vw);
		translate: -50% 0;
		transition: opacity 140ms var(--ease-vici);
	}

	/* The search comes in each time Markets opens. */
	:global(.lp-markets.is-on) .lmq {
		animation:
			lmq-fade 260ms var(--ease-vici) both,
			lmq-in 420ms var(--ease-vici) both;
	}

	.lmq.is-aside {
		opacity: 0;
	}

	@keyframes lmq-in {
		from {
			transform: translateY(-6px) scale(0.985);
		}
	}

	input {
		width: 100%;
		height: 44px;
		padding: 0 40px 0 16px;
		border: 0;
		border-radius: var(--r-pill);
		background: color-mix(in srgb, var(--parchment) 10%, transparent);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		color: var(--parchment);
		font: 500 16px/1 var(--font-display);
		outline: 0;
		touch-action: manipulation;
		appearance: none;
		-webkit-backdrop-filter: blur(24px) saturate(170%);
		backdrop-filter: blur(24px) saturate(170%);
	}

	input::placeholder {
		color: var(--lm-quiet);
	}

	/* The drawn hint gives way to whatever is typed. */
	input:not(:placeholder-shown) ~ :global(.lmqh) {
		display: none;
	}

	input:focus-visible {
		box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--parchment) 70%, transparent);
	}

	kbd {
		position: absolute;
		top: 50%;
		right: 12px;
		padding: 4px 7px;
		border-radius: var(--r-pill);
		background: var(--lm-pane-a);
		color: var(--lm-quiet);
		font: 600 12px/1 var(--font-display);
		translate: 0 -50%;
		pointer-events: none;
	}

	@media (max-width: 900px) {
		.lmq {
			top: calc(68px + env(safe-area-inset-top, 0px));
			right: var(--lm-pad);
			left: var(--lm-pad);
			width: auto;
			translate: none;
		}

		kbd {
			display: none;
		}

		.lmq {
			transition:
				opacity 200ms var(--lp-out),
				transform 200ms var(--lp-out),
				visibility 0s;
		}

		.lmq.is-hidden {
			opacity: 0;
			visibility: hidden;
			transform: translateY(-14px);
			pointer-events: none;
			transition:
				opacity 200ms var(--lp-out),
				transform 200ms var(--lp-out),
				visibility 0s linear 200ms;
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		input {
			background: var(--ink-elevated);
			-webkit-backdrop-filter: none;
			backdrop-filter: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.lp-markets.is-on) .lmq {
			animation: lmq-fade 160ms ease both;
		}

		.lmq,
		.lmq.is-hidden {
			transform: none;
			transition: none;
		}
	}

	@keyframes lmq-fade {
		from {
			opacity: 0;
		}
	}
</style>
