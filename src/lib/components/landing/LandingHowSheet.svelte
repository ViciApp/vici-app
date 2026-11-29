<script lang="ts">
	import LandingSheet from '#lib/components/landing/LandingSheet.svelte';
	import { LANDING_CLAIM_PRIVACY_PATH } from '#lib/constants/landing-claim.constants.ts';
	import { LANDING_TERMS_PATH } from '#lib/constants/landing-page.constants.ts';
	import { VXP_DEFAULT_CALL_SIZE } from '#lib/constants/vxp-economy.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t, type MessageKey } from '#lib/utils/i18n.utils.ts';
	import { resolveAppPath } from '#lib/utils/nav.utils.ts';

	/** "How it works": four short steps, a way into Markets, and the legal links. */
	interface Props {
		isOpen: boolean;
		onClose: () => void;
		// Into Markets; without it (no deck to leave) the sheet offers no way there.
		onmarkets?: () => void;
	}

	const { isOpen, onClose, onmarkets }: Props = $props();

	const STEPS: { title: MessageKey; body: MessageKey }[] = [
		{ title: 'landing.how.call_title', body: 'landing.how.call_body' },
		{ title: 'landing.how.settle_title', body: 'landing.how.settle_body' },
		{ title: 'landing.how.free_title', body: 'landing.how.free_body' },
		{ title: 'landing.how.earn_title', body: 'landing.how.earn_body' }
	];
</script>

<LandingSheet {isOpen} {onClose} title={t({ locale: $localeStore, key: 'landing.how.title' })}>
	<ol class="lhs-steps">
		{#each STEPS as { title, body } (title)}
			<li>
				<b>{t({ locale: $localeStore, key: title })}</b>
				{t({ locale: $localeStore, key: body, params: { amount: VXP_DEFAULT_CALL_SIZE } })}
			</li>
		{/each}
	</ol>
	{#if onmarkets}
		<button class="lhs-markets" onclick={onmarkets} type="button">
			{t({ locale: $localeStore, key: 'landing.how.markets' })}
		</button>
	{/if}
	<div class="lhs-foot">
		<span>{t({ locale: $localeStore, key: 'landing.how.copyright' })}</span>
		<a href={resolveAppPath(LANDING_TERMS_PATH)}>
			{t({ locale: $localeStore, key: 'footer.terms' })}
		</a>
		<a href={resolveAppPath(LANDING_CLAIM_PRIVACY_PATH)}>
			{t({ locale: $localeStore, key: 'footer.privacy' })}
		</a>
	</div>
</LandingSheet>

<style lang="postcss">
	.lhs-steps {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
		color: color-mix(in srgb, var(--parchment) 70%, transparent);
		font: 500 15px/1.5 var(--font-display);
	}

	.lhs-steps b {
		display: block;
		margin-bottom: 2px;
		color: var(--parchment);
		font: 700 17px/1.2 var(--font-headline, var(--font-display));
		letter-spacing: -0.015em;
	}

	/* A quiet link-like action: the sheet explains, it does not sell. */
	.lhs-markets {
		justify-self: start;
		padding: 10px 0;
		border: 0;
		background: none;
		color: inherit;
		font: 600 15px/1 var(--font-display);
		text-decoration: underline;
		text-underline-offset: 4px;
		cursor: pointer;
	}

	.lhs-markets:focus-visible {
		border-radius: 4px;
		outline: 2px solid var(--parchment);
		outline-offset: 3px;
	}

	.lhs-foot {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
		color: color-mix(in srgb, var(--parchment) 70%, transparent);
		font: 500 13px/1.4 var(--font-display);
	}

	.lhs-foot a {
		color: inherit;
	}

	@media (hover: hover) and (pointer: fine) {
		.lhs-foot a:hover {
			color: var(--parchment);
		}
	}
</style>
