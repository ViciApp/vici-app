import {
	getMyProfile as getMyProfileApi,
	getUserStats as getUserStatsApi
} from '#lib/api-client/client.ts';
import { SETTLED_PROFILE_FIELDS } from '#lib/constants/profile.constants.ts';
import { userStatsStore } from '#lib/stores/user-stats.store.ts';
import { userStore } from '#lib/stores/user.store.ts';
import type { UserProfile } from '#lib/types/profile.ts';
import { isNullish } from '@dfinity/utils';

type SettledProfileFigures = Pick<UserProfile, (typeof SETTLED_PROFILE_FIELDS)[number]>;

const settledFiguresOf = (profile: UserProfile): SettledProfileFigures =>
	Object.fromEntries(
		SETTLED_PROFILE_FIELDS.map((field) => [field, profile[field]])
	) as SettledProfileFigures;

/**
 * Re-read the signed-in user's performance figures and Dash stats. The API
 * derives both from settled history on every read, so a market that settled
 * since the last read shows up here. Only the derived fields are copied onto
 * the cached own profile: the rest of it is the user's own doc, which a save
 * in flight may be changing.
 */
export const refreshMySettledStats = async (): Promise<void> => {
	const [profile, stats] = await Promise.all([getMyProfileApi(), getUserStatsApi()]);

	userStatsStore.set(stats);

	if (isNullish(profile)) {
		return;
	}

	userStore.update((current) =>
		current.profile?.owner === profile.owner
			? { ...current, profile: { ...current.profile, ...settledFiguresOf(profile) } }
			: current
	);
};
