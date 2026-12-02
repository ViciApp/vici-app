<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingFriendCall } from '#lib/types/landing-markets.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { SIDE_LABEL_KEYS } from '#lib/utils/landing-markets.utils.ts';
	import {
		landingCrowdSide,
		landingSampleFriendsOf
	} from '#lib/utils/landing-sample-friends.utils.ts';

	/**
	 * Who called a market, from the sample friends: "@gio and 120 others".
	 * The same people for the same series on every surface. `front` (deck
	 * card front) stacks two faces, `panel` (market detail) three with the
	 * side they took, `back`, `lead` and `row` one; `row` is the short form
	 * with what follows it on the row's line (`after`). A search for a friend
	 * (`friendCall`) names that friend and the side they called instead.
	 */
	interface Props {
		seriesId: string;
		variant: 'front' | 'back' | 'lead' | 'row' | 'panel';
		/** The market's Yes price: the panel says the side the friends took. */
		yesPercent?: number;
		/** `row` only: the rest of the row's small line, after a separator. */
		after?: string;
		/** `row` only: the friend a search names, and the side they called. */
		friendCall?: LandingFriendCall;
	}

	const { seriesId, variant, yesPercent, after, friendCall }: Props = $props();

	const friends = $derived(landingSampleFriendsOf(seriesId));
	const faces = $derived(
		nonNullish(friendCall)
			? [friendCall.handle]
			: variant === 'panel'
				? friends.handles
				: variant === 'front'
					? [friends.handles[0], friends.handles[2]]
					: [friends.handles[0]]
	);
	const params = $derived({ handle: friends.handles[0], count: friends.others });
	const text = $derived(
		nonNullish(friendCall)
			? t({
					locale: $localeStore,
					key: 'landing.friends.friend_called_then',
					params: {
						handle: friendCall.handle,
						side: t({ locale: $localeStore, key: SIDE_LABEL_KEYS[friendCall.side] }),
						after: after ?? ''
					}
				})
			: variant !== 'row'
				? t({ locale: $localeStore, key: 'landing.friends.line', params })
				: isNullish(after)
					? t({ locale: $localeStore, key: 'landing.friends.short', params })
					: t({
							locale: $localeStore,
							key: 'landing.friends.short_then',
							params: { ...params, after }
						})
	);
	const calledSide = $derived(
		variant === 'panel' && nonNullish(yesPercent)
			? t({ locale: $localeStore, key: SIDE_LABEL_KEYS[landingCrowdSide(yesPercent)] })
			: undefined
	);
</script>

<span class="lfl is-{variant}">
	<span class="lfl-faces">
		{#each faces as handle (handle)}
			<LandingAvatar {handle} />
		{/each}
	</span>
	{#if variant === 'panel'}
		<span class="lfl-who">
			<b>{text}</b>
			{#if nonNullish(calledSide)}
				<small>
					{t({ locale: $localeStore, key: 'landing.friends.called', params: { side: calledSide } })}
				</small>
			{/if}
		</span>
	{:else}
		<span class="lfl-text">{text}</span>
	{/if}
</span>

<style lang="postcss">
	.lfl {
		display: flex;
		gap: 8px;
		align-items: center;
		min-width: 0;
	}

	.lfl-faces {
		display: flex;
		flex: none;
	}

	.lfl-text {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* The deck card's front: over footage, so the faces get a dark
	   separation ring and the words a shadow. */
	.lfl.is-front {
		--lav-size: 22px;
		margin-top: 10px;
		color: color-mix(in srgb, var(--film-fg) 88%, transparent);
		font: 500 14px/1.3 var(--font-display);
		text-shadow: 0 1px 10px color-mix(in srgb, var(--ink-deep) 70%, transparent);
	}

	.lfl.is-front .lfl-faces > :global(.lav) {
		box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink-deep) 85%, transparent);
	}

	.lfl.is-front .lfl-faces > :global(.lav + .lav) {
		margin-left: -6px;
	}

	.lfl.is-back {
		--lav-size: 24px;
		font: 500 15px/1.4 var(--font-display);
		opacity: 0.8;
	}

	.lfl.is-lead {
		--lav-size: 20px;
		color: color-mix(in srgb, var(--parchment) 64%, transparent);
		font: 500 14px/1.4 var(--font-display);
	}

	/* A step taller than the row's 13px text, so the face sits inside the line box. */
	.lfl.is-row {
		--lav-size: 14px;
		display: inline-flex;
		gap: 0.45em;
		max-width: 100%;
		vertical-align: -0.2em;
	}

	.lfl.is-panel {
		--lav-size: 26px;
		gap: 10px;
		font: 500 14px/1.35 var(--font-display);
	}

	.lfl.is-panel .lfl-faces > :global(.lav) {
		box-shadow: 0 0 0 2px var(--ink-raised);
	}

	.lfl.is-panel .lfl-faces > :global(.lav + .lav) {
		margin-left: -7px;
	}

	.lfl-who {
		display: grid;
		gap: 2px;
		min-width: 0;
	}

	.lfl-who b {
		font-weight: 600;
	}

	.lfl-who small {
		color: color-mix(in srgb, var(--parchment) 64%, transparent);
		font: 500 13px/1.3 var(--font-display);
	}

	/* Short screens keep the card's front to the question and the prices. */
	@media (max-height: 620px) {
		.lfl.is-front {
			display: none;
		}
	}

	/* The back gives its room to the chart, except on a wide, tall screen. */
	@media (max-height: 820px) {
		.lfl.is-back {
			display: none;
		}
	}

	@media (min-width: 900px) and (min-height: 601px) {
		.lfl.is-back {
			display: flex;
		}
	}
</style>
