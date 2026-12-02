<script lang="ts">
	import type { LandingLiveRooms } from '#lib/stores/landing-live-rooms.svelte.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * "Live · 2" after "All" in the category bar: switches Markets to the
	 * live events only, and back.
	 */
	interface Props {
		rooms: LandingLiveRooms;
	}

	const { rooms }: Props = $props();
</script>

<button
	class="llc"
	class:is-on={rooms.only}
	aria-pressed={rooms.only}
	onclick={() => (rooms.only = !rooms.only)}
	type="button"
>
	<i class="landing-live-pulse" aria-hidden="true"></i>{t({
		locale: $localeStore,
		key: 'landing.live.chip',
		params: { count: rooms.events.length }
	})}
</button>

<style lang="postcss">
	/* The category bar's button, with the live dot. */
	.llc {
		display: inline-flex;
		flex: none;
		gap: 7px;
		align-items: center;
		height: 44px;
		padding: 0 12px;
		border: 0;
		border-radius: var(--r-8);
		background: none;
		color: var(--parchment);
		font: 600 15px/1 var(--font-display);
		cursor: pointer;
	}

	.llc.is-on {
		text-decoration: underline;
		text-decoration-thickness: 1.5px;
		text-underline-offset: 7px;
	}

	.llc i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.llc:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: -2px;
	}
</style>
