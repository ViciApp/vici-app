<script lang="ts">
	/**
	 * The live marker: a red dot and its word ("Live", "Replay"), grey once
	 * the event is over. `pulse` only in an open room's header.
	 */
	interface Props {
		label: string;
		done?: boolean;
		pulse?: boolean;
	}

	const { label, done = false, pulse = false }: Props = $props();
</script>

<span class="lld" class:is-done={done} class:is-pulse={pulse && !done}>
	<i aria-hidden="true"></i>{label}
</span>

<style lang="postcss">
	.lld {
		display: inline-flex;
		gap: 6px;
		align-items: center;
		color: var(--live);
		font: 700 13px/1 var(--font-display);
		white-space: nowrap;
	}

	.lld i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: currentColor;
	}

	.lld.is-done {
		color: var(--lm-quiet);
	}

	@media (prefers-reduced-motion: no-preference) {
		.lld.is-pulse i {
			animation: lld-pulse 1.6s ease-in-out infinite;
		}
	}

	@keyframes lld-pulse {
		50% {
			opacity: 0.35;
		}
	}
</style>
