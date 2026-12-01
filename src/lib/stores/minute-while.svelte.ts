import { minuteTick_ms } from '#lib/derived/time.derived.ts';
import { fromStore } from 'svelte/store';

/**
 * The page's minute clock, held still while `active()` is false: a view kept
 * mounted off screen reads it so it neither re-renders nor refreshes each
 * minute out of sight, and catches up the moment it is shown again. Read the
 * returned function inside `$derived.by` or an effect.
 */
export const minuteWhile = (active: () => boolean): (() => number) => {
	const tick = fromStore(minuteTick_ms);
	let held = tick.current;

	const current = $derived.by(() => {
		if (active()) {
			held = tick.current;
		}

		return held;
	});

	return () => current;
};
