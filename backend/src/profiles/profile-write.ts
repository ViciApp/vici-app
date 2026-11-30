// The owner's profile write: structural validation of the client-sent doc,
// the server-enforced guards (nickname validity + uniqueness, the
// handle-change cooldown) and the guarded upsert. The Flow daily goal
// (`daily_goal_done` / `daily_goal_date`) is not part of the doc: only the
// flow-swipe counter in `flow.ts` writes it.

import { isNullish, nonNullish } from '@dfinity/utils';
import { isUniqueViolation, tx, type TxQuery } from '../db/client';
import {
	checkNicknameAvailability,
	HANDLE_LAST_CHANGE_TOLERANCE_MS,
	handleCooldownDaysLeft,
	handleUniqueKey,
	lockHandleKey,
	MAX_HANDLE_LENGTH,
	MIN_HANDLE_LENGTH,
	nicknameUniqueKey,
	type NicknameRefusal
} from './nickname';
import {
	getProfileRow,
	PROFILE_VISIBILITIES,
	ProfileValidationError,
	sanitizePreferences,
	shapeOwnProfile,
	type OwnProfile,
	type ProfilePreferences,
	type ProfileRow,
	type ProfileVisibility
} from './profile';
import { withSettledFigures } from './settled-stats';

/** Ceiling of every client-written integer counter on the profile (the
 * streaks, the level, the top-decile run): far above any real activity, and
 * far below the `int` columns that hold them. */
export const MAX_PROFILE_COUNTER = 1_000_000;

/** Ceiling of the client-written lifetime points score, the sort key of the
 * points ranking (leaderboard, rank, rival): far above any real total, and
 * small enough that the ordering stays exact. Equal to the app's
 * `MAX_PROFILE_POINTS` (`src/lib/constants/profile.constants.ts`); the
 * shared-drift suite pins the two. */
export const MAX_PROFILE_POINTS = 1_000_000_000;

/** Client-writable profile doc: everything but the identity, the role, the
 * server-owned Flow daily goal, the server-set `schoolStatus` (only school
 * verification writes it) and the performance figures, which are derived on
 * every read (`settled-stats.ts`); a client write keeps the stored ones and
 * any of those fields it sends are ignored. */
export interface ProfileInput {
	nickname: string;
	avatar: string;
	avatarParts: string;
	email: string;
	visibility: ProfileVisibility;
	dailyStreak: number;
	longestStreak: number;
	points: number;
	level: number;
	archetype: string;
	interests: string[];
	lastActiveDay?: string;
	unlockedAchievements: string[];
	topDecileStreak: number;
	lastTopDecileDay?: string;
	sharpestEyeBestTier?: string;
	earnedMenagerie?: string[];
	handleLastChangeMs?: number;
	preferences: ProfilePreferences;
}

const boundedInteger = ({
	value,
	field,
	fallback,
	max
}: {
	value: unknown;
	field: string;
	fallback: number;
	max: number;
}): number => {
	if (isNullish(value)) {
		return fallback;
	}

	if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > max) {
		throw new ProfileValidationError(`${field} must be an integer between 0 and ${max}.`);
	}

	return value;
};

/** A client-written count stored in an `int` column: an integer within
 * [0, MAX_PROFILE_COUNTER], so a fraction or an out-of-range value is a 400
 * and never a database fault. */
const counter = (value: unknown, field: string, fallback: number): number =>
	boundedInteger({ value, field, fallback, max: MAX_PROFILE_COUNTER });

/** A client-written epoch stamp stored in a `bigint` column: a whole
 * millisecond count, so a fraction is a 400 and never a database fault. */
const optionalEpochMs = (value: unknown, field: string): number | undefined => {
	if (isNullish(value)) {
		return;
	}

	return boundedInteger({ value, field, fallback: 0, max: Number.MAX_SAFE_INTEGER });
};

const stringField = (value: unknown, field: string, fallback: string): string => {
	if (isNullish(value)) {
		return fallback;
	}

	if (typeof value !== 'string') {
		throw new ProfileValidationError(`${field} must be a string.`);
	}

	return value;
};

const optionalString = (value: unknown, field: string): string | undefined => {
	if (isNullish(value)) {
		return;
	}

	return stringField(value, field, '');
};

const stringArray = (value: unknown, field: string): string[] => {
	if (isNullish(value)) {
		return [];
	}

	if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
		throw new ProfileValidationError(`${field} must be an array of strings.`);
	}

	return value as string[];
};

/** Structural validation of the client-sent doc, mirroring the strict
 * profile schema: typed fields, finite numbers, known visibility values. */
export const parseProfileInput = (body: Record<string, unknown>): ProfileInput => {
	const visibility = body.visibility ?? 'friends_only';

	if (!PROFILE_VISIBILITIES.includes(visibility as ProfileVisibility)) {
		throw new ProfileValidationError('visibility must be a known visibility value.');
	}

	return {
		nickname: stringField(body.nickname, 'nickname', ''),
		avatar: stringField(body.avatar, 'avatar', ''),
		avatarParts: stringField(body.avatarParts, 'avatarParts', ''),
		email: stringField(body.email, 'email', ''),
		visibility: visibility as ProfileVisibility,
		dailyStreak: counter(body.dailyStreak, 'dailyStreak', 0),
		longestStreak: counter(body.longestStreak, 'longestStreak', 0),
		points: boundedInteger({
			value: body.points,
			field: 'points',
			fallback: 0,
			max: MAX_PROFILE_POINTS
		}),
		level: counter(body.level, 'level', 1),
		archetype: stringField(body.archetype, 'archetype', ''),
		interests: stringArray(body.interests, 'interests'),
		lastActiveDay: optionalString(body.lastActiveDay, 'lastActiveDay'),
		unlockedAchievements: stringArray(body.unlockedAchievements, 'unlockedAchievements'),
		topDecileStreak: counter(body.topDecileStreak, 'topDecileStreak', 0),
		lastTopDecileDay: optionalString(body.lastTopDecileDay, 'lastTopDecileDay'),
		sharpestEyeBestTier: optionalString(body.sharpestEyeBestTier, 'sharpestEyeBestTier'),
		earnedMenagerie: isNullish(body.earnedMenagerie)
			? undefined
			: stringArray(body.earnedMenagerie, 'earnedMenagerie'),
		handleLastChangeMs: optionalEpochMs(body.handleLastChangeMs, 'handleLastChangeMs'),
		// Shaped by the read schema before it is stored, so SQL that reads a
		// preference leaf only ever meets the types that schema guarantees.
		preferences: sanitizePreferences({
			preferences: body.preferences,
			visibility: visibility as ProfileVisibility
		})
	};
};

const NICKNAME_REFUSAL_MESSAGES: Record<Exclude<NicknameRefusal, 'taken'>, string> = {
	required: 'Nickname is required.',
	too_short: `The handle must be at least ${MIN_HANDLE_LENGTH} characters.`,
	too_long: `The handle must be at most ${MAX_HANDLE_LENGTH} characters.`,
	invalid: 'The handle can hold lowercase letters and numbers only.',
	reserved: 'That handle is reserved.'
};

/**
 * Handle + handle-cooldown write guard, run against the CURRENT stored row
 * inside the upsert transaction. Resolves to the nickname the write stores
 * (the canonical one), which the upsert binds in place of the proposed text.
 *
 * 1. A write that keeps the stored handle character for character is not
 *    checked: an untouched handle outside the rule keeps saving, since every
 *    stats sync upserts the full profile. Any other handle must pass
 *    {@link checkNicknameAvailability} (the rule, the reserved keys, no
 *    lookalike of another account's handle), after the write takes the lock
 *    on its key so a concurrent writer of the same key waits for this one.
 * 2. Handle-change cooldown, compared on the handle key: tidying one's own
 *    handle to the rule (`José` to `jose`, `a.b` to `ab`) keeps the key, so it
 *    is no change. On a change, reject while the stored stamp is inside the
 *    window, otherwise require the proposed stamp to be ~now; with no change
 *    the stamp must not move.
 */
const assertValidNickname = async ({
	userId,
	proposed,
	current,
	nowMs,
	q
}: {
	userId: string;
	proposed: ProfileInput;
	current: ProfileRow | undefined;
	nowMs: number;
	q: TxQuery;
}): Promise<string> => {
	const { nickname } = proposed;

	const untouched = nonNullish(current) && nickname === current.nickname;

	if (!untouched) {
		await lockHandleKey({ key: handleUniqueKey(nickname), q });

		const result = await checkNicknameAvailability({ nickname, excludeUserId: userId, q });

		if (!result.available) {
			throw new ProfileValidationError(
				result.reason === 'taken'
					? `The nickname "${nickname}" is already taken.`
					: NICKNAME_REFUSAL_MESSAGES[result.reason]
			);
		}
	}

	const proposedLastChangeMs = proposed.handleLastChangeMs;

	// First write (account creation): not a cooldown-gated change. Only guard
	// against a forged future / stale stamp if the client set one at all.
	if (isNullish(current)) {
		if (
			nonNullish(proposedLastChangeMs) &&
			Math.abs(proposedLastChangeMs - nowMs) > HANDLE_LAST_CHANGE_TOLERANCE_MS
		) {
			throw new ProfileValidationError(
				'handleLastChangeMs must be set to the current time on a handle change.'
			);
		}

		return nickname;
	}

	const currentLastChangeMs = nonNullish(current.handle_last_change_ms)
		? Number(current.handle_last_change_ms)
		: undefined;

	const settingNewHandle = handleUniqueKey(nickname) !== handleUniqueKey(current.nickname ?? '');

	if (!settingNewHandle) {
		// Same handle key: the cooldown stamp is immutable. Treat absent on
		// both sides as equal.
		if ((proposedLastChangeMs ?? null) !== (currentLastChangeMs ?? null)) {
			throw new ProfileValidationError(
				'handleLastChangeMs cannot change unless the handle changes.'
			);
		}

		return nickname;
	}

	// Handle changed: enforce the cooldown against the STORED timestamp.
	const daysLeft = handleCooldownDaysLeft({ lastChangeMs: currentLastChangeMs, nowMs });

	if (daysLeft > 0) {
		throw new ProfileValidationError(
			`The handle was changed recently: it can be changed again in ${daysLeft} day(s).`
		);
	}

	// Allowed change: the proposed doc must stamp the change time to ~now, so
	// the client cannot dodge the next window by under-reporting the change.
	if (
		isNullish(proposedLastChangeMs) ||
		Math.abs(proposedLastChangeMs - nowMs) > HANDLE_LAST_CHANGE_TOLERANCE_MS
	) {
		throw new ProfileValidationError(
			'handleLastChangeMs must be set to the current time on a handle change.'
		);
	}

	return nickname;
};

/**
 * Full-doc upsert of the caller's own profile, guarded by the nickname
 * invariants. Runs in one transaction with the stored row locked,
 * so concurrent writes serialize and the guards always compare against the
 * latest committed state; the unique nickname index remains the last-resort
 * backstop for a race on the same fold.
 */
export const upsertMyProfile = async ({
	userId,
	body
}: {
	userId: string;
	body: Record<string, unknown>;
}): Promise<OwnProfile> => {
	const proposed = parseProfileInput(body);
	const nowMs = Date.now();

	const stored = await tx(async (q) => {
		await q(`select 1 from profiles where user_id = $1 for update`, [userId]);

		const current = await getProfileRow({ userId, q });

		const nickname = await assertValidNickname({ userId, proposed, current, nowMs, q });

		try {
			await q(
				`insert into profiles (
				   user_id, nickname, nickname_key, handle_key, avatar, avatar_parts, email, visibility,
				   daily_streak, longest_streak, points, level, archetype, interests, last_active_day,
				   unlocked_achievements, top_decile_streak, last_top_decile_day, sharpest_eye_best_tier,
				   earned_menagerie, handle_last_change_ms, preferences, updated_at
				 ) values (
				   $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18,
				   $19, $20, $21, $22, now()
				 )
				 on conflict (user_id) do update set
				   nickname = excluded.nickname,
				   nickname_key = excluded.nickname_key,
				   handle_key = excluded.handle_key,
				   avatar = excluded.avatar,
				   avatar_parts = excluded.avatar_parts,
				   email = excluded.email,
				   visibility = excluded.visibility,
				   daily_streak = excluded.daily_streak,
				   longest_streak = excluded.longest_streak,
				   points = excluded.points,
				   level = excluded.level,
				   archetype = excluded.archetype,
				   interests = excluded.interests,
				   last_active_day = excluded.last_active_day,
				   unlocked_achievements = excluded.unlocked_achievements,
				   top_decile_streak = excluded.top_decile_streak,
				   last_top_decile_day = excluded.last_top_decile_day,
				   sharpest_eye_best_tier = excluded.sharpest_eye_best_tier,
				   earned_menagerie = excluded.earned_menagerie,
				   handle_last_change_ms = excluded.handle_last_change_ms,
				   preferences = excluded.preferences,
				   updated_at = now()`,
				[
					userId,
					nickname,
					nicknameUniqueKey(nickname),
					handleUniqueKey(nickname),
					proposed.avatar,
					proposed.avatarParts,
					proposed.email,
					proposed.visibility,
					proposed.dailyStreak,
					proposed.longestStreak,
					proposed.points,
					proposed.level,
					proposed.archetype,
					JSON.stringify(proposed.interests),
					proposed.lastActiveDay ?? null,
					JSON.stringify(proposed.unlockedAchievements),
					proposed.topDecileStreak,
					proposed.lastTopDecileDay ?? null,
					proposed.sharpestEyeBestTier ?? null,
					nonNullish(proposed.earnedMenagerie) ? JSON.stringify(proposed.earnedMenagerie) : null,
					proposed.handleLastChangeMs ?? null,
					JSON.stringify(proposed.preferences)
				]
			);
		} catch (err) {
			// The unique nickname index is the backstop for two concurrent
			// first-claims of the same fold; surface it as the same typed error
			// the pre-check produces.
			if (isUniqueViolation(err)) {
				throw new ProfileValidationError(`The nickname "${nickname}" is already taken.`);
			}

			throw err;
		}

		const row = await getProfileRow({ userId, q });

		if (isNullish(row)) {
			throw new Error('profile upsert returned no row');
		}

		return row;
	});

	return await withSettledFigures(shapeOwnProfile(stored));
};
