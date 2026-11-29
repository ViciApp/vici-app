<script lang="ts">
	import { landingAvatarFace } from '#lib/utils/landing-sample-friends.utils.ts';

	/**
	 * One person's face on the landing, the same wherever they appear: a
	 * sample friend's portrait in one warm film grade with their own ring,
	 * anyone else a letter disc. Decorative: the line beside it names the
	 * person. Size it with `--lav-size` (22px by default).
	 */
	interface Props {
		handle: string;
	}

	const { handle }: Props = $props();

	const face = $derived(landingAvatarFace(handle));
</script>

{#if face.kind === 'portrait'}
	<i style:--lav-ring="var(--friend-ring-{face.ring})" class="lav is-portrait" aria-hidden="true">
		<img
			alt=""
			decoding="async"
			draggable="false"
			height="192"
			loading="lazy"
			src={face.src}
			width="192"
		/>
	</i>
{:else}
	<i style:--lav-tone="var(--friend-tone-{face.tone})" class="lav" aria-hidden="true">
		{face.letter}
	</i>
{/if}

<style lang="postcss">
	.lav {
		--lav-tone: var(--friend-tone-stone);
		display: inline-grid;
		flex: none;
		place-items: center;
		box-sizing: border-box;
		width: var(--lav-size, 22px);
		height: var(--lav-size, 22px);
		overflow: hidden;
		border-radius: 50%;
		outline: 1px solid color-mix(in oklab, var(--lav-tone) 55%, transparent);
		outline-offset: -1px;
		background: color-mix(in oklab, var(--lav-tone) 28%, var(--ink-raised));
		color: color-mix(in oklab, var(--lav-tone) 60%, var(--parchment));
		font: 700 calc(var(--lav-size, 22px) * 0.55) / 1 var(--font-display);
		font-style: normal;
		line-height: 0;
		vertical-align: middle;
	}

	.lav.is-portrait {
		outline-color: var(--lav-ring);
		background: var(--ink-raised);
	}

	/* One warm grade on every portrait, so the seven read as a set beside
	   the footage. The ring is an outline, painted over the photo's edge. */
	.lav img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: saturate(0.72) sepia(0.22) contrast(1.06) brightness(0.97);
	}
</style>
