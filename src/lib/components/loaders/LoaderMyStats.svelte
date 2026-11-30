<script lang="ts">
	import IdentityAwareLoader from '#lib/components/loaders/IdentityAwareLoader.svelte';
	import { refreshMySettledStats } from '#lib/services/user-stats.services.ts';

	// A hidden tab shows nothing: skip the read and catch up the moment the
	// user comes back, so a market that settled meanwhile is already counted
	// on the first frame they see.
	const refresh = async () => {
		if (!document.hidden) {
			await refreshMySettledStats();
		}
	};

	const onVisibilityChange = () => {
		if (!document.hidden) {
			refreshMySettledStats().catch((err: unknown) =>
				console.error('LoaderMyStats: refresh on return failed', err)
			);
		}
	};
</script>

<svelte:document onvisibilitychange={onVisibilityChange} />

<IdentityAwareLoader onLoad={refresh} />
