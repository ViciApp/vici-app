import {
	getMyProfile as getMyProfileApi,
	getUserStats as getUserStatsApi
} from '#lib/api-client/client.ts';
import { DERIVED_PROFILE_FIELDS } from '#lib/constants/profile.constants.ts';
import { notifyAchievementsUnlocked } from '#lib/services/achievements.services.ts';
import { userStatsStore } from '#lib/stores/user-stats.store.ts';
import { userStore } from '#lib/stores/user.store.ts';
import type { UserProfile } from '#lib/types/profile.ts';
import { isNullish } from '@dfinity/utils';
import { get } from 'svelte/store';

type DerivedProfileFields = Pick<UserProfile, (typeof DERIVED_PROFILE_FIELDS)[number]>;

const derivedFieldsOf = (profile: UserProfile): DerivedProfileFields =>
	Object.fromEntries(
		DERIVED_PROFILE_FIELDS.map((field) => [field, profile[field]])
	) as DerivedProfileFields;

/**
 * Re-read the signed-in user's performance figures and Dash stats. The API
 * derives both from settled history on every read, so a market that settled
 * since the last read shows up here. Only the derived fields are copied onto
 * the cached own profile: the rest of it is the user's own doc, which a save
 * in flight may be changing. An achievement the server unlocked since the
 * last read gets its toast.
 */
export const refreshMySettledStats = async (): Promise<void> => {
	const [profile, stats] = await Promise.all([getMyProfileApi(), getUserStatsApi()]);

	userStatsStore.set(stats);

	if (isNullish(profile)) {
		return;
	}

	const cached = get(userStore).profile;

	if (cached?.owner !== profile.owner) {
		return;
	}

	const known = new Set(cached.unlockedAchievements ?? []);

	userStore.update((current) =>
		current.profile?.owner === profile.owner
			? { ...current, profile: { ...current.profile, ...derivedFieldsOf(profile) } }
			: current
	);

	notifyAchievementsUnlocked(profile.unlockedAchievements.filter((id) => !known.has(id)));
};
