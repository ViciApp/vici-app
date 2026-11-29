<script lang="ts">
	import { X } from '@lucide/svelte/icons';
	import type { Snippet } from 'svelte';
	import BottomSheet from '#lib/components/ui/BottomSheet.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * A landing information sheet: the shared bottom sheet (a centred card on
	 * wide screens) in the landing's dark glass, with its title and a close
	 * button. The landing stays dark whatever the app theme, so the sheet
	 * sets the theme tokens the shared sheet reads.
	 */
	interface Props {
		isOpen: boolean;
		title: string;
		onClose: () => void;
		children: Snippet;
	}

	const { isOpen, title, onClose, children }: Props = $props();

	const uid = $props.id();
</script>

<div class="lsh">
	<BottomSheet
		desktopCentered
		{isOpen}
		labelledBy="{uid}-title"
		maxWidth="600px"
		{onClose}
		sidePadding="24px"
	>
		<div class="lsh-body">
			<h2 id="{uid}-title" class="lsh-title">{title}</h2>
			<button
				class="lsh-x"
				aria-label={t({ locale: $localeStore, key: 'a11y.close' })}
				onclick={onClose}
				type="button"
			>
				<X aria-hidden="true" size={22} strokeWidth={1.8} />
			</button>
			{@render children()}
		</div>
	</BottomSheet>
</div>

<style lang="postcss">
	.lsh {
		display: contents;
		--bg-popover: color-mix(in srgb, var(--ink-raised) 88%, transparent);
		--border-base: color-mix(in srgb, var(--parchment) 14%, transparent);
		--text-muted: var(--parchment);
		--shadow-modal: 0 40px 90px -40px color-mix(in srgb, var(--ink-deep) 90%, transparent);
		color: var(--parchment);
	}

	.lsh-body {
		position: relative;
		display: grid;
		gap: 16px;
		padding-bottom: 6px;
	}

	.lsh-title {
		margin: 0;
		padding-right: 44px;
		font: 800 clamp(26px, 3.4vw, 40px) / 1 var(--font-headline, var(--font-display));
		letter-spacing: -0.04em;
	}

	.lsh-x {
		position: absolute;
		top: -8px;
		right: -10px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--parchment) 10%, transparent);
		color: var(--parchment);
		cursor: pointer;
		transition: background 160ms ease;
	}

	.lsh-x:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: -4px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lsh-x:hover {
			background: color-mix(in srgb, var(--parchment) 18%, transparent);
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.lsh {
			--bg-popover: var(--ink-raised);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lsh-x {
			transition: none;
		}
	}
</style>
