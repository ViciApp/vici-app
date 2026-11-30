import { DAY_IN_MS } from '#lib/constants/time.constants.ts';
import { isNullish } from '@dfinity/utils';

/**
 * The legacy nickname rules. Every handle picked or changed follows the
 * handle rule in `#lib/constants/handle.constants.ts` instead; the API keeps
 * these (`backend/src/profiles/nickname.ts`, pinned equal by the shared-drift
 * suite) only for the profile search bound and the `nickname_key` unique
 * index, which predate the handle rule. The STORED value keeps the owner's form:
 * case and accents preserved. Allowed charset: letters (any language) +
 * digits + `. _ -`. Uniqueness is case- AND accent-insensitive: see
 * {@link nicknameUniqueKey}. 2–16 chars.
 */
export const MIN_NICKNAME_LENGTH = 2;
export const MAX_NICKNAME_LENGTH = 16;

/**
 * Validates the stored charset (letters + digits + `. _ -`). Built via
 * guarded `new RegExp` so an engine without Unicode property escapes falls
 * back to ASCII + Latin accent ranges instead of failing to parse a `\p{L}`
 * literal. The shared-drift suite compares the first constructor here with
 * the API's pattern.
 */
const buildNicknamePattern = (): RegExp => {
	try {
		return new RegExp('^[\\p{L}\\p{M}0-9._-]+$', 'u');
	} catch {
		return new RegExp('^[A-Za-z0-9._\\u00C0-\\u024F-]+$');
	}
};

export const NICKNAME_PATTERN = buildNicknamePattern();

/**
 * Case- + accent-insensitive uniqueness key: `José` / `JOSE` / `jose` →
 * `jose`. Trim, NFKD, strip combining marks (U+0300–U+036F range, engine-safe,
 * no property escape), lowercase. Separators `. _ -` are kept (`a_b` ≠ `ab`).
 * Trimming here keeps folding identical for raw and `.trim()`ed input, so
 * every caller agrees on "the same handle". The API folds with its own copy
 * (`backend/src/profiles/nickname.ts`) for the `nickname_key` index; no drift
 * test pins the pair, so change both together.
 */
export const COMBINING_DIACRITICAL_MARKS = new RegExp('[\\u0300-\\u036f]', 'g');
export const nicknameUniqueKey = (raw: string): string =>
	raw.trim().normalize('NFKD').replace(COMBINING_DIACRITICAL_MARKS, '').toLowerCase();

export const PENDING_ONBOARDING_STORAGE_KEY = 'vici:pending-onboarding';

/**
 * A handle can be changed once every {@link HANDLE_COOLDOWN_DAYS} days.
 *
 * Enforcement is server-authoritative: the profile carries a
 * `handleLastChangeMs` timestamp and the API's profile write guard rejects
 * a handle change while the stored value is inside the window (and requires
 * the stamp to move to ~now on an allowed change). The {@link HandleEditor}
 * mirrors the same rule client-side from `handleLastChangeMs` so the UI
 * disables the editor and explains the wait before a doomed write.
 *
 * The API keeps its own copy (`backend/src/profiles/nickname.ts`), pinned
 * equal by the shared-drift suite, so both sides agree on the window.
 */
export const HANDLE_COOLDOWN_DAYS = 30;

/**
 * Whole days the owner must still wait before the handle can change again,
 * given the timestamp of the last change (`handleLastChangeMs`) and a
 * reference "now" (both wall-clock ms). Returns 0 when the cooldown has
 * elapsed or no prior change is on record (`lastChangeMs` nullish), i.e.
 * the handle is changeable. The {@link HandleEditor} uses it to disable +
 * explain the wait; the API's write guard runs its own copy of the same
 * arithmetic (`backend/src/profiles/nickname.ts`) to reject a doomed write.
 */
export const handleCooldownDaysLeft = ({
	lastChangeMs,
	nowMs
}: {
	lastChangeMs: number | undefined | null;
	nowMs: number;
}): number => {
	if (isNullish(lastChangeMs) || lastChangeMs <= 0) {
		return 0;
	}

	const daysSince = Math.floor((nowMs - lastChangeMs) / DAY_IN_MS);

	if (daysSince >= HANDLE_COOLDOWN_DAYS) {
		return 0;
	}

	// Clamp to [0, HANDLE_COOLDOWN_DAYS]: a `lastChangeMs` skewed slightly into
	// the future (tolerated client clock skew) yields a negative `daysSince`,
	// which would otherwise report more than the full cooldown and over-extend
	// the lockout. The full window is the hard ceiling; never report negative.
	return Math.min(HANDLE_COOLDOWN_DAYS, HANDLE_COOLDOWN_DAYS - daysSince);
};

/**
 * Ceiling of a profile's lifetime `points` (display XP): far above any real
 * total and well inside the range where numbers stay exact. The API refuses
 * a profile write past it; its copy (`backend/src/profiles/profile-write.ts`)
 * is pinned by the shared-drift suite.
 */
export const MAX_PROFILE_POINTS = 1_000_000_000;

/**
 * The profile fields the API derives from the owner's settled history and
 * league rows on every read, never from a client write: the periodic refresh
 * (`LoaderMyStats`) copies exactly these onto the cached own profile, so a
 * save in flight is never overwritten. The API's list
 * (`SETTLED_PROFILE_FIELDS` in `backend/src/profiles/settled-stats.ts`) is
 * pinned equal by the shared-drift suite.
 */
export const SETTLED_PROFILE_FIELDS = [
	'totalTrades',
	'winRate',
	'accuracy',
	'pnl',
	'streak',
	'contrarianWins',
	'bestUpsetConsensus',
	'onFireStreak',
	'comebacks',
	'winningCategories',
	'leaguesJoined',
	'leaguesFounded',
	'boutsWon'
] as const;
