<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * The Markets column that scrolls: the board and the footer, under the
	 * search and the category bar, which stay in view over it. Rows dissolve
	 * just below the category bar. The arrow keys walk the markets, as in any
	 * list. It reports how far it has scrolled (`onscrolly`) and hands its
	 * element to the host (`onready`), which scrolls it back to the top.
	 */
	interface Props {
		children: Snippet;
		onscrolly: (y: number) => void;
		onready: (element: HTMLElement) => void;
	}

	const { children, onscrolly, onready }: Props = $props();

	let element = $state<HTMLElement | undefined>(undefined);

	$effect(() => {
		if (element) {
			onready(element);
		}
	});

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
			return;
		}

		const rows = [...(element?.querySelectorAll<HTMLElement>('.lm-wrap [data-series-id]') ?? [])];
		const from = rows.indexOf(event.target as HTMLElement);

		if (from < 0) {
			return;
		}

		event.preventDefault();
		rows[
			Math.max(0, Math.min(rows.length - 1, from + (event.key === 'ArrowDown' ? 1 : -1)))
		]?.focus();
	};
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={element}
	class="lm-main"
	{onkeydown}
	onscroll={() => onscrolly(element?.scrollTop ?? 0)}
>
	<div class="lm-wrap">
		{@render children()}
	</div>
</div>

<style lang="postcss">
	.lm-main {
		grid-area: 1 / 1;
		min-height: 0;
		padding: calc(var(--lm-top) + 68px) var(--lm-pad) calc(32px + var(--docked-footer-inset));
		overflow: auto;
		overscroll-behavior: contain;
		touch-action: pan-y;
		scrollbar-width: none;
		mask-image: linear-gradient(
			180deg,
			transparent 0,
			transparent calc(var(--lm-bar-top) + 46px),
			var(--ink) calc(var(--lm-bar-top) + 66px)
		);
	}

	:global(.lm.is-table) .lm-main {
		padding: calc(var(--lm-top) + 68px) 12px calc(20px + var(--docked-footer-inset))
			calc(var(--lm-pad) - 2px);
	}

	.lm-main::-webkit-scrollbar {
		display: none;
	}

	.lm-wrap {
		display: grid;
		align-content: start;
		gap: 20px;
		width: 100%;
		max-width: 1200px;
		margin: 0 auto;
	}

	:global(.lm.is-table) .lm-wrap {
		gap: 12px;
		max-width: none;
	}

	/* The front page gives the list's right side to the detail while it is open. */
	@media (min-width: 901px) {
		:global(.lm.has-detail:not(.is-table)) .lm-main {
			padding-right: 12px;
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.lm-main {
			mask-image: none;
		}
	}
</style>
