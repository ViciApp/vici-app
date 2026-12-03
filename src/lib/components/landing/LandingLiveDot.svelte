<script lang="ts">
	/**
	 * The live marker: a white dot with the Live pulse and its word ("Live",
	 * "Replay") in the text colour; the dot turns grey once the event is over.
	 */
	interface Props {
		label: string;
		done?: boolean;
	}

	const { label, done = false }: Props = $props();
</script>

<span class="lld" class:is-done={done}>
	<i class:landing-live-pulse={!done} aria-hidden="true"></i>{label}
</span>

<style lang="postcss">
	.lld {
		display: inline-flex;
		gap: 6px;
		align-items: center;
		font: 600 13px/1 var(--font-display);
		white-space: nowrap;
	}

	.lld i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.lld.is-done i {
		background: var(--lm-quiet);
	}
</style>
