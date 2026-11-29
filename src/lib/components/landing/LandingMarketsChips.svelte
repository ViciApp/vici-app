<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import type { Snippet } from 'svelte';
	import type { MacroId } from '#lib/constants/market-taxonomy.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { categoryLabel } from '#lib/utils/market-tags.utils.ts';
	import { prefersReducedMotion } from '#lib/utils/reduced-motion.utils.ts';

	/**
	 * Category filter above the Markets list: "All", then every category
	 * that has an open market. The selected one is underlined. `afterAll`
	 * goes right after "All" (the Live chip); while it is the filter in
	 * use (`othersOff`), no category is underlined. When the bar overflows,
	 * each cut edge fades, the mouse wheel scrolls it sideways, and on wide
	 * screens an arrow after it scrolls it on.
	 */
	interface Props {
		categories: MacroId[];
		selected?: MacroId;
		onselect: (category: MacroId | undefined) => void;
		afterAll?: Snippet;
		othersOff?: boolean;
	}

	const { categories, selected, onselect, afterAll, othersOff = false }: Props = $props();

	const allOn = $derived(isNullish(selected) && !othersOff);

	// Sub-pixel rounding leaves a few pixels of scroll on a bar that fits.
	const SLACK_PX = 4;
	// The arrow moves on most of a bar's width, never less than a couple of chips.
	const STEP_SHARE = 0.6;
	const MIN_STEP_PX = 160;

	let bar = $state<HTMLDivElement | undefined>(undefined);
	let cutStart = $state(false);
	let cutEnd = $state(false);

	const measure = (): void => {
		if (isNullish(bar)) {
			return;
		}

		const { scrollLeft, scrollWidth, clientWidth } = bar;

		cutStart = scrollLeft > SLACK_PX;
		cutEnd = scrollWidth - clientWidth - scrollLeft > SLACK_PX;
	};

	$effect(() => {
		if (isNullish(bar)) {
			return;
		}

		// The chips change with the categories that have open markets and with
		// the locale; each chip is observed too, since the bar's own box keeps
		// its size when only the chips' widths change.
		void categories;
		void $localeStore;
		measure();

		const observer = new ResizeObserver(measure);

		[bar, ...bar.children].forEach((element) => observer.observe(element));

		return () => observer.disconnect();
	});

	// A vertical turn moves the bar sideways while it can still move; at
	// either end the page scrolls as usual.
	const onwheel = (event: WheelEvent): void => {
		if (isNullish(bar) || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
			return;
		}

		const { scrollLeft, scrollWidth, clientWidth } = bar;
		const next = Math.min(Math.max(scrollLeft + event.deltaY, 0), scrollWidth - clientWidth);

		if (Math.abs(next - scrollLeft) < 1) {
			return;
		}

		event.preventDefault();
		bar.scrollLeft = next;
	};

	const scrollOn = (): void => {
		bar?.scrollBy({
			left: Math.max(MIN_STEP_PX, bar.clientWidth * STEP_SHARE),
			behavior: prefersReducedMotion() ? 'auto' : 'smooth'
		});
	};
</script>

<div
	bind:this={bar}
	class="lmk"
	class:is-cut-end={cutEnd}
	class:is-cut-start={cutStart}
	aria-label={t({ locale: $localeStore, key: 'landing.markets.categories' })}
	onscroll={measure}
	{onwheel}
	role="group"
>
	<button
		class:is-on={allOn}
		aria-pressed={allOn}
		onclick={() => onselect(undefined)}
		type="button"
	>
		{t({ locale: $localeStore, key: 'market.category.all' })}
	</button>
	{@render afterAll?.()}
	{#each categories as category (category)}
		<button
			class:is-on={selected === category && !othersOff}
			aria-pressed={selected === category && !othersOff}
			onclick={() => onselect(category)}
			type="button"
		>
			{categoryLabel({ category, variant: 'full', locale: $localeStore })}
		</button>
	{/each}
</div>
{#if cutEnd}
	<button
		class="lmk-more"
		aria-label={t({ locale: $localeStore, key: 'landing.markets.categories_more' })}
		onclick={scrollOn}
		type="button"
	>
		<svg
			aria-hidden="true"
			fill="none"
			height="16"
			stroke="currentColor"
			stroke-linecap="round"
			stroke-linejoin="round"
			stroke-width="1.7"
			viewBox="0 0 16 16"
			width="16"
		>
			<path d="M6 3.5 10.5 8 6 12.5" />
		</svg>
	</button>
{/if}

<style lang="postcss">
	.lmk {
		--lmk-fade-start: 0px;
		--lmk-fade-end: 0px;
		display: flex;
		flex: 1 1 auto;
		gap: 2px;
		min-width: 0;
		margin: 0 0 0 -12px;
		overflow-x: auto;
		scrollbar-width: none;
		touch-action: pan-x pan-y;
		mask-image: linear-gradient(
			90deg,
			transparent,
			var(--ink) var(--lmk-fade-start),
			var(--ink) calc(100% - var(--lmk-fade-end)),
			transparent
		);
	}

	.lmk.is-cut-start {
		--lmk-fade-start: 28px;
	}

	.lmk.is-cut-end {
		--lmk-fade-end: 28px;
	}

	.lmk::-webkit-scrollbar {
		display: none;
	}

	button {
		flex: none;
		height: 44px;
		padding: 0 12px;
		border: 0;
		border-radius: var(--r-8);
		background: none;
		color: var(--lm-quiet);
		font: 600 15px/1 var(--font-display);
		cursor: pointer;
		transition: color 160ms ease;
	}

	button.is-on {
		color: var(--parchment);
		text-decoration: underline;
		text-decoration-thickness: 1.5px;
		text-underline-offset: 7px;
	}

	button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: -2px;
	}

	.lmk-more {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		margin-left: -8px;
		padding: 0;
		border-radius: 10px;
		transition:
			color 160ms ease,
			background 160ms ease;
	}

	.lmk-more:focus-visible {
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		button:not(.is-on):hover {
			color: var(--parchment);
		}

		.lmk-more:hover {
			background: var(--lm-pane-a);
		}
	}

	/* Phones swipe the bar; the arrow is for a mouse on wide screens. */
	@media (max-width: 900px) {
		.lmk-more {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>
