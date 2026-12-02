<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { tick, untrack, type Snippet } from 'svelte';
	import { pinToVisualViewport } from '#lib/actions/pin-to-visual-viewport.ts';
	import { LANDING_SHEET_MOTION } from '#lib/constants/landing-page.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { createFocusTrap, type FocusTrap } from '#lib/utils/focus-trap.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { prefersReducedMotion } from '#lib/utils/reduced-motion.utils.ts';
	import {
		pushVelocitySample,
		rubberBand,
		Spring,
		velocityOf,
		type VelocitySample
	} from '#lib/utils/spring.utils.ts';

	/**
	 * A landing information sheet in the landing's dark glass, at most 600px
	 * wide: on the bottom edge on phones, floating just above it from 700px.
	 * It rises on a spring, falls away on one when it closes, and can be
	 * dragged down to close. Closed by its ×, a tap on the dimmed page or
	 * Escape.
	 */
	interface Props {
		isOpen: boolean;
		title: string;
		onClose: () => void;
		children: Snippet;
		/** A smaller title, for sheets that read as text more than as a heading. */
		compact?: boolean;
	}

	const { isOpen, title, onClose, children, compact = false }: Props = $props();

	const uid = $props.id();

	let mounted = $state(false);
	let shown = $state(false);
	let panel = $state<HTMLDivElement>();

	const spring = new Spring(LANDING_SHEET_MOTION.open);
	spring.onUpdate = (value) => {
		if (nonNullish(panel)) {
			panel.style.transform = `translate3d(0, ${value}px, 0)`;
		}
	};

	let trap: FocusTrap | undefined;
	let unmountTimer: ReturnType<typeof setTimeout> | undefined;
	// The speed a drag closed the sheet with, carried into its fall.
	let exitVelocity = 0;

	const rise = async (): Promise<void> => {
		clearTimeout(unmountTimer);
		mounted = true;
		await tick();

		// Closed again while it mounted: `fall()` has it.
		if (!isOpen || isNullish(panel)) {
			return;
		}

		shown = true;
		// The panel stays `inert` until `shown` reaches the DOM, and an inert
		// element refuses focus.
		await tick();

		if (!isOpen || isNullish(panel)) {
			return;
		}

		trap = createFocusTrap(panel);
		trap.activate();
		// Focus rests on the sheet itself, not its first control: Tab moves on
		// from there.
		panel.focus({ preventScroll: true });

		if (prefersReducedMotion()) {
			spring.jump(0);

			return;
		}

		spring.jump(panel.offsetHeight).configure(LANDING_SHEET_MOTION.open).to({ target: 0 });
	};

	const fall = (): void => {
		shown = false;
		trap?.deactivate();
		trap = undefined;

		if (prefersReducedMotion() || isNullish(panel)) {
			mounted = false;

			return;
		}

		spring.configure(LANDING_SHEET_MOTION.close).to({
			target: panel.offsetHeight + LANDING_SHEET_MOTION.closeOvershootPx,
			velocity: exitVelocity
		});
		exitVelocity = 0;
		unmountTimer = setTimeout(() => {
			spring.stop();
			mounted = false;
		}, LANDING_SHEET_MOTION.closeMs);
	};

	$effect(() => {
		const open = isOpen;

		untrack(() => {
			if (open) {
				void rise();
			} else if (mounted) {
				fall();
			}
		});
	});

	$effect(() => () => {
		clearTimeout(unmountTimer);
		spring.stop();
		trap?.deactivate();
	});

	// Drag to close: the sheet follows the finger down, resists a pull up.
	let drag: { pointerId: number; offset: number; samples: VelocitySample[] } | undefined;

	const onpointerdown = (event: PointerEvent): void => {
		if (event.target instanceof Element && nonNullish(event.target.closest('a, button, input'))) {
			return;
		}

		// Content taller than the sheet scrolls: a press there scrolls it, the
		// rest of the sheet still drags.
		const body = event.target instanceof Element ? event.target.closest('.lsh-body') : null;

		if (nonNullish(body) && body.scrollHeight > body.clientHeight) {
			return;
		}

		spring.stop();
		drag = {
			pointerId: event.pointerId,
			offset: event.clientY - spring.value,
			samples: [{ x: event.clientX, y: event.clientY, at_ms: event.timeStamp }]
		};
		panel?.setPointerCapture(event.pointerId);
	};

	const onpointermove = (event: PointerEvent): void => {
		if (drag?.pointerId !== event.pointerId) {
			return;
		}

		drag.samples = pushVelocitySample({
			samples: drag.samples,
			sample: { x: event.clientX, y: event.clientY, at_ms: event.timeStamp }
		});

		const y = event.clientY - drag.offset;

		spring.jump(y < 0 ? -rubberBand({ over: -y, dimension: LANDING_SHEET_MOTION.rubberPx }) : y);
	};

	const onpointerup = (event: PointerEvent): void => {
		if (drag?.pointerId !== event.pointerId) {
			return;
		}

		const { y: velocity } = velocityOf(drag.samples);
		const height = panel?.offsetHeight ?? 0;

		drag = undefined;

		if (
			velocity > LANDING_SHEET_MOTION.dismissVelocity ||
			(spring.value > height * LANDING_SHEET_MOTION.dismissFraction &&
				velocity > LANDING_SHEET_MOTION.keepVelocity)
		) {
			exitVelocity = Math.max(velocity, LANDING_SHEET_MOTION.closeMinVelocity);
			onClose();

			return;
		}

		spring
			.configure({
				response: LANDING_SHEET_MOTION.open.response,
				damping:
					velocity < LANDING_SHEET_MOTION.flickBackVelocity
						? LANDING_SHEET_MOTION.flickBackDamping
						: LANDING_SHEET_MOTION.open.damping
			})
			.to({ target: 0, velocity });
	};

	// On the panel, where the trap keeps focus, so it runs before the window
	// handlers of the page under the sheet; they skip a handled key.
	const onkeydown = (event: KeyboardEvent): void => {
		if (isOpen && event.key === 'Escape' && !event.defaultPrevented) {
			event.preventDefault();
			onClose();
		}
	};
</script>

{#if mounted}
	<div
		class="lsh landing-palette"
		class:is-on={shown}
		onclick={(event) => {
			if (event.target === event.currentTarget) {
				onClose();
			}
		}}
		role="presentation"
		use:pinToVisualViewport
	>
		<div
			bind:this={panel}
			class="lsh-panel"
			aria-hidden={!shown}
			aria-labelledby="{uid}-title"
			aria-modal="true"
			inert={!shown}
			{onkeydown}
			onpointercancel={onpointerup}
			{onpointerdown}
			{onpointermove}
			{onpointerup}
			role="dialog"
			tabindex="-1"
		>
			<div class="lsh-grip" aria-hidden="true"></div>
			<h2 id="{uid}-title" class="lsh-title" class:is-compact={compact}>{title}</h2>
			<button
				class="lsh-x"
				aria-label={t({ locale: $localeStore, key: 'a11y.close' })}
				onclick={onClose}
				type="button"
			></button>
			<div class="lsh-body">
				{@render children()}
			</div>
		</div>
	</div>
{/if}

<style lang="postcss">
	.lsh {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: end;
		background: var(--landing-scrim);
		color: var(--landing-text);
		color-scheme: dark;
		opacity: 0;
		pointer-events: none;
		transition: opacity 260ms var(--lp-out);
	}

	.lsh.is-on {
		opacity: 1;
		pointer-events: auto;
	}

	.lsh-panel {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 16px;
		justify-self: center;
		box-sizing: border-box;
		width: 100%;
		max-width: 600px;
		min-width: 0;
		padding: 10px clamp(20px, 4vw, 36px)
			calc(26px + env(safe-area-inset-bottom, 0px) + var(--ios-bottom-bar-inset, 0px));
		border-radius: 28px 28px 0 0;
		outline: none;
		background: color-mix(in srgb, var(--film-glass) 78%, transparent);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.16),
			0 -30px 70px -30px rgb(0 0 0 / 0.8);
		max-height: calc(100dvh - env(safe-area-inset-top, 0px) - 24px);
		transform: translate3d(0, 100%, 0);
		touch-action: none;
		will-change: transform;
		-webkit-backdrop-filter: blur(34px) saturate(170%);
		backdrop-filter: blur(34px) saturate(170%);
	}

	/* The content scrolls when it is taller than the sheet can be. */
	.lsh-body {
		display: grid;
		flex: 1 1 auto;
		gap: 16px;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		touch-action: pan-y;
	}

	.lsh-grip {
		flex: none;
		width: 40px;
		height: 4px;
		margin: 0 auto 6px;
		border-radius: 2px;
		background: color-mix(in srgb, var(--landing-text) 28%, transparent);
	}

	.lsh-title {
		margin: 0;
		padding-right: 44px;
		font: 800 clamp(26px, 3.4vw, 40px) / 1 var(--font-headline, var(--font-display));
		letter-spacing: -0.04em;
	}

	.lsh-title.is-compact {
		font: 800 clamp(24px, 3vw, 34px) / 1.05 var(--font-headline, var(--font-display));
		letter-spacing: -0.035em;
	}

	.lsh-x {
		position: absolute;
		top: 12px;
		right: 14px;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		font: 400 26px/1 var(--font-display);
		cursor: pointer;
		transition: background 160ms ease;
	}

	/* The × is drawn, not written: the button's name is its label. */
	.lsh-x::before {
		content: '\00d7';
	}

	.lsh-x:focus-visible {
		outline: 2px solid var(--landing-text);
		outline-offset: -4px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lsh-x:hover {
			background: color-mix(in srgb, var(--landing-text) 10%, transparent);
		}
	}

	@media (max-width: 420px) {
		.lsh-title {
			padding-right: 40px;
		}
	}

	/* Wide screens: the sheet floats above the bottom edge, rounded all round. */
	@media (min-width: 700px) {
		.lsh-panel {
			max-height: calc(100dvh - env(safe-area-inset-top, 0px) - 48px);
			margin-bottom: 24px;
			padding-top: 26px;
			padding-bottom: 28px;
			border-radius: 28px;
			box-shadow:
				inset 0 1px 0 rgb(255 255 255 / 0.16),
				0 40px 90px -40px rgb(0 0 0 / 0.9);
		}

		.lsh-grip {
			display: none;
		}

		.lsh-x {
			top: 14px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lsh,
		.lsh-x {
			transition: none;
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.lsh-panel {
			background: var(--film-glass);
			-webkit-backdrop-filter: none;
			backdrop-filter: none;
		}
	}
</style>
