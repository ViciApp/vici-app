<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { pinToVisualViewport } from '#lib/actions/pin-to-visual-viewport.ts';
	import { LANDING_MARKETS_PHONE_QUERY } from '#lib/constants/landing-markets.constants.ts';
	import { TestId } from '#lib/constants/test-ids.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { createFocusTrap } from '#lib/utils/focus-trap.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The one container of the Markets detail. On wide screens a glass panel
	 * beside the list: always there in the table, opened by a market on the
	 * front page and closed with its ×. Under 900px a bottom sheet over a
	 * dimmed board, closed with its ×, a tap on the board, or by dragging its
	 * handle strip down. It stays mounted while closed, so the sheet can slide
	 * away with its market still on it. The open sheet is a modal dialog: focus
	 * moves into it, Tab stays in it and goes back to where it was on close.
	 */
	interface Props {
		id: string;
		titleId: string;
		open: boolean;
		/** Closes on the ×, the scrim and the drag: everywhere but the table's panel on wide screens. */
		closable: boolean;
		/**
		 * The × sits in the panel's top corner. Off when the content draws its
		 * own: a live room keeps it in its control bar, under its footage.
		 */
		cornerClose?: boolean;
		onclose: () => void;
		children: Snippet;
	}

	const { id, titleId, open, closable, cornerClose = true, onclose, children }: Props = $props();

	const sheet = new MediaQuery(LANDING_MARKETS_PHONE_QUERY);
	const modal = $derived(sheet.current && open);

	let panelEl = $state<HTMLElement | undefined>(undefined);

	$effect(() => {
		if (!modal || isNullish(panelEl)) {
			return;
		}

		const trap = createFocusTrap(panelEl);

		trap.activate();

		return () => trap.deactivate();
	});

	// A drag on the handle strip past this closes the sheet.
	const DRAG_CLOSE_PX = 80;

	let dragFrom = $state<{ pointerId: number; y: number } | undefined>(undefined);
	let dragPx = $state(0);

	const ondragstart = (event: PointerEvent): void => {
		dragFrom = { pointerId: event.pointerId, y: event.clientY };
		dragPx = 0;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	};

	const ondragmove = (event: PointerEvent): void => {
		if (dragFrom?.pointerId === event.pointerId) {
			dragPx = Math.max(0, event.clientY - dragFrom.y);
		}
	};

	const ondragend = (event: PointerEvent): void => {
		if (isNullish(dragFrom) || dragFrom.pointerId !== event.pointerId) {
			return;
		}

		const close = dragPx > DRAG_CLOSE_PX;

		dragFrom = undefined;
		dragPx = 0;

		if (close) {
			onclose();
		}
	};
</script>

{#if closable}
	<button
		class="lmp-scrim"
		class:is-open={open}
		aria-hidden="true"
		data-tid={TestId.LandingMarketsSheetScrim}
		onclick={onclose}
		tabindex="-1"
		type="button"
	></button>
{/if}

<!-- On phones the dock is the visible viewport, which iOS measures apart
     from the layout one, so the sheet sits above the browser's own bars;
     on wide screens it lays out nothing of its own. -->
<div class="lmp-dock" use:pinToVisualViewport>
	<section
		bind:this={panelEl}
		{id}
		style:translate={dragPx > 0 ? `0 ${dragPx}px` : undefined}
		class="lmp"
		class:is-closable={closable && cornerClose}
		class:is-dragging={dragPx > 0}
		class:is-open={open}
		aria-labelledby={titleId}
		aria-modal={modal ? 'true' : undefined}
		inert={!open}
		role={sheet.current ? 'dialog' : undefined}
		tabindex="-1"
	>
		<div
			class="lmp-grip"
			aria-hidden="true"
			data-tid={TestId.LandingMarketsSheetHandle}
			onpointercancel={ondragend}
			onpointerdown={ondragstart}
			onpointermove={ondragmove}
			onpointerup={ondragend}
		></div>
		{#if closable && cornerClose}
			<button
				class="lmp-close"
				aria-label={t({ locale: $localeStore, key: 'a11y.close' })}
				onclick={onclose}
				type="button"
			>
				<span aria-hidden="true">×</span>
			</button>
		{/if}
		{@render children()}
	</section>
</div>

<style lang="postcss">
	.lmp-dock {
		display: contents;
	}

	/* With a ×: the header's buttons move 48px in, and the title keeps 44px
	   more room on its right, the ×'s own width. */
	.lmp {
		--lmp-close-room: 0px;
		--lmp-close-title-room: 0px;
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 0;
		margin: calc(var(--lm-top) + 10px) var(--lm-pad) calc(16px + var(--docked-footer-inset)) 4px;
		overflow: hidden;
		border-radius: 20px;
		background: var(--ink-elevated);
		box-shadow:
			var(--lm-ring),
			0 40px 80px -50px color-mix(in srgb, var(--ink-deep) 90%, transparent);
	}

	.lmp.is-closable {
		--lmp-close-room: 48px;
		--lmp-close-title-room: 44px;
	}

	.lmp:not(.is-open) {
		display: none;
	}

	.lmp-grip,
	.lmp-scrim {
		display: none;
	}

	.lmp-close {
		position: absolute;
		top: 8px;
		right: 10px;
		z-index: 3;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		font: 400 26px/1 var(--font-display);
		cursor: pointer;
	}

	/* Over a market's picture the close button gets a dark disc. */
	.lmp:has(:global(.lmd-wall)) .lmp-close {
		background: color-mix(in srgb, var(--ink-deep) 62%, transparent);
	}

	.lmp-close:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: -2px;
	}

	/* Short windows, a phone on its side included: the whole panel scrolls,
	   the call bar at its end, so it never covers the question or the chart. */
	@media (min-width: 901px) and (max-height: 700px),
		(orientation: landscape) and (max-height: 500px) {
		.lmp {
			overflow-y: auto;
			scrollbar-width: none;
		}

		.lmp::-webkit-scrollbar {
			display: none;
		}

		.lmp > :global(.lmd-scroll) {
			flex: none;
			overflow: visible;
		}
	}

	/* Phones: a bottom sheet of denser glass over a darker board, with a
	   handle strip that drags down to close. */
	@media (max-width: 900px) {
		/* Over the search too (z 3), so nothing behind the open sheet takes a tap. */
		.lmp-dock {
			position: fixed;
			top: 0;
			left: 0;
			z-index: 5;
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			width: 100%;
			/* `pinToVisualViewport` sets the visible size; this is its fallback. */
			height: 100dvh;
			pointer-events: none;
		}

		.lmp,
		.lmp:not(.is-open) {
			position: relative;
			display: flex;
			/* Under the top bar, which stays drawn over the board. */
			max-height: min(85%, calc(100% - var(--lm-nav) - 8px));
			margin: 0;
			border-radius: 20px 20px 0 0;
			background: color-mix(
				in srgb,
				color-mix(in srgb, var(--parchment) 5%, var(--ink-elevated)) 88%,
				transparent
			);
			box-shadow:
				inset 0 0 0 1px color-mix(in srgb, var(--parchment) 10%, transparent),
				inset 0 1px 0 color-mix(in srgb, var(--parchment) 30%, transparent),
				0 -30px 70px -30px color-mix(in srgb, var(--ink-deep) 90%, transparent);
			transform: translate3d(0, 103%, 0);
			transition: transform 240ms var(--ease-vici);
			pointer-events: auto;
			-webkit-backdrop-filter: blur(26px) saturate(150%);
			backdrop-filter: blur(26px) saturate(150%);
		}

		.lmp.is-open {
			transform: none;
			transition: transform 480ms cubic-bezier(0.32, 0.72, 0, 1);
		}

		.lmp.is-dragging {
			transition: none;
		}

		.lmp-grip {
			position: relative;
			z-index: 2;
			display: block;
			flex: none;
			height: 36px;
			margin-bottom: -12px;
			cursor: grab;
			touch-action: none;
		}

		.lmp-grip::before {
			content: '';
			position: absolute;
			top: 10px;
			left: 50%;
			width: 40px;
			height: 5px;
			border-radius: 3px;
			translate: -50% 0;
			background: color-mix(in srgb, var(--parchment) 36%, transparent);
		}

		.lmp > :global(.lmd-scroll) {
			padding-top: 8px;
		}

		/* Over a picture the handle floats, so the picture runs to the sheet's
		   top edge under it; the body starts lower by the same amount. */
		.lmp:has(:global(.lmd-wall)) .lmp-grip {
			position: absolute;
			top: 0;
			right: 0;
			left: 0;
			margin: 0;
		}

		.lmp:has(:global(.lmd-wall)) .lmp-grip::before {
			background: color-mix(in srgb, var(--parchment) 60%, transparent);
		}

		.lmp:has(:global(.lmd-wall)) > :global(.lmd-scroll) {
			padding-top: 32px;
		}

		.lmp-close {
			top: 28px;
			font-size: 24px;
			background: color-mix(in srgb, var(--parchment) 7%, transparent);
		}

		.lmp-scrim {
			position: fixed;
			inset: 0;
			z-index: 4;
			display: block;
			padding: 0;
			border: 0;
			background: color-mix(in srgb, var(--ink-deep) 68%, transparent);
			opacity: 0;
			pointer-events: none;
			transition: opacity 240ms var(--ease-vici);
		}

		.lmp-scrim.is-open {
			opacity: 1;
			pointer-events: auto;
		}
	}

	/* A phone on its side: the sheet keeps the side gutter, so the notch or
	   the Dynamic Island covers none of it, and stays a readable width. */
	@media (max-width: 900px) and (orientation: landscape) and (max-height: 500px) {
		.lmp-dock {
			align-items: center;
		}

		.lmp,
		.lmp:not(.is-open) {
			width: min(100% - 2 * var(--lm-pad), 640px);
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.lmp,
		.lmp:not(.is-open) {
			background: var(--ink-elevated);
			-webkit-backdrop-filter: none;
			backdrop-filter: none;
		}
	}

	@media (prefers-contrast: more) {
		.lmp,
		.lmp:not(.is-open) {
			background: var(--ink-elevated);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lmp,
		.lmp.is-open,
		.lmp:not(.is-open) {
			transition: none;
		}

		.lmp-scrim {
			transition: opacity 120ms ease;
		}
	}
</style>
