import {
	LANDING_FRIEND_GUESS,
	LANDING_SAMPLE_FRIEND_PORTRAIT_DIR,
	LANDING_SAMPLE_FRIENDS,
	LANDING_SAMPLE_OTHERS_MIN,
	LANDING_SAMPLE_OTHERS_SPAN,
	type LandingSampleFriend
} from '#lib/constants/landing-sample-friends.constants.ts';
import type { LandingCallSide } from '#lib/types/landing-call.ts';
import { fnv1a32 } from '#lib/utils/hash.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';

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
 * How many edits turn one handle into the other: a letter changed, missing
 * or extra, or two neighbouring letters swapped.
 */
export const landingHandleEdits = ({ from, to }: { from: string; to: string }): number => {
	const rows = Array.from({ length: from.length + 1 }, (_, i) => [
		i,
		...Array<number>(to.length).fill(0)
	]);
	rows[0] = Array.from({ length: to.length + 1 }, (_, j) => j);

	for (let i = 1; i <= from.length; i++) {
		for (let j = 1; j <= to.length; j++) {
			const changed = from[i - 1] === to[j - 1] ? 0 : 1;
			const swapped =
				i > 1 && j > 1 && from[i - 1] === to[j - 2] && from[i - 2] === to[j - 1]
					? rows[i - 2][j - 2] + 1
					: Infinity;

			rows[i][j] = Math.min(
				rows[i - 1][j] + 1,
				rows[i][j - 1] + 1,
				rows[i - 1][j - 1] + changed,
				swapped
			);
		}
	}

	return rows[from.length][to.length];
};

/**
 * What a Markets search for "@" + `typed` finds among the sample friends:
 * - `typing`: "" or the start of one or more handles, still being typed;
 * - `friend`: a sample friend's handle;
 * - `guess`: no friend has it, but one is close enough (`LANDING_FRIEND_GUESS`),
 *   the closest, the first in order on a tie;
 * - `none`: nobody close.
 */
export type LandingFriendSearch =
	| { kind: 'typing'; typed: string; friends: LandingSampleFriend[] }
	| { kind: 'friend' | 'guess'; typed: string; handle: LandingSampleFriend }
	| { kind: 'none'; typed: string };

export const landingFriendSearch = (typed: string): LandingFriendSearch => {
	if (isLandingSampleFriend(typed)) {
		return { kind: 'friend', typed, handle: typed };
	}

	const friends = landingFriendsMatching(typed);

	if (friends.length > 0) {
		return { kind: 'typing', typed, friends };
	}

	const { minLength, shortUpTo, shortEdits, longEdits } = LANDING_FRIEND_GUESS;
	const reach = typed.length <= shortUpTo ? shortEdits : longEdits;
	const closest =
		typed.length < minLength
			? undefined
			: LANDING_SAMPLE_FRIENDS.map((handle) => ({
					handle,
					edits: landingHandleEdits({ from: typed, to: handle })
				}))
					.filter(({ edits }) => edits <= reach)
					.reduce<{ handle: LandingSampleFriend; edits: number } | undefined>(
						(best, next) => (isNullish(best) || next.edits < best.edits ? next : best),
						undefined
					);

	return isNullish(closest)
		? { kind: 'none', typed }
		: { kind: 'guess', typed, handle: closest.handle };
};

/** A search that applies at once: no guessing while a handle is typed right. */
export const isLandingFriendSearchSure = ({ kind }: LandingFriendSearch): boolean =>
	kind === 'typing' || kind === 'friend';

/** The friends offered under the search: those a handle starts, or the closest to a mistyped one. */
export const landingFriendSearchPicks = (search: LandingFriendSearch): LandingSampleFriend[] => {
	if (search.kind === 'typing') {
		return search.friends;
	}

	return search.kind === 'guess' ? [search.handle] : [];
};

/** The sample friend a search lists the calls of, if any. */
export const landingFriendSearchHandle = (
	search: LandingFriendSearch | undefined
): LandingSampleFriend | undefined =>
	search?.kind === 'friend' || search?.kind === 'guess' ? search.handle : undefined;

/**
 * Whether a market stays listed under an "@handle" search: a friend found or
 * guessed keeps the markets they `called`; nobody close keeps none; a handle
 * still being typed, or a first guess still waiting (`undefined`), keeps all.
 */
export const landingFriendSearchKeeps = ({
	search,
	called
}: {
	search: LandingFriendSearch | undefined;
	called: boolean;
}): boolean => (nonNullish(landingFriendSearchHandle(search)) ? called : search?.kind !== 'none');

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
