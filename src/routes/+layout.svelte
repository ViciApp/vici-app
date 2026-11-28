<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import { onMount, type Snippet } from 'svelte';
	import Authn from '#lib/components/authn/Authn.svelte';
	import TweaksPanel from '#lib/components/dev/TweaksPanel.svelte';
	import LoadingSpinner from '#lib/components/ui/LoadingSpinner.svelte';
	import Notifications from '#lib/components/ui/Notifications.svelte';
	import { userSignedOutResolved } from '#lib/derived/user.derived.ts';
	import { initAnalytics } from '#lib/services/analytics.services.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { previousPathStore } from '#lib/stores/previous-path.store.ts';
	import { ensureLocaleCatalogs, t } from '#lib/utils/i18n.utils.ts';
	import { referralCodeFromSearch } from '#lib/utils/pending-invite.utils.ts';
	import { stashSharedReferralForSignup } from '#lib/utils/pending-onboarding.utils.ts';
	import { browser } from '$app/env';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	// eslint-disable-next-line import/no-relative-parent-imports
	import '../app.css';

	interface Props {
		children: Snippet;
	}

	const { children }: Props = $props();

	// Non-`en` catalogs load on demand (see `ensureLocaleCatalogs`); holding
	// the boot gate until the active locale's chain is in memory keeps the
	// first paint from flashing the `en` fallback. Resolves immediately for
	// `en`.
	let localeCatalogsReady = $state(false);

	$effect(() => {
		const locale = $localeStore;

		void ensureLocaleCatalogs(locale).then(() => {
			localeCatalogsReady = true;
		});
	});

	// Product-analytics capture: the tab-hide flush and the opening
	// `session_started` event.
	onMount(initAnalytics);

	// RTL scripts: kept in sync with the flash-free locale boot in
	// `app.html` so the document direction stays correct after hydrate.
	const RTL_LANGS = ['ar', 'he', 'fa', 'ur'];

	$effect(() => {
		if (!browser) {
			return;
		}

		const el = document.documentElement;
		const lang = $localeStore.split('-')[0].toLowerCase();

		el.lang = $localeStore;
		el.setAttribute('data-locale', $localeStore);
		el.dir = RTL_LANGS.includes(lang) ? 'rtl' : 'ltr';
	});

	// Share-link referral attribution. A market share link carries the
	// sharer's code (`/m/{slug~id8}?ref={code}`) and lands a signed-out
	// visitor on the landing, a signed-in one in the app: reading the param
	// here, above both, credits the referral wherever the link leads. The code
	// goes into the same pending-onboarding slot `/i/{code}` uses, which the
	// sign-up drain redeems (first referrer wins). Incoming visitors only: a
	// signed-in session opening a share link was never referred, and a stash
	// would make the drain mis-fire a friendship claim for them. So it waits
	// for the auth handshake to settle as signed out: while a returning
	// session is still resolving, nobody is signed in yet either.
	$effect(() => {
		if (!browser || !$userSignedOutResolved) {
			return;
		}

		const code = referralCodeFromSearch(page.url.search);

		if (isNullish(code)) {
			return;
		}

		stashSharedReferralForSignup(code);
	});

	afterNavigate(({ from, shallow, type }) => {
		if (shallow && type === 'goto') {
			return;
		}

		if (from?.url) {
			previousPathStore.set(from.url.pathname + from.url.search);
		}
	});
</script>

{#if !localeCatalogsReady}
	<div
		class="flex h-screen items-center justify-center"
		aria-label={t({ locale: $localeStore, key: 'ui.loading' })}
		aria-live="polite"
		role="status"
	>
		<LoadingSpinner size="lg" />
	</div>
{:else}
	<Authn>
		{@render children()}
	</Authn>
{/if}

<Notifications />

<TweaksPanel />
