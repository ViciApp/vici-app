<script lang="ts">
	import { onDestroy } from 'svelte';
	import LandingSheet from '#lib/components/landing/LandingSheet.svelte';
	import { FOUNDERS_EMAIL } from '#lib/constants/contact.constants.ts';
	import {
		LANDING_COPIED_MS,
		LANDING_DATA_ROOM_URL
	} from '#lib/constants/landing-page.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { writeToClipboard } from '#lib/utils/clipboard.utils.ts';
	import { mailtoHrefWithSubject } from '#lib/utils/email.utils.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The Investors sheet: the way into the data room, which asks for its own
	 * access code, and the founders' address for anyone who has none yet.
	 */
	interface Props {
		isOpen: boolean;
		onClose: () => void;
	}

	const { isOpen, onClose }: Props = $props();

	let copied = $state(false);
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	// Only a write that landed says "Copied". A refused clipboard leaves the
	// address on screen, selectable in one tap.
	const copy = async (): Promise<void> => {
		if (!(await writeToClipboard(FOUNDERS_EMAIL))) {
			return;
		}

		copied = true;
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copied = false), LANDING_COPIED_MS);
	};

	onDestroy(() => clearTimeout(copiedTimer));
</script>

<LandingSheet
	{isOpen}
	{onClose}
	title={t({ locale: $localeStore, key: 'landing.footer.investors' })}
>
	<p class="lis-p">{t({ locale: $localeStore, key: 'landing.investors.body' })}</p>
	<div class="lis-act">
		<a class="lis-btn" href={LANDING_DATA_ROOM_URL} rel="noopener noreferrer" target="_blank">
			{t({ locale: $localeStore, key: 'landing.investors.open' })}
		</a>
	</div>
	<p class="lis-p">{t({ locale: $localeStore, key: 'landing.investors.ask' })}</p>
	<p class="lis-addr">{FOUNDERS_EMAIL}</p>
	<div class="lis-act">
		<a
			class="lis-btn is-ghost"
			href={mailtoHrefWithSubject({
				email: FOUNDERS_EMAIL,
				subject: t({ locale: $localeStore, key: 'landing.investors.subject' })
			})}
		>
			{t({ locale: $localeStore, key: 'landing.investors.write' })}
		</a>
		<button class="lis-btn is-ghost" onclick={copy} type="button">
			<span aria-live="polite">
				{t({
					locale: $localeStore,
					key: copied ? 'landing.investors.copied' : 'landing.investors.copy'
				})}
			</span>
		</button>
	</div>
</LandingSheet>

<style lang="postcss">
	.lis-p {
		max-width: 44ch;
		margin: 0;
		color: color-mix(in srgb, var(--parchment) 70%, transparent);
		font: 500 16px/1.5 var(--font-display);
		text-wrap: pretty;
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
