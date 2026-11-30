import { userStatsStore } from '#lib/stores/user-stats.store.ts';
import { userStore } from '#lib/stores/user.store.ts';
import type { UserStatsDoc } from '#lib/types/user-stats.ts';
import { derived, type Readable } from 'svelte/store';

/**
 * The signed-in user's Dash stats, only while they belong to the account
 * signed in now: a shared device or an account switch never shows the
 * previous user's figures, even before the next refresh lands.
 */
export const myUserStats: Readable<UserStatsDoc | undefined> = derived(
	[userStatsStore, userStore],
	([$stats, { user }]) => ($stats?.owner === user?.owner ? $stats : undefined)
);
