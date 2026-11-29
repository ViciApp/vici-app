import {
	LANDING_AVATAR_LETTER_TONES,
	LANDING_SAMPLE_FRIEND_PORTRAIT_DIR,
	LANDING_SAMPLE_FRIENDS,
	LANDING_SAMPLE_OTHERS_MIN,
	LANDING_SAMPLE_OTHERS_SPAN,
	type LandingAvatarTone,
	type LandingSampleFriend
} from '#lib/constants/landing-sample-friends.constants.ts';
import { fnv1a32 } from '#lib/utils/hash.utils.ts';

export interface LandingSampleFriendsOf {
	/** Three distinct friends, the named one first. */
	handles: readonly [LandingSampleFriend, LandingSampleFriend, LandingSampleFriend];
	/** How many others called it besides the named friend. */
	others: number;
}

/**
 * The sample friends of a market, the same for the same series wherever it
 * is shown: the friends line names the first, the avatar stacks take the
 * first two or three.
 */
export const landingSampleFriendsOf = (seriesId: string): LandingSampleFriendsOf => {
	const seed = fnv1a32(seriesId);
	const at = (offset: number): LandingSampleFriend =>
		LANDING_SAMPLE_FRIENDS[(seed + offset) % LANDING_SAMPLE_FRIENDS.length];

	return {
		handles: [at(0), at(1), at(2)],
		others: LANDING_SAMPLE_OTHERS_MIN + (Math.floor(seed / 7) % LANDING_SAMPLE_OTHERS_SPAN)
	};
};

const isLandingSampleFriend = (handle: string): handle is LandingSampleFriend =>
	(LANDING_SAMPLE_FRIENDS as readonly string[]).includes(handle);

export type LandingAvatarFace =
	| { kind: 'portrait'; src: string; ring: number }
	| { kind: 'letter'; letter: string; tone: LandingAvatarTone };

/**
 * How a person is drawn: a sample friend by their portrait and ring (1 to
 * 7, the `--friend-ring-*` token), anyone else by the first letter of the
 * handle on a disc of that letter's tone.
 */
export const landingAvatarFace = (handle: string): LandingAvatarFace => {
	const name = handle.replace(/^@/, '').toLowerCase();

	if (isLandingSampleFriend(name)) {
		return {
			kind: 'portrait',
			src: `${LANDING_SAMPLE_FRIEND_PORTRAIT_DIR}/${name}.jpg`,
			ring: LANDING_SAMPLE_FRIENDS.indexOf(name) + 1
		};
	}

	const letter = name.charAt(0);

	return {
		kind: 'letter',
		letter: letter.toUpperCase(),
		tone: LANDING_AVATAR_LETTER_TONES[letter] ?? 'stone'
	};
};
