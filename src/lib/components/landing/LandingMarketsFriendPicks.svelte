<script lang="ts">
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import {
		landingFriendSearchPicks,
		type LandingFriendSearch
	} from '#lib/utils/landing-sample-friends.utils.ts';

	/**
	 * Under the search field while it holds "@" and a handle no sample friend
	 * has yet: the friends it starts, or the closest one to a mistyped handle,
	 * one tap to search for that friend's calls, labelled as sample friends; a
	 * line when nobody is close.
	 */
	interface Props {
		search: LandingFriendSearch;
		onpick: (handle: string) => void;
	}

	const { search, onpick }: Props = $props();

	const friends = $derived(landingFriendSearchPicks(search));
</script>

<div class="lmfp">
	{#if friends.length > 0}
		{#if search.kind === 'guess'}
			<small>
				{t({
					locale: $localeStore,
					key: 'landing.markets.search.friends_guess',
					params: { typed: search.typed, handle: search.handle }
				})}
			</small>
		{/if}
		{#each friends as handle (handle)}
			<button onclick={() => onpick(handle)} type="button">
				<LandingAvatar {handle} />@{handle}
			</button>
		{/each}
		<small>{t({ locale: $localeStore, key: 'landing.markets.search.friends_note' })}</small>
	{:else}
		<small>{t({ locale: $localeStore, key: 'landing.markets.search.friends_none' })}</small>
	{/if}
</div>

<style lang="postcss">
	.lmfp {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		left: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		align-items: center;
		padding: 10px;
		border-radius: 12px;
		background: var(--ink-elevated);
		box-shadow:
			inset 0 0 0 1px var(--lm-line),
			0 20px 40px -20px color-mix(in srgb, var(--ink-deep) 80%, transparent);
	}

	button {
		--lav-size: 28px;
		display: inline-flex;
		gap: 7px;
		align-items: center;
		height: 36px;
		padding: 0 14px 0 4px;
		border: 0;
		border-radius: 999px;
		background: var(--lm-pane-a);
		box-shadow: inset 0 0 0 1px var(--lm-line);
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		cursor: pointer;
	}

	button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	small {
		flex: 1 1 100%;
		color: var(--lm-quiet);
		font: 400 13px/1.3 var(--font-display);
	}

	@media (pointer: coarse) {
		button {
			height: 44px;
		}
	}
</style>
