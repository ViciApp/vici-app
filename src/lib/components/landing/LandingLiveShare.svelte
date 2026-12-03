<script lang="ts">
	import { LANDING_SHARE_COPIED_MS } from '#lib/constants/landing-markets.constants.ts';
	import { shareLineOrCopy } from '#lib/services/share.services.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { appOrigin } from '#lib/utils/nav.utils.ts';

	/**
	 * A share from a live room ("Invite", "Share", "Share result"). There is
	 * no squad to join yet, so every share sends the landing itself with a
	 * line that says it is the live preview: the share sheet on phones, the
	 * line and the link copied on desktop, the button saying so for a moment.
	 */
	interface Props {
		label: string;
		/** What the share says, before the link. */
		text: string;
		variant?: 'pill' | 'link' | 'dashed';
	}

	const { label, text, variant = 'pill' }: Props = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => () => clearTimeout(timer));

	const share = async (): Promise<void> => {
		const outcome = await shareLineOrCopy({ text, url: `${appOrigin()}/` });

		if (outcome === 'copied') {
			clearTimeout(timer);
			copied = true;
			timer = setTimeout(() => (copied = false), LANDING_SHARE_COPIED_MS);
		}
	};
</script>

<!-- `aria-live`, not `role="status"`: a status region is left out of the
     button's name, so the button would be announced without its label. -->
<button class="lls is-{variant}" class:tap-area={variant === 'pill'} onclick={share} type="button">
	<span aria-live="polite">
		{copied ? t({ locale: $localeStore, key: 'market.detail.share.copied_title' }) : label}
	</span>
</button>

<style lang="postcss">
	.lls {
		position: relative;
		flex: none;
		border: 0;
		background: none;
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		white-space: nowrap;
		cursor: pointer;
	}

	.lls.is-pill {
		height: 36px;
		padding: 0 14px;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
	}

	.lls.is-link {
		min-height: 44px;
		padding: 0;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.lls.is-dashed {
		width: 100%;
		height: 44px;
		padding: 0 12px;
		border: 1px dashed color-mix(in srgb, var(--parchment) 32%, transparent);
		border-radius: 12px;
		font-size: 15px;
		text-align: left;
	}

	.lls:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lls.is-pill:hover,
		.lls.is-dashed:hover {
			background: var(--lm-pane-a);
		}
	}
</style>
