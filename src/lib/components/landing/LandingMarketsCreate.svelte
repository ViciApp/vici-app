<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { pinToVisualViewport } from '#lib/actions/pin-to-visual-viewport.ts';
	import { portal } from '#lib/actions/portal.ts';
	import LandingMarketsCreateForm from '#lib/components/landing/LandingMarketsCreateForm.svelte';
	import LandingMarketsCreateReady from '#lib/components/landing/LandingMarketsCreateReady.svelte';
	import { landingClaimStore } from '#lib/stores/landing-claim.store.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingCreateDraft } from '#lib/types/landing-create.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { createFocusTrap } from '#lib/utils/focus-trap.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * "Create a market": a sheet over Markets and the top bar, opened by the
	 * + in the search field or "/", carrying over what was typed. A preview,
	 * and it says so: the friends are the sample friends, a similar open
	 * market is found by its words, and Continue ends at the claim. Nothing
	 * is sent. The close button is the same + in the same spot, turned into
	 * a ×, so one button opens and closes it; the sheet starts under its row.
	 * Escape steps back: from the ready card to the draft, from an open
	 * editor to the rows, then out.
	 */
	interface Props {
		/** What the search held when the sheet opened. */
		draft: string;
		/** The open markets, for the "Already predicted" line. */
		markets: readonly Market[];
		view: LandingMarketsView;
		onjoin: (market: Market) => void;
		onclose: () => void;
	}

	const { draft, markets, view, onjoin, onclose }: Props = $props();

	const uid = $props.id();
	const today = new Date();

	let ready = $state<LandingCreateDraft | undefined>(undefined);
	let sheetEl = $state<HTMLElement | undefined>(undefined);
	let anchor = $state<DOMRect | undefined>(undefined);
	let shown = $state(false);

	const claim = (circle: boolean): void => {
		onclose();
		landingClaimStore.open({
			source: 'markets',
			ack: t({
				locale: $localeStore,
				key: circle ? 'landing.create.ack_circle' : 'landing.create.ack_public'
			})
		});
	};

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape') {
			return;
		}

		event.stopPropagation();

		if (nonNullish(ready)) {
			ready = undefined;
		} else {
			onclose();
		}
	};

	const place = (): void => {
		const rect = document.querySelector('[data-landing-create-open]')?.getBoundingClientRect();

		anchor = nonNullish(rect) && rect.width > 0 ? rect : undefined;
	};

	$effect(() => {
		place();
		addEventListener('resize', place);

		const frame = requestAnimationFrame(() => (shown = true));

		return () => {
			removeEventListener('resize', place);
			cancelAnimationFrame(frame);
		};
	});

	$effect(() => {
		if (isNullish(sheetEl)) {
			return;
		}

		const trap = createFocusTrap(sheetEl);

		trap.activate();

		return () => trap.deactivate();
	});
</script>

<div
	bind:this={sheetEl}
	style:--lmk-top={nonNullish(anchor) ? `${anchor.bottom + 14}px` : undefined}
	class="lmk landing-palette"
	class:is-on={shown}
	aria-labelledby={nonNullish(ready) ? `${uid}-ready` : `${uid}-title`}
	aria-modal="true"
	data-landing-create
	{onkeydown}
	role="dialog"
	tabindex="-1"
	use:pinToVisualViewport
	use:portal
>
	<button
		class="lmk-bg"
		aria-label={t({ locale: $localeStore, key: 'a11y.close' })}
		onclick={onclose}
		tabindex="-1"
		type="button"
	></button>
	<div class="lmk-box">
		<button
			style:left={nonNullish(anchor) ? `${anchor.left}px` : undefined}
			style:top={nonNullish(anchor) ? `${anchor.top}px` : undefined}
			style:width={nonNullish(anchor) ? `${anchor.width}px` : undefined}
			style:height={nonNullish(anchor) ? `${anchor.height}px` : undefined}
			class="lmk-x"
			class:is-placed={nonNullish(anchor)}
			aria-label={t({ locale: $localeStore, key: 'a11y.close' })}
			onclick={onclose}
			type="button"
		>
			<svg
				aria-hidden="true"
				fill="none"
				height="16"
				stroke="currentColor"
				stroke-linecap="round"
				stroke-width="1.8"
				viewBox="0 0 16 16"
				width="16"
			>
				<path d="M8 3v10M3 8h10" />
			</svg>
		</button>
		<div class="lmk-out">
			{#if nonNullish(ready)}
				{@const done = ready}
				<LandingMarketsCreateReady
					draft={done}
					onclaim={() => claim(done.circle)}
					onedit={() => (ready = undefined)}
					titleId="{uid}-ready"
				/>
			{/if}
			<div hidden={nonNullish(ready)}>
				<LandingMarketsCreateForm
					{draft}
					{markets}
					onjoin={(market) => {
						onclose();
						onjoin(market);
					}}
					onready={(value) => (ready = value)}
					titleId="{uid}-title"
					{today}
					{view}
				/>
			</div>
		</div>
	</div>
</div>

<style lang="postcss">
	/* Over the top bar (z 30), under the landing's sheets (z 40). */
	.lmk {
		--lmk-quiet: color-mix(in srgb, var(--parchment) 64%, transparent);
		--lmk-line: color-mix(in srgb, var(--parchment) 10%, transparent);
		--lmk-pane: color-mix(in srgb, var(--parchment) 7%, transparent);
		--lmk-raised: color-mix(in srgb, var(--parchment) 14%, transparent);
		--lmk-sheet: color-mix(in srgb, var(--parchment) 8%, var(--ink));
		--lmc-quiet: var(--lmk-quiet);
		--lmc-line: var(--lmk-line);
		--lmc-pane: var(--lmk-pane);
		--lmc-raised: var(--lmk-raised);
		position: fixed;
		inset: 0;
		z-index: 35;
		color: var(--parchment);
		font: 400 15px/1.4 var(--font-display);
		opacity: 0;
		transition: opacity 240ms ease;
		color-scheme: dark;
		outline: none;
	}

	.lmk.is-on {
		opacity: 1;
	}

	.lmk-bg {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		background: color-mix(in srgb, var(--ink) 82%, transparent);
		-webkit-backdrop-filter: blur(18px);
		backdrop-filter: blur(18px);
	}

	.lmk-box {
		position: relative;
		display: flex;
		flex-direction: column;
		width: min(560px, 100%);
		height: 100%;
		margin: 0 auto;
		padding: var(--lmk-top, 72px) 16px 0;
		pointer-events: none;
	}

	.lmk-box > * {
		pointer-events: auto;
	}

	.lmk-x {
		position: relative;
		z-index: 2;
		display: grid;
		flex: none;
		place-items: center;
		align-self: flex-end;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--lmk-sheet);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
		color: var(--parchment);
		cursor: pointer;
	}

	.lmk-x.is-placed {
		position: fixed;
	}

	.lmk-x::after {
		content: '';
		position: absolute;
		inset: -4px;
	}

	.lmk-x svg {
		display: block;
		transition: rotate 240ms cubic-bezier(0.23, 1, 0.32, 1);
	}

	.lmk.is-on .lmk-x svg {
		rotate: 45deg;
	}

	.lmk-out {
		flex: 0 1 auto;
		min-height: 0;
		margin-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
		overflow-y: auto;
		overscroll-behavior: contain;
		border-radius: 20px;
		background: var(--lmk-sheet);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
		scrollbar-width: none;
	}

	.lmk-out::-webkit-scrollbar {
		display: none;
	}

	.lmk button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmk-x:hover {
			background: var(--lmk-raised);
		}
	}

	@media (max-height: 700px) {
		.lmk-out {
			margin-bottom: 8px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lmk,
		.lmk-x svg {
			transition: none;
		}
	}
</style>
