<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import type { Snippet } from 'svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The one container of the Markets detail. On wide screens a glass panel
	 * beside the list: always there in the table, opened by a market on the
	 * front page and closed with its ×. Under 900px a bottom sheet over a
	 * dimmed board, closed with its ×, a tap on the board, or by dragging its
	 * handle strip down. It stays mounted while closed, so the sheet can slide
	 * away with its market still on it.
	 */
	interface Props {
		id: string;
		titleId: string;
		open: boolean;
		/** Shows the ×: everywhere but the table's panel on wide screens. */
		closable: boolean;
		onclose: () => void;
		children: Snippet;
	}

	const { id, titleId, open, closable, onclose, children }: Props = $props();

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
		onclick={onclose}
		tabindex="-1"
		type="button"
	></button>
{/if}

<section
	{id}
	style:translate={dragPx > 0 ? `0 ${dragPx}px` : undefined}
	class="lmp"
	class:is-closable={closable}
	class:is-dragging={dragPx > 0}
	class:is-open={open}
	aria-labelledby={titleId}
	inert={!open}
>
	<div
		class="lmp-grip"
		aria-hidden="true"
		onpointercancel={ondragend}
		onpointerdown={ondragstart}
		onpointermove={ondragmove}
		onpointerup={ondragend}
	></div>
	{#if closable}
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

<style lang="postcss">
	.lmp {
		--lmp-close-room: 0px;
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 0;
		margin: calc(var(--lm-top) + 10px) var(--lm-pad) calc(16px + var(--docked-footer-inset)) 4px;
		overflow: hidden;
		border-radius: 28px;
		background: var(--lm-pane-a);
		box-shadow:
			var(--lm-ring),
			0 40px 80px -50px color-mix(in srgb, var(--ink-deep) 90%, transparent);
		-webkit-backdrop-filter: blur(30px) saturate(170%);
		backdrop-filter: blur(30px) saturate(170%);
	}

	.lmp.is-closable {
		--lmp-close-room: 48px;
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

	.lmp-close:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: -2px;
	}

	@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
		.lmp {
			background: color-mix(in srgb, var(--ink-raised) 96%, transparent);
		}
	}

	/* Short windows: the whole panel scrolls, the call bar at its end, so it
	   never covers the chart. */
	@media (min-width: 901px) and (max-height: 700px) {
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
		.lmp,
		.lmp:not(.is-open) {
			position: fixed;
			right: 0;
			bottom: 0;
			left: 0;
			z-index: 2;
			display: flex;
			max-height: 85dvh;
			margin: 0;
			border-radius: 30px 30px 0 0;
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
			-webkit-backdrop-filter: blur(26px) saturate(150%);
			backdrop-filter: blur(26px) saturate(150%);
		}

		.lmp.is-open {
			transform: none;
			transition: transform 380ms cubic-bezier(0.32, 0.72, 0, 1);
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

		.lmp-close {
			top: 28px;
			font-size: 24px;
			background: color-mix(in srgb, var(--parchment) 7%, transparent);
		}

		.lmp-scrim {
			position: fixed;
			inset: 0;
			z-index: 1;
			display: block;
			padding: 0;
			border: 0;
			background: color-mix(in srgb, var(--ink-deep) 68%, transparent);
			opacity: 0;
			pointer-events: none;
			transition: opacity 220ms var(--ease-vici);
		}

		.lmp-scrim.is-open {
			opacity: 1;
			pointer-events: auto;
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
			transition: opacity 160ms ease;
		}
	}
</style>
