import {
	LANDING_SAMPLE_FRIEND_PORTRAIT_DIR,
	LANDING_SAMPLE_FRIENDS,
	LANDING_SAMPLE_OTHERS_MIN,
	LANDING_SAMPLE_OTHERS_SPAN,
	type LandingSampleFriend
} from '#lib/constants/landing-sample-friends.constants.ts';
import type { LandingCallSide } from '#lib/types/landing-call.ts';
import { fnv1a32 } from '#lib/utils/hash.utils.ts';
import { isNullish } from '@dfinity/utils';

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

export const isLandingSampleFriend = (handle: string): handle is LandingSampleFriend =>
	(LANDING_SAMPLE_FRIENDS as readonly string[]).includes(handle);

export type LandingAvatarFace =
	{ kind: 'portrait'; src: string } | { kind: 'letter'; letter: string };

/**
 * How a person is drawn: a sample friend by their portrait, anyone else by
 * the first letter of the handle on a disc.
 */
export const landingAvatarFace = (handle: string): LandingAvatarFace => {
	const name = handle.replace(/^@/, '').toLowerCase();

	if (isLandingSampleFriend(name)) {
		return {
			kind: 'portrait',
			src: `${LANDING_SAMPLE_FRIEND_PORTRAIT_DIR}/${name}.jpg`
		};
	}

	return { kind: 'letter', letter: name.charAt(0).toUpperCase() };
};

/**
 * The handle a Markets search asks for when it starts with "@" ("@gi" is
 * "gi", "@" alone is ""), lower-cased and up to the first space; `undefined`
 * for any other search.
 */
export const landingFriendQuery = (query: string): string | undefined => {
	const typed = query.trim().toLowerCase();

	return typed.startsWith('@') ? typed.slice(1).split(/\s/)[0] : undefined;
};

/** The sample friends whose handle starts with `prefix`, in their order. */
export const landingFriendsMatching = (prefix: string): LandingSampleFriend[] =>
	LANDING_SAMPLE_FRIENDS.filter((handle) => handle.startsWith(prefix));

/**
 * The side a sample friend called on a market: the friends a market names
 * all took the side the crowd leans to, as its detail says. `undefined` when
 * the friend is not one of the market's or its price is not known.
 */
export const landingFriendCall = ({
	seriesId,
	handle,
	yesPercent
}: {
	seriesId: string;
	handle: string;
	yesPercent?: number;
}): LandingCallSide | undefined => {
	if (
		isNullish(yesPercent) ||
		!landingSampleFriendsOf(seriesId).handles.some((friend) => friend === handle)
	) {
		return;
	}

	return landingCrowdSide(yesPercent);
};

/** The side a market's crowd leans to, the side its sample friends took. */
export const landingCrowdSide = (yesPercent: number): LandingCallSide =>
	yesPercent >= 50 ? 'yes' : 'no';
