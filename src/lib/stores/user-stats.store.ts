import type { UserStatsDoc } from '#lib/types/user-stats.ts';
import { writable } from 'svelte/store';

/**
 * The signed-in user's Dash stats (per-category settled calls and the latest
 * settlements), kept fresh by `LoaderMyStats`. `undefined` until the first
 * read lands.
 */
export const userStatsStore = writable<UserStatsDoc | undefined>(undefined);
