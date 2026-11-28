<script lang="ts">
	import { pageTitle } from '#lib/constants/brand.constants.ts';
	import { AppPath, PublicPath } from '#lib/constants/routes.constants.ts';
	import { userSignedIn, userSignedOutResolved } from '#lib/derived/user.derived.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	// Sign-in is team-only, so this public address is no way in: a visitor
	// without a session is sent to the landing (the team signs in at the
	// unlinked `/team`), and a signed-in one into Flow, the first surface of
	// every session.
	$effect(() => {
		if ($userSignedIn) {
			void goto(AppPath.Flow, { replace: true });

			return;
		}

		if ($userSignedOutResolved) {
			void goto(resolve(PublicPath.Landing), { replace: true });
		}
	});
</script>

<svelte:head>
	<title>{pageTitle(t({ locale: $localeStore, key: 'nav.signin' }))}</title>
</svelte:head>
