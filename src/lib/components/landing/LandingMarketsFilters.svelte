<script lang="ts">
	import { nonNullish } from '@dfinity/utils';
	import LandingLiveChip from '#lib/components/landing/LandingLiveChip.svelte';
	import LandingMarketsChips from '#lib/components/landing/LandingMarketsChips.svelte';
	import type { LandingMarketsLayout } from '#lib/constants/landing-markets.constants.ts';
	import type { MacroId } from '#lib/constants/market-taxonomy.constants.ts';
	import { getLandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The row above the Markets board: the category filter, and on wide
	 * screens the switch between the front page and the table. It stays in
	 * view under the search while the list scrolls under it (on phones it
	 * moves up under the top bar while the search is hidden), lined up with
	 * the list's column; nothing is drawn behind it, since the list's fade
	 * ends just below it.
	 */
	interface Props {
		categories: MacroId[];
		category?: MacroId;
		oncategory: (category: MacroId | undefined) => void;
		layout: LandingMarketsLayout;
		/** Wide screens only: phones always show the front page. */
		canSwitch: boolean;
		onlayout: (layout: LandingMarketsLayout) => void;
	}

	const { categories, category, oncategory, layout, canSwitch, onlayout }: Props = $props();

	// The live events' chip goes right after "All"; choosing a category leaves them.
	const live = getLandingLiveRooms();

	const pickCategory = (value: MacroId | undefined): void => {
		live?.pickCategory(value);

		oncategory(value);
	};
</script>

<div class="lmf-bar">
	<div class="lmf">
		{#if categories.length > 0 || nonNullish(live)}
			<LandingMarketsChips
				{categories}
				onselect={pickCategory}
				othersOff={live?.only}
				selected={category}
			>
				{#snippet afterAll()}
					{#if nonNullish(live)}
						<LandingLiveChip rooms={live} />
					{/if}
				{/snippet}
			</LandingMarketsChips>
		{:else}
			<span class="lmf-fill"></span>
		{/if}

		{#if canSwitch}
			<div
				class="lmf-layout"
				aria-label={t({ locale: $localeStore, key: 'landing.markets.layout.label' })}
				role="group"
			>
				<button
					class="tap-area"
					class:is-on={layout === 'front'}
					aria-label={t({ locale: $localeStore, key: 'landing.markets.layout.front' })}
					aria-pressed={layout === 'front'}
					onclick={() => onlayout('front')}
					title={t({ locale: $localeStore, key: 'landing.markets.layout.front' })}
					type="button"
				>
					<svg
						aria-hidden="true"
						fill="none"
						height="18"
						stroke="currentColor"
						stroke-linecap="round"
						stroke-width="1.6"
						viewBox="0 0 20 20"
						width="18"
					>
						<rect height="6.5" rx="1.6" width="14" x="3" y="3.5" />
						<path d="M3 13.5h14M3 16.8h9" />
					</svg>
				</button>
				<button
					class="tap-area"
					class:is-on={layout === 'table'}
					aria-label={t({ locale: $localeStore, key: 'landing.markets.layout.table' })}
					aria-pressed={layout === 'table'}
					onclick={() => onlayout('table')}
					title={t({ locale: $localeStore, key: 'landing.markets.layout.table' })}
					type="button"
				>
					<svg
						aria-hidden="true"
						fill="none"
						height="18"
						stroke="currentColor"
						stroke-linecap="round"
						stroke-width="1.6"
						viewBox="0 0 20 20"
						width="18"
					>
						<path d="M3 5h14M3 10h14M3 15h14" />
					</svg>
				</button>
			</div>
		{/if}
	</div>
</div>

<style lang="postcss">
	/* Lined up with the list: the same padding, the same column width. */
	.lmf-bar {
		position: absolute;
		top: calc(var(--lm-bar-top) + 2px);
		right: 0;
		left: 0;
		z-index: 2;
		/* Both ends named: an absolute box's open end would reach the grid's edge. */
		grid-area: 1 / 1 / 2 / 2;
		padding: 0 var(--lm-pad);
		transition: top 200ms var(--lp-out);
	}

	:global(.lm.is-table) .lmf-bar {
		padding: 0 12px 0 calc(var(--lm-pad) - 2px);
	}

	@media (min-width: 901px) {
		:global(.lm.has-detail:not(.is-table)) .lmf-bar {
			padding-right: 12px;
		}
	}

	.lmf {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
		max-width: 1200px;
		margin: 0 auto;
	}

	:global(.lm.is-table) .lmf {
		max-width: none;
	}

	.lmf-fill {
		flex: 1 1 auto;
	}

	.lmf-layout {
		display: flex;
		flex: none;
		gap: 2px;
	}

	.lmf-layout button {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		padding: 0;
		border: 0;
		border-radius: 12px;
		background: none;
		color: var(--lm-quiet);
		cursor: pointer;
		transition:
			color 120ms ease,
			background 120ms ease;
	}

	.lmf-layout button.is-on {
		background: var(--lm-pane-a);
		color: var(--parchment);
	}

	.lmf-layout button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmf-layout button:not(.is-on):hover {
			color: var(--parchment);
		}
	}

	@media (pointer: coarse) {
		.lmf-layout button {
			width: 44px;
			height: 44px;
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.lmf-bar {
			background: var(--ink);
			box-shadow: 0 0 0 8px var(--ink);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lmf-bar,
		.lmf-layout button {
			transition: none;
		}
	}
</style>
