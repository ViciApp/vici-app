<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { onDestroy } from 'svelte';
	import LandingSheet from '#lib/components/landing/LandingSheet.svelte';
	import { LANDING_INFO_SHEETS } from '#lib/constants/landing-info.constants.ts';
	import { LANDING_COPIED_MS } from '#lib/constants/landing-page.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingInfoKind } from '#lib/types/landing.ts';
	import { writeToClipboard } from '#lib/utils/clipboard.utils.ts';
	import { mailtoHref, mailtoHrefWithSubject } from '#lib/utils/email.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { resolveAppPath } from '#lib/utils/nav.utils.ts';

	/**
	 * One sheet for the footer's Contact, Investors, Terms and Privacy: the
	 * content is swapped per kind. `kind` stays set while the sheet closes, so
	 * the content does not empty out mid-slide.
	 */
	interface Props {
		isOpen: boolean;
		kind: LandingInfoKind;
		onClose: () => void;
	}

	const { isOpen, kind, onClose }: Props = $props();

	const content = $derived(LANDING_INFO_SHEETS[kind]);

	// The address last copied, so the label follows it and not the sheet.
	let copiedEmail = $state<string>();
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	// Only a write that landed says "Copied". A refused clipboard leaves the
	// address on screen, selectable in one tap.
	const copy = async (email: string): Promise<void> => {
		if (!(await writeToClipboard(email))) {
			return;
		}

		copiedEmail = email;
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copiedEmail = undefined), LANDING_COPIED_MS);
	};

	const writeHref = ({ email, subject }: { email: string; subject?: string }): string =>
		isNullish(subject) ? mailtoHref(email) : mailtoHrefWithSubject({ email, subject });

	onDestroy(() => clearTimeout(copiedTimer));
</script>

<LandingSheet {isOpen} {onClose} title={t({ locale: $localeStore, key: content.title })}>
	{#if nonNullish(content.body)}
		<p class="lis-p">{t({ locale: $localeStore, key: content.body })}</p>
	{/if}
	{#if nonNullish(content.room)}
		<div class="lis-act">
			<a class="lis-btn" href={content.room.href} rel="noopener noreferrer" target="_blank">
				{t({ locale: $localeStore, key: content.room.label })}
			</a>
		</div>
		<p class="lis-p">{t({ locale: $localeStore, key: content.room.after })}</p>
	{/if}
	{#if nonNullish(content.points)}
		<ul class="lis-li">
			{#each content.points as point (point)}
				<li>{t({ locale: $localeStore, key: point })}</li>
			{/each}
		</ul>
	{/if}
	{#if nonNullish(content.mail)}
		{@const { email, subject } = content.mail}
		<p class="lis-addr">{email}</p>
		<div class="lis-act">
			<a
				class="lis-btn"
				class:is-ghost={nonNullish(content.room)}
				href={writeHref({
					email,
					subject: nonNullish(subject) ? t({ locale: $localeStore, key: subject }) : undefined
				})}
			>
				{t({ locale: $localeStore, key: 'landing.info.write' })}
			</a>
			<button class="lis-btn is-ghost" onclick={() => copy(email)} type="button">
				<span aria-live="polite">
					{t({
						locale: $localeStore,
						key: copiedEmail === email ? 'landing.info.copied' : 'landing.info.copy'
					})}
				</span>
			</button>
		</div>
	{/if}
	{#if nonNullish(content.doc)}
		<div class="lis-act">
			<a
				class="lis-btn"
				href={resolveAppPath(content.doc.path)}
				rel="noopener noreferrer"
				target="_blank"
			>
				{t({ locale: $localeStore, key: content.doc.label })}
			</a>
		</div>
		<p class="lis-fine">{t({ locale: $localeStore, key: 'landing.info.fine' })}</p>
	{/if}
</LandingSheet>

<style lang="postcss">
	.lis-p {
		max-width: 44ch;
		margin: 0;
		color: color-mix(in srgb, var(--parchment) 70%, transparent);
		font: 500 16px/1.5 var(--font-display);
		text-wrap: pretty;
	}

	.lis-li {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--parchment);
		font: 500 16px/1.45 var(--font-display);
	}

	.lis-li li {
		padding: 12px 0;
		border-top: 1px solid color-mix(in srgb, var(--parchment) 14%, transparent);
		text-wrap: pretty;
	}

	.lis-li li:last-child {
		border-bottom: 1px solid color-mix(in srgb, var(--parchment) 14%, transparent);
	}

	.lis-fine {
		margin: 0;
		color: color-mix(in srgb, var(--parchment) 70%, transparent);
		font: 500 13px/1.45 var(--font-display);
	}

	.lis-addr {
		margin: 0;
		font: 700 clamp(19px, 2.4vw, 24px) / 1.2 var(--font-display);
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
		user-select: all;
		-webkit-user-select: all;
	}

	.lis-act {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.lis-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 48px;
		padding: 0 20px;
		border: 0;
		border-radius: 999px;
		background: var(--parchment);
		color: var(--ink);
		font: 700 15px/1 var(--font-display);
		text-decoration: none;
		cursor: pointer;
		transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
	}

	.lis-btn.is-ghost {
		background: none;
		box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--parchment) 40%, transparent);
		color: var(--parchment);
	}

	.lis-btn:active {
		transform: scale(0.97);
	}

	.lis-btn:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.lis-btn {
			transition: none;
		}
	}
</style>
