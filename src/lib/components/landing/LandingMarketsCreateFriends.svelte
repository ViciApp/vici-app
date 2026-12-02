<script lang="ts">
	import LandingAvatar from '#lib/components/landing/LandingAvatar.svelte';
	import { LANDING_CREATE_BACKERS_NEEDED } from '#lib/constants/landing-create.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';

	/**
	 * The friends of a new market: asked to back a public one (it opens once
	 * enough people back it and it passes review), or the only ones who can
	 * call a circle one. The status line shows once a friend is picked; the
	 * visitor is the first backer.
	 */
	interface Props {
		handles: readonly string[];
		invited: readonly string[];
		circle: boolean;
		oninvite: (handle: string) => void;
	}

	const { handles, invited, circle, oninvite }: Props = $props();

	const RING = 2 * Math.PI * 16;
</script>

<div class="lmf">
	<div class="lmf-head">
		<b>
			{t({
				locale: $localeStore,
				key: circle ? 'landing.create.who' : 'landing.create.friends_public'
			})}
		</b>
		<small>
			{t({
				locale: $localeStore,
				key: circle ? 'landing.create.friends_circle_hint' : 'landing.create.friends_public_hint',
				params: { count: LANDING_CREATE_BACKERS_NEEDED }
			})}
		</small>
	</div>
	<div
		class="lmf-chips"
		aria-label={t({
			locale: $localeStore,
			key: circle ? 'landing.create.friends_circle_group' : 'landing.create.friends_public_group'
		})}
		role="group"
	>
		{#each handles as handle (handle)}
			<button
				class="lmf-chip"
				aria-pressed={invited.includes(handle)}
				onclick={() => oninvite(handle)}
				type="button"
			>
				<LandingAvatar {handle} />
				{`@${handle}`}
			</button>
		{/each}
	</div>
	{#if invited.length > 0}
		<p class="lmf-st">
			{#if circle}
				{t({
					locale: $localeStore,
					key:
						invited.length === 1
							? 'landing.create.circle_opens_one'
							: 'landing.create.circle_opens',
					params: { count: invited.length }
				})}
			{:else}
				<svg class="lmf-ring" aria-hidden="true" height="28" viewBox="0 0 40 40" width="28">
					<circle cx="20" cy="20" r="16" />
					<circle
						class="is-done"
						cx="20"
						cy="20"
						r="16"
						stroke-dasharray="{(RING / LANDING_CREATE_BACKERS_NEEDED).toFixed(1)} {RING.toFixed(1)}"
						transform="rotate(-90 20 20)"
					/>
					<text text-anchor="middle" x="20" y="24.5">1</text>
				</svg>
				<span>
					{t({
						locale: $localeStore,
						key: 'landing.create.backers',
						params: { need: LANDING_CREATE_BACKERS_NEEDED, asked: invited.length }
					})}
				</span>
			{/if}
		</p>
	{/if}
</div>

<style lang="postcss">
	.lmf {
		display: grid;
		gap: 16px;
	}

	.lmf-head {
		display: grid;
		gap: 2px;
		padding-top: 14px;
		border-top: 1px solid var(--lmk-line);
	}

	.lmf-head b {
		font: 700 17px/1.2 var(--font-headline, var(--font-display));
		letter-spacing: -0.015em;
	}

	.lmf-head small {
		color: var(--lmk-quiet);
		font: 400 13px/1.4 var(--font-display);
	}

	.lmf-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.lmf-chip {
		--lav-size: 28px;
		display: inline-flex;
		gap: 7px;
		align-items: center;
		height: 36px;
		padding: 0 14px 0 4px;
		border: 0;
		border-radius: 999px;
		background: var(--lmk-pane);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		cursor: pointer;
	}

	.lmf-chip[aria-pressed='true'] {
		background: var(--parchment);
		color: var(--ink);
		box-shadow: none;
	}

	.lmf-chip:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	.lmf-st {
		display: flex;
		gap: 10px;
		align-items: center;
		margin: 0;
		font: 600 13px/1.35 var(--font-display);
	}

	.lmf-ring {
		flex: none;
	}

	.lmf-ring circle {
		fill: none;
		stroke: var(--lmk-line);
		stroke-width: 3;
	}

	.lmf-ring circle.is-done {
		stroke: var(--parchment);
		stroke-linecap: round;
	}

	.lmf-ring text {
		fill: var(--parchment);
		font: 800 13px var(--font-display);
	}

	@media (hover: hover) and (pointer: fine) {
		.lmf-chip:not([aria-pressed='true']):hover {
			background: var(--lmk-raised);
		}
	}

	@media (pointer: coarse) {
		.lmf-chip {
			height: 44px;
		}
	}
</style>
