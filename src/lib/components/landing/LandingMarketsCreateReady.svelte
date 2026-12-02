<script lang="ts">
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingCreateDraft } from '#lib/types/landing-create.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The draft, ready: the question as it would open, one line of what it
	 * is, and the step that needs a handle. Nothing has been sent; "Claim
	 * your @handle" ends at the claim, "Edit" goes back to the draft.
	 */
	interface Props {
		draft: LandingCreateDraft;
		titleId: string;
		onclaim: () => void;
		onedit: () => void;
	}

	const { draft, titleId, onclaim, onedit }: Props = $props();

	const names = $derived(draft.invited.map((handle) => `@${handle}`).join(', '));

	const summary = $derived(
		draft.circle
			? t({
					locale: $localeStore,
					key: 'landing.create.summary_circle',
					params: { names, day: draft.day }
				})
			: t({
					locale: $localeStore,
					key:
						draft.invited.length > 0
							? 'landing.create.summary_public_asked'
							: 'landing.create.summary_public',
					params: { day: draft.day, source: draft.source, category: draft.category, names }
				})
	);
</script>

<article class="lmr">
	<small class="lmr-tag">
		{t({
			locale: $localeStore,
			key: draft.circle ? 'landing.create.ready_circle' : 'landing.create.ready_public'
		})}
	</small>
	<h3 id={titleId}>{draft.question}</h3>
	<p class="lmr-sum">{summary}</p>
	<p class="lmr-quiet">
		{t({
			locale: $localeStore,
			key: draft.circle
				? 'landing.create.needs_handle_circle'
				: 'landing.create.needs_handle_public'
		})}
	</p>
	<div class="lmr-acts">
		<button class="lmr-claim" onclick={onclaim} type="button">
			{t({ locale: $localeStore, key: 'landing.nav.claim' })}
		</button>
		<button class="lmr-edit" onclick={onedit} type="button">
			{t({ locale: $localeStore, key: 'landing.create.edit' })}
		</button>
	</div>
</article>

<style lang="postcss">
	.lmr {
		display: grid;
		gap: 16px;
		padding: 20px;
	}

	.lmr-tag {
		color: var(--lmk-quiet);
		font: 600 13px/1 var(--font-display);
	}

	h3 {
		margin: 0;
		font: 800 clamp(22px, 3vw, 28px) / 1.12 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
		text-wrap: balance;
	}

	p {
		margin: 0;
	}

	.lmr-sum {
		color: var(--lmk-quiet);
		font: 400 15px/1.5 var(--font-display);
	}

	.lmr-quiet {
		color: var(--lmk-quiet);
		font: 400 13px/1.4 var(--font-display);
	}

	.lmr-acts {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		align-items: center;
	}

	.lmr-claim {
		height: 48px;
		padding: 0 24px;
		border: 0;
		border-radius: 999px;
		background: var(--landing-accent);
		color: var(--landing-ground);
		font: 600 15px/1 var(--font-display);
		cursor: pointer;
	}

	.lmr-edit {
		min-height: 44px;
		padding: 0 6px;
		border: 0;
		background: none;
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}
</style>
