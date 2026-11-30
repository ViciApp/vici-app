<script lang="ts">
	import IdentityAwareLoader from '#lib/components/loaders/IdentityAwareLoader.svelte';
	import { isSignedIn } from '#lib/services/identity.services.ts';
	import { refreshMySettledStats } from '#lib/services/user-stats.services.ts';

	// A hidden tab shows nothing: skip the read and catch up the moment the
	// user comes back, so a market that settled meanwhile is already counted
	// on the first frame they see.
	const refresh = async () => {
		if (!document.hidden) {
			await refreshMySettledStats();
		}
	};

	// Gated like the polled load: a signed-out tab coming back stays idle.
	const refreshOnReturn = async () => {
		if (!document.hidden && (await isSignedIn())) {
			await refreshMySettledStats();
		}
	};

	const onVisibilityChange = () => {
		refreshOnReturn().catch((err: unknown) =>
			console.error('LoaderMyStats: refresh on return failed', err)
		);
	};
</script>

<svelte:document onvisibilitychange={onVisibilityChange} />

<IdentityAwareLoader onLoad={refresh} />
