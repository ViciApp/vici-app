// Profile domain: the client-synced profile doc backed by typed columns,
// shaped for the API (preferences sanitized, role hydrated) and read by id
// or by search. The guarded write lives in `profile-write.ts`; the
// performance figures a single-profile read carries are derived by
// `settled-stats.ts`, never stored from a client.

import { isNullish, nonNullish } from '@dfinity/utils';
import { query, type TxQuery } from '../db/client';
import { EMAIL_MAX_LENGTH } from '../lib/constants';
import { optionalMs } from '../lib/time';
import {
	HANDLE_PATTERN,
	handleUniqueKey,
	MIN_NICKNAME_LENGTH,
	nicknameUniqueKey
} from './nickname';
import { levelOf, NO_HISTORY_FIGURES, withSettledFigures } from './settled-stats';

/** Client-facing validation failure: routes answer it as a 400/409 with the
 * message, mirroring the write-guard errors clients already handle. */
export class ProfileValidationError extends Error {}

export type ProfileVisibility = 'public' | 'friends_and_followers' | 'friends_only';

export const PROFILE_VISIBILITIES: readonly ProfileVisibility[] = [
	'public',
	'friends_and_followers',
	'friends_only'
];

export interface ProfileRow {
	user_id: string;
	nickname: string;
	avatar: string;
	avatar_parts: string;
	email: string;
	visibility: ProfileVisibility;
	daily_streak: number;
	longest_streak: number;
	daily_goal_done: number;
	daily_goal_date: string | null;
	points: number;
	archetype: string;
	interests: string[];
	last_active_day: string | null;
	deleted_at_ms: string | null;
	hibernated_at_ms: string | null;
	unlocked_achievements: string[];
	leagues_joined: number;
	bouts_won: number;
	leagues_founded: number;
	top_decile_streak: number;
	last_top_decile_day: string | null;
	sharpest_eye_best_tier: string | null;
	school_status: string | null;
	earned_menagerie: string[] | null;
	handle_last_change_ms: string | null;
	preferences: Record<string, unknown>;
	role?: string | null;
}

/** Cross-device user settings bag, sanitized to a complete shape on read. */
export interface ProfilePreferences {
	defaultAmount: { flow: string; manual: string };
	notify: {
		streakReminder: boolean;
		marketAlerts: boolean;
		friendActivity: boolean;
		weeklyDigest: boolean;
	};
	flowSessionLength: number;
	hapticsEnabled: boolean;
	soundEnabled: boolean;
	sharing: {
		profileVisibility: 'public' | 'friends' | 'private';
		callsPublic: boolean;
		leaderboardOptIn: boolean;
		worldsOptIn: boolean;
	};
	flowTags: string[];
	worldCupMode: boolean;
	savedMarketIds: string[];
	favoriteParticipantId: string;
	favoriteSide: 'YES' | 'NO' | '';
	onboardingCompleted: boolean;
}

/** The preferences another user's profile carries on a public read. The app
 * reads only the leaderboard opt-out off someone else's profile; every other
 * setting (saved markets, stake sizes, notifications, onboarding picks) is
 * the owner's alone. */
export interface PublicProfilePreferences {
	sharing: Pick<ProfilePreferences['sharing'], 'leaderboardOptIn'>;
}

/** API shape of a profile on a public read: the stored doc plus the hydrated
 * role, with only the {@link PublicProfilePreferences}. */
export interface Profile {
	userId: string;
	nickname: string;
	avatar: string;
	avatarParts: string;
	pnl: number;
	visibility: ProfileVisibility;
	role?: string;
	totalTrades: number;
	winRate: number;
	dailyStreak: number;
	longestStreak: number;
	dailyGoalDone: number;
	dailyGoalDate?: string;
	streak: number;
	accuracy: number;
	points: number;
	level: number;
	archetype: string;
	interests: string[];
	lastActiveDay?: string;
	deletedAtMs?: number;
	hibernatedAtMs?: number;
	unlockedAchievements: string[];
	contrarianWins: number;
	bestUpsetConsensus?: number;
	onFireStreak: number;
	comebacks: number;
	winningCategories: number;
	leaguesJoined: number;
	boutsWon: number;
	leaguesFounded: number;
	topDecileStreak: number;
	lastTopDecileDay?: string;
	sharpestEyeBestTier?: string;
	schoolStatus?: string;
	earnedMenagerie?: string[];
	handleLastChangeMs?: number;
	preferences: PublicProfilePreferences;
}

/** Map the persisted visibility to the three-way sharing choice, so legacy
 * rows without a stored sharing slice reflect their actual visibility. */
const visibilityToSharing = (
	visibility: ProfileVisibility | undefined
): 'public' | 'friends' | 'private' => {
	if (visibility === 'public') {
		return 'public';
	}

	if (visibility === 'friends_and_followers') {
		return 'friends';
	}

	return 'private';
};

export const asRecord = (value: unknown): Record<string, unknown> =>
	typeof value === 'object' && nonNullish(value) && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {};

const asBoolean = (value: unknown, fallback: boolean): boolean =>
	typeof value === 'boolean' ? value : fallback;

/** Longest avatar the API keeps: an image URL. */
export const PROFILE_AVATAR_MAX_LENGTH = 2048;

/** Longest of every other free string on the profile (the serialized avatar
 * picks, catalog ids, day keys, the preference values): far above
 * anything the app writes, and small enough that the public reads listing
 * profiles stay small. */
export const PROFILE_TEXT_MAX_LENGTH = 256;

/** Most entries of a catalog id list on the profile (interests, achievements,
 * menagerie keys, Flow tags): each catalog is far smaller. */
export const PROFILE_LIST_MAX_ITEMS = 256;

/** Most saved markets one profile keeps. Saves append, so a longer list keeps
 * its latest entries. */
export const PROFILE_SAVED_MARKETS_MAX_ITEMS = 1000;

const asString = (value: unknown, fallback: string): string =>
	typeof value === 'string' && value.length <= PROFILE_TEXT_MAX_LENGTH ? value : fallback;

/** The string entries of a list within the caps, keeping the latest
 * `maxItems`, so a row stored before the caps reads at the bounded size. */
const asStringArray = ({ value, maxItems }: { value: unknown; maxItems: number }): string[] =>
	Array.isArray(value)
		? value
				.filter(
					(item): item is string =>
						typeof item === 'string' && item.length <= PROFILE_TEXT_MAX_LENGTH
				)
				.slice(-maxItems)
		: [];

/** A stored string within its cap; a longer one, stored before the caps,
 * reads as unset. */
const storedText = ({
	value,
	max = PROFILE_TEXT_MAX_LENGTH
}: {
	value: string | null | undefined;
	max?: number;
}): string | undefined => (nonNullish(value) && value.length <= max ? value : undefined);

/**
 * Hydrates AND sanitizes the preferences bag so every field is present with
 * its default before the value reaches a client or the table. Missing nested
 * fields are backfilled (legacy rows predate several of them) and unknown
 * keys are dropped, keeping the stored and the read shape canonical.
 */
export const sanitizePreferences = ({
	preferences,
	visibility
}: {
	preferences: unknown;
	visibility: ProfileVisibility | undefined;
}): ProfilePreferences => {
	const incoming = asRecord(preferences);
	const defaultAmount = asRecord(incoming.defaultAmount);
	const notify = asRecord(incoming.notify);
	const sharing = asRecord(incoming.sharing);
	const sharingVisibility = sharing.profileVisibility;

	return {
		defaultAmount: {
			flow: asString(defaultAmount.flow, '0'),
			manual: asString(defaultAmount.manual, '0')
		},
		notify: {
			streakReminder: asBoolean(notify.streakReminder, true),
			marketAlerts: asBoolean(notify.marketAlerts, true),
			friendActivity: asBoolean(notify.friendActivity, false),
			weeklyDigest: asBoolean(notify.weeklyDigest, true)
		},
		flowSessionLength:
			typeof incoming.flowSessionLength === 'number' && Number.isFinite(incoming.flowSessionLength)
				? incoming.flowSessionLength
				: 10,
		hapticsEnabled: asBoolean(incoming.hapticsEnabled, true),
		soundEnabled: asBoolean(incoming.soundEnabled, true),
		sharing: {
			profileVisibility:
				sharingVisibility === 'public' ||
				sharingVisibility === 'friends' ||
				sharingVisibility === 'private'
					? sharingVisibility
					: visibilityToSharing(visibility),
			callsPublic: asBoolean(sharing.callsPublic, true),
			leaderboardOptIn: asBoolean(sharing.leaderboardOptIn, true),
			worldsOptIn: asBoolean(sharing.worldsOptIn, true)
		},
		flowTags: asStringArray({ value: incoming.flowTags, maxItems: PROFILE_LIST_MAX_ITEMS }),
		worldCupMode: asBoolean(incoming.worldCupMode, false),
		savedMarketIds: asStringArray({
			value: incoming.savedMarketIds,
			maxItems: PROFILE_SAVED_MARKETS_MAX_ITEMS
		}),
		favoriteParticipantId: asString(incoming.favoriteParticipantId, ''),
		favoriteSide:
			incoming.favoriteSide === 'YES' || incoming.favoriteSide === 'NO'
				? incoming.favoriteSide
				: '',
		onboardingCompleted: asBoolean(incoming.onboardingCompleted, false)
	};
};

/** Shape a stored row into the API doc fields both profile shapes share:
 * defaults applied, role hydrated from the users table ('user' is the
 * canonical "no role" state). The settled-history figures read as no record
 * here: a single-profile read fills them in with `withSettledFigures`, a list
 * read that shows them (the leaderboard) with the record it ranked. Free
 * strings and lists read within the write caps, so a row stored before them
 * reads at the bounded size and the owner's next write stores it so. */
const shapeProfileDoc = (row: ProfileRow): Omit<Profile, 'preferences'> => ({
	userId: row.user_id,
	nickname: row.nickname ?? '',
	avatar: storedText({ value: row.avatar, max: PROFILE_AVATAR_MAX_LENGTH }) ?? '',
	avatarParts: storedText({ value: row.avatar_parts }) ?? '',
	visibility: row.visibility,
	...NO_HISTORY_FIGURES,
	...(nonNullish(row.role) && row.role !== 'user' ? { role: row.role } : {}),
	dailyStreak: row.daily_streak ?? 0,
	longestStreak: row.longest_streak ?? 0,
	dailyGoalDone: row.daily_goal_done ?? 0,
	dailyGoalDate: row.daily_goal_date ?? undefined,
	points: row.points ?? 0,
	level: levelOf(row.points ?? 0),
	archetype: storedText({ value: row.archetype }) ?? '',
	interests: asStringArray({ value: row.interests, maxItems: PROFILE_LIST_MAX_ITEMS }),
	lastActiveDay: storedText({ value: row.last_active_day }),
	deletedAtMs: optionalMs(row.deleted_at_ms),
	hibernatedAtMs: optionalMs(row.hibernated_at_ms),
	unlockedAchievements: asStringArray({
		value: row.unlocked_achievements,
		maxItems: PROFILE_LIST_MAX_ITEMS
	}),
	leaguesJoined: row.leagues_joined ?? 0,
	boutsWon: row.bouts_won ?? 0,
	leaguesFounded: row.leagues_founded ?? 0,
	topDecileStreak: row.top_decile_streak ?? 0,
	lastTopDecileDay: storedText({ value: row.last_top_decile_day }),
	sharpestEyeBestTier: storedText({ value: row.sharpest_eye_best_tier }),
	schoolStatus: row.school_status ?? undefined,
	earnedMenagerie: isNullish(row.earned_menagerie)
		? undefined
		: asStringArray({ value: row.earned_menagerie, maxItems: PROFILE_LIST_MAX_ITEMS }),
	handleLastChangeMs: optionalMs(row.handle_last_change_ms)
});

const rowPreferences = (row: ProfileRow): ProfilePreferences =>
	sanitizePreferences({ preferences: row.preferences, visibility: row.visibility });

/** The shape of every public profile read (leaderboard, search, by-id for
 * others, handle lookup): no email, and only the
 * {@link PublicProfilePreferences}. */
export const shapeProfile = (row: ProfileRow): Profile => ({
	...shapeProfileDoc(row),
	preferences: { sharing: { leaderboardOptIn: rowPreferences(row).sharing.leaderboardOptIn } }
});

/** A profile is hidden from PUBLIC reads iff it is soft-deleted OR
 * hibernated. The owner's own read is never gated, so the client can still
 * offer recovery / resume. */
export const isPubliclyHidden = (
	row: Pick<ProfileRow, 'deleted_at_ms' | 'hibernated_at_ms'>
): boolean => nonNullish(row.deleted_at_ms) || nonNullish(row.hibernated_at_ms);

/** {@link isPubliclyHidden} negated as SQL, over a `profiles` row aliased `p`:
 * the filter of every public profile read. */
export const PUBLICLY_VISIBLE_PROFILE_SQL =
	'p.deleted_at_ms is null and p.hibernated_at_ms is null';

/**
 * A sharing opt-out as SQL over a `profiles` row aliased `p`: only a stored
 * JSON `false` opts out, the same reading {@link sanitizePreferences} gives
 * the profile, and a missing profile counts as opted in. It compares jsonb
 * instead of casting the text, so a malformed stored value can never fail
 * the query.
 */
const sharingOptedInSql = (flag: 'leaderboardOptIn' | 'worldsOptIn'): string =>
	`(p.preferences #> '{sharing,${flag}}') is distinct from 'false'::jsonb`;

/** "Show on global leaderboard": the filter of every public leaderboard. */
export const LEADERBOARD_OPTED_IN_SQL = sharingOptedInSql('leaderboardOptIn');

/** "Show in Worlds Universities": the roster filter of the Worlds standings. */
export const WORLDS_OPTED_IN_SQL = sharingOptedInSql('worldsOptIn');

/** The owner's own profile: the doc with the whole preferences bag and the
 * private email. Only the /me surface and an owner-scoped read may ever
 * serialize this; every public read uses {@link shapeProfile}. */
export interface OwnProfile extends Omit<Profile, 'preferences'> {
	email: string;
	preferences: ProfilePreferences;
}

export const shapeOwnProfile = (row: ProfileRow): OwnProfile => ({
	...shapeProfileDoc(row),
	preferences: rowPreferences(row),
	email: storedText({ value: row.email, max: EMAIL_MAX_LENGTH }) ?? ''
});

export const PROFILE_COLUMNS = `p.user_id, p.nickname, p.avatar, p.avatar_parts, p.email,
	p.visibility, p.daily_streak, p.longest_streak, p.daily_goal_done, p.daily_goal_date,
	p.points, p.archetype, p.interests, p.last_active_day, p.deleted_at_ms::text,
	p.hibernated_at_ms::text, p.unlocked_achievements, p.leagues_joined, p.bouts_won,
	p.leagues_founded, p.top_decile_streak, p.last_top_decile_day, p.sharpest_eye_best_tier,
	p.school_status, p.earned_menagerie, p.handle_last_change_ms::text, p.preferences, u.role`;

export const getProfileRow = async ({
	userId,
	q = query
}: {
	userId: string;
	q?: TxQuery;
}): Promise<ProfileRow | undefined> => {
	const rows = await q<ProfileRow>(
		`select ${PROFILE_COLUMNS}
		 from profiles p
		 join users u on u.id = p.user_id
		 where p.user_id = $1`,
		[userId]
	);

	return rows[0];
};

/**
 * Public profile lookup: a soft-deleted or hibernated account is invisible
 * to OTHER callers, but the owner can always read their own (possibly
 * hidden) row, which the client relies on to drive recovery / resume.
 */
export const getProfileView = async ({
	userId,
	callerId
}: {
	userId: string;
	callerId?: string;
}): Promise<Profile | OwnProfile | undefined> => {
	const row = await getProfileRow({ userId });

	if (isNullish(row)) {
		return;
	}

	if (isPubliclyHidden(row) && callerId !== userId) {
		return;
	}

	return await withSettledFigures(callerId === userId ? shapeOwnProfile(row) : shapeProfile(row));
};

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, (ch) => `\\${ch}`);

/** The shortest search query that runs: the shortest handle, so any handle
 * stays findable while a blank or one-letter query cannot list everyone. */
export const PROFILE_SEARCH_MIN_QUERY_LENGTH = MIN_NICKNAME_LENGTH;

/** The longest search query taken: room above the longest identifier a
 * search matches (a principal's text form, 63 characters), for pasted
 * whitespace that the search trims. */
export const PROFILE_SEARCH_MAX_QUERY_LENGTH = 128;

/** Rows one search answers at most. */
export const PROFILE_SEARCH_MAX_RESULTS = 20;

/** Public search over non-hidden profiles: nickname substring match plus the
 * user id and any linked legacy principal, so imported accounts stay
 * findable by their historic identifier. A query shorter than
 * {@link PROFILE_SEARCH_MIN_QUERY_LENGTH} matches nothing. Results are capped,
 * so the exact handle ranks first, then handles that start with the query:
 * the add-friend lookup picks the exact handle out of this page. */

export const searchProfiles = async (queryStr: string): Promise<Profile[]> => {
	const needle = queryStr.trim().toLowerCase();

	if (needle.length < PROFILE_SEARCH_MIN_QUERY_LENGTH) {
		return [];
	}

	const escaped = escapeLike(needle);

	const rows = await query<ProfileRow>(
		`select ${PROFILE_COLUMNS}
		 from profiles p
		 join users u on u.id = p.user_id
		 where ${PUBLICLY_VISIBLE_PROFILE_SQL}
		   and (
		     lower(p.nickname) like $1 escape '\\'
		     or p.user_id::text like $1 escape '\\'
		     or exists (
		       select 1 from legacy_principals lp
		       where lp.user_id = p.user_id and lower(lp.principal) like $1 escape '\\'
		     )
		   )
		 order by lower(p.nickname) = $2 desc,
		          lower(p.nickname) like $3 escape '\\' desc,
		          lower(p.nickname),
		          p.user_id
		 limit $4`,
		[`%${escaped}%`, needle, `${escaped}%`, PROFILE_SEARCH_MAX_RESULTS]
	);

	return rows.map(shapeProfile);
};

/**
 * The public profile a typed `@handle` names, for adding a friend: the one
 * holding exactly that handle (the stored text, then the legacy fold, which
 * keeps separators; an imported duplicate can hold its handle with an empty
 * legacy key), otherwise the one whose handle key matches, so `antonioventilii` finds a
 * stored `antonio.ventilii` and the reverse. The handle key is not unique
 * while lookalikes that predate the handle rule remain, so ties break the
 * same way on every call: the handle within the rule first, then the earliest
 * profile. `undefined` when nothing visible matches or the text folds to no
 * key at all.
 */
export const getProfileByHandle = async (handle: string): Promise<Profile | undefined> => {
	const typed = handle.trim().replace(/^@+/, '');
	const exactKey = nicknameUniqueKey(typed);
	const lookalikeKey = handleUniqueKey(typed);

	if (exactKey === '' && lookalikeKey === '') {
		return;
	}

	const rows = await query<ProfileRow>(
		`select ${PROFILE_COLUMNS}
		 from profiles p
		 join users u on u.id = p.user_id
		 where ${PUBLICLY_VISIBLE_PROFILE_SQL}
		   and ((p.nickname_key = $1 and $1 <> '') or (p.handle_key = $2 and $2 <> ''))
		 order by p.nickname = $4 desc,
		          p.nickname_key = $1 desc,
		          p.nickname ~ $3 desc,
		          p.created_at,
		          p.user_id
		 limit 1`,
		[exactKey, lookalikeKey, HANDLE_PATTERN.source, typed]
	);

	return nonNullish(rows[0]) ? await withSettledFigures(shapeProfile(rows[0])) : undefined;
};
