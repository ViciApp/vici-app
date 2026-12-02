import { describe, expect, test } from 'bun:test';
import {
	ACCOUNT_RECOVERY_WINDOW_MS,
	EXIT_SIGNAL_NOTE_MAX_LENGTH,
	EXIT_SIGNAL_REASONS
} from '../../src/account/lifecycle';
import {
	REFERRAL_CODE_ALPHABET,
	REFERRAL_CODE_LENGTH,
	REFERRAL_CODE_REGEX,
	REFERRAL_EXISTING_USER_REASON,
	REFERRAL_SIGNUP_WINDOW_MS
} from '../../src/account/referrals';
import { VICI_ORACLE_V1 } from '../../src/admin/engine-sync';
import { OTP_REQUEST_TURNSTILE_ACTION } from '../../src/auth/otp';
import { VICI_ENGINE_ID } from '../../src/engine/registry';
import {
	BATTLE_AMOUNT_MAX,
	BATTLE_AMOUNT_MIN,
	BATTLE_RESPOND_BY_MS,
	BATTLE_TRASH_TALK_MAX_LENGTH
} from '../../src/leagues/battles';
import { LEAGUE_IMAGE_JPEG_QUALITY, LEAGUE_IMAGE_SIZE_PX } from '../../src/leagues/images';
import {
	LEAGUE_ACCENT_COLORS,
	LEAGUE_DESCRIPTION_MAX_LENGTH,
	LEAGUE_EMBLEMS,
	LEAGUE_INVITE_CODE_ALPHABET,
	LEAGUE_INVITE_CODE_LENGTH,
	LEAGUE_INVITE_CODE_REGEX,
	LEAGUE_LEGACY_INVITE_CODE_LENGTH,
	LEAGUE_NAME_MAX_LENGTH,
	LEAGUE_NAME_MIN_LENGTH
} from '../../src/leagues/leagues';
import { DAY_IN_MS, HOUR_IN_MS, MINUTE_IN_MS, MONTH_ANCHOR_RE } from '../../src/lib/time';
import { MAX_BULK_SERIES_IDS } from '../../src/markets/translations';
import { DAILY_HARD_CAP } from '../../src/profiles/flow';
import {
	HANDLE_COOLDOWN_DAYS,
	HANDLE_LETTER_FOLDS,
	HANDLE_PATTERN,
	handleUniqueKey,
	MAX_HANDLE_LENGTH,
	MAX_NICKNAME_LENGTH,
	MIN_HANDLE_LENGTH,
	MIN_NICKNAME_LENGTH,
	NICKNAME_CHECK_TURNSTILE_ACTION,
	NICKNAME_PATTERN,
	NICKNAME_REFUSALS,
	RESERVED_HANDLE_KEYS
} from '../../src/profiles/nickname';
import {
	COMEBACK_COLD_STREAK_LOSSES,
	DERIVED_PROFILE_FIELDS,
	MAGPIE_MIN_CATEGORY_ACCURACY,
	MAGPIE_MIN_CATEGORY_CALLS,
	USER_STATS_RECENT_LIMIT
} from '../../src/profiles/settled-stats';
import { MONTHLY_MIN_CALLS } from '../../src/profiles/stats';
import {
	SCHOOL_CODE_MAX_ATTEMPTS,
	SCHOOL_CODE_TTL_MS,
	SCHOOL_VERIFIED_PUBLIC_THRESHOLD,
	SCHOOL_VERIFY_DAILY_CAP
} from '../../src/school/verification';
import {
	CHALLENGE_ID_ALPHABET,
	CHALLENGE_ID_LENGTH,
	CHALLENGE_ID_REGEX
} from '../../src/social/challenges';
import { FRIEND_REQUEST_REJECTED_COOLDOWN_MS } from '../../src/social/relations';
import { RESOLVED_RESULTS_RETENTION_MS } from '../../src/social/resolved-results';
import {
	TOURNAMENT_BRACKET_SIZE,
	TOURNAMENT_MIN_CALLS_PER_MATCH,
	TOURNAMENT_ROUND_DURATION_MS,
	TOURNAMENT_ROUNDS
} from '../../src/tournaments/tournaments';
import {
	WAITLIST_RESERVE_TURNSTILE_ACTION,
	WAITLIST_SOURCES
} from '../../src/waitlist/reservations';
import { MIN_CALLS_FOR_RANK } from '../../src/worlds/affiliation-stats';
import { AFFILIATION_LOCK_MS } from '../../src/worlds/affiliations';
import {
	extractBlock,
	extractDecimalConst,
	extractIntConst,
	extractProductConst,
	extractRegexLiteral,
	extractRegExpConstructor,
	extractStringConst,
	extractUnionLiterals,
	importRepoModule,
	quotedStrings,
	readRepoSource
} from '../helpers/repo-source';

// The validation bounds, windows and wire strings the API enforces on the
// same documents and calls the app validates. Most app modules here
// value-import the app's time units or SDK helpers, so their figures are read
// from the source text; durations resolve the app's unit names through the
// backend's own units. tournament.ts imports nothing the backend CI lacks,
// so it is loaded as-is.

const units = { MINUTE_IN_MS, HOUR_IN_MS, DAY_IN_MS };

const appSource = {
	app: readRepoSource('src/lib/constants/app.constants.ts'),
	affiliation: readRepoSource('src/lib/types/affiliation.ts'),
	affiliationStats: readRepoSource('src/lib/types/affiliation-stats.ts'),
	battle: readRepoSource('src/lib/types/battle.ts'),
	challenge: readRepoSource('src/lib/constants/challenge.constants.ts'),
	exitSignal: readRepoSource('src/lib/types/exit-signal.ts'),
	flowRewards: readRepoSource('src/lib/constants/flow-rewards.constants.ts'),
	icdc: readRepoSource('src/lib/constants/icdc.constants.ts'),
	league: readRepoSource('src/lib/types/league.ts'),
	marketTranslations: readRepoSource('src/lib/stores/market-translations.store.ts'),
	menagerie: readRepoSource('src/lib/constants/menagerie.constants.ts'),
	monthAnchor: readRepoSource('src/lib/utils/month-anchor.utils.ts'),
	monthlyStats: readRepoSource('src/lib/types/user-monthly-stats.ts'),
	profile: readRepoSource('src/lib/constants/profile.constants.ts'),
	handleUtils: readRepoSource('src/lib/utils/handle.utils.ts'),
	referral: readRepoSource('src/lib/constants/referral.constants.ts'),
	relation: readRepoSource('src/lib/constants/relation.constants.ts'),
	school: readRepoSource('src/lib/types/school.ts'),
	schoolPicker: readRepoSource('src/lib/constants/school-picker.constants.ts'),
	turnstile: readRepoSource('src/lib/constants/turnstile.constants.ts'),
	userStats: readRepoSource('src/lib/types/user-stats.ts')
};

/** Compares each backend value with the app figure read by `read`, naming the
 * constant so a failure says which pair drifted. */
const expectPairs = ({
	pairs,
	read
}: {
	pairs: Record<string, number>;
	read: (constName: string) => number;
}): void => {
	for (const [constName, value] of Object.entries(pairs)) {
		expect({ constName, value }).toEqual({ constName, value: read(constName) });
	}
};

describe('shared drift: account lifecycle', () => {
	test('recovery window, exit-signal reasons and note cap', () => {
		expect(ACCOUNT_RECOVERY_WINDOW_MS).toBe(
			extractProductConst({
				source: appSource.app,
				constName: 'ACCOUNT_RECOVERY_WINDOW_MS',
				units
			})
		);

		const reasons: string[] = [...EXIT_SIGNAL_REASONS];

		expect(reasons).toEqual(
			quotedStrings(
				extractBlock({ source: appSource.exitSignal, marker: 'export const EXIT_SIGNAL_REASONS' })
			)
		);
		expect(EXIT_SIGNAL_NOTE_MAX_LENGTH).toBe(
			extractIntConst({ source: appSource.exitSignal, constName: 'EXIT_SIGNAL_NOTE_MAX_LENGTH' })
		);
	});
});

describe('shared drift: auth', () => {
	test('the Turnstile action of the email sign-in code request', () => {
		expect(OTP_REQUEST_TURNSTILE_ACTION).toBe(
			extractStringConst({
				source: appSource.turnstile,
				constName: 'TURNSTILE_ACTION_EMAIL_CODE'
			})
		);
	});
});

describe('shared drift: waitlist', () => {
	test('the Turnstile action of the waitlist reservation', () => {
		expect(WAITLIST_RESERVE_TURNSTILE_ACTION).toBe(
			extractStringConst({
				source: appSource.turnstile,
				constName: 'TURNSTILE_ACTION_WAITLIST_RESERVE'
			})
		);
	});

	test('the entry points, in the app and in the migration check', async () => {
		const app = await importRepoModule<{ WAITLIST_SOURCES: readonly string[] }>(
			'src/lib/constants/waitlist.constants.ts'
		);
		const migration = readRepoSource('backend/src/db/migrations/0033_waitlist_link_source.sql');
		const check =
			/waitlist_reservations_source_check\s+check \(source in \(([^)]*)\)\)/.exec(migration)?.[1] ??
			'';

		const sources: string[] = [...WAITLIST_SOURCES];

		expect(sources).toEqual([...app.WAITLIST_SOURCES]);
		expect(quotedStrings(check)).toEqual(sources);
	});
});

describe('shared drift: profiles', () => {
	test('nickname bounds, handle cooldown and points ceiling', () => {
		expectPairs({
			pairs: { MIN_NICKNAME_LENGTH, MAX_NICKNAME_LENGTH, HANDLE_COOLDOWN_DAYS },
			read: (constName) => extractIntConst({ source: appSource.profile, constName })
		});
	});

	test('nickname charset matches the app pattern', () => {
		// The app builds the pattern behind a try/catch fallback for engines
		// without property escapes; the first constructor is the real one.
		const app = extractRegExpConstructor({
			source: appSource.profile,
			marker: 'const buildNicknamePattern'
		});

		expect({ source: NICKNAME_PATTERN.source, flags: NICKNAME_PATTERN.flags }).toEqual({
			source: app.source,
			flags: app.flags
		});
	});

	test('the handle rule, its letter table and the reserved keys', async () => {
		const app = await importRepoModule<{
			MIN_HANDLE_LENGTH: number;
			MAX_HANDLE_LENGTH: number;
			HANDLE_PATTERN: RegExp;
			HANDLE_LETTER_FOLDS: ReadonlyArray<readonly [string, string]>;
			RESERVED_HANDLES: ReadonlySet<string>;
			handleUniqueKey: (raw: string) => string;
		}>('src/lib/constants/handle.constants.ts');

		expect({ MIN_HANDLE_LENGTH, MAX_HANDLE_LENGTH }).toEqual({
			MIN_HANDLE_LENGTH: app.MIN_HANDLE_LENGTH,
			MAX_HANDLE_LENGTH: app.MAX_HANDLE_LENGTH
		});
		expect({ source: HANDLE_PATTERN.source, flags: HANDLE_PATTERN.flags }).toEqual({
			source: app.HANDLE_PATTERN.source,
			flags: app.HANDLE_PATTERN.flags
		});
		expect(HANDLE_LETTER_FOLDS).toEqual(app.HANDLE_LETTER_FOLDS);
		expect([...RESERVED_HANDLE_KEYS].sort()).toEqual([...app.RESERVED_HANDLES].sort());

		for (const raw of [
			'Antonio.Ventilii',
			'José_María-99',
			'STRAẞE',
			'Strøm',
			'Þór',
			'İstanbul',
			'東京tokyo',
			'Ｆｕｌｌ'
		]) {
			expect(handleUniqueKey(raw)).toBe(app.handleUniqueKey(raw));
		}
	});

	test('the refusal reasons of a handle', () => {
		const formatIssues = extractUnionLiterals({
			source: appSource.handleUtils,
			typeName: 'HandleFormatIssue'
		});

		const refusals: string[] = [...NICKNAME_REFUSALS];

		expect(refusals.sort()).toEqual([...formatIssues, 'taken'].sort());
	});

	test('the Turnstile action of the anonymous handle probe', () => {
		expect(NICKNAME_CHECK_TURNSTILE_ACTION).toBe(
			extractStringConst({
				source: appSource.turnstile,
				constName: 'TURNSTILE_ACTION_HANDLE_CHECK'
			})
		);
	});

	test('Flow daily hard cap', () => {
		expect(DAILY_HARD_CAP).toBe(
			extractIntConst({ source: appSource.flowRewards, constName: 'DAILY_HARD_CAP' })
		);
	});

	test('user stats and monthly award gates', () => {
		expect(USER_STATS_RECENT_LIMIT).toBe(
			extractIntConst({ source: appSource.userStats, constName: 'USER_STATS_RECENT_LIMIT' })
		);

		expectPairs({
			pairs: { MONTHLY_MIN_CALLS },
			read: (constName) => extractDecimalConst({ source: appSource.monthlyStats, constName })
		});
	});

	test('the profile fields the server derives', () => {
		const fields: string[] = [...DERIVED_PROFILE_FIELDS];

		expect(fields).toEqual(
			quotedStrings(
				extractBlock({ source: appSource.profile, marker: 'export const DERIVED_PROFILE_FIELDS' })
			)
		);
	});

	test('trophy thresholds the settled figures are counted against', () => {
		expectPairs({
			pairs: {
				COMEBACK_COLD_STREAK_LOSSES,
				MAGPIE_MIN_CATEGORY_CALLS,
				MAGPIE_MIN_CATEGORY_ACCURACY
			},
			read: (constName) => extractDecimalConst({ source: appSource.menagerie, constName })
		});
	});
});

describe('shared drift: leagues and battles', () => {
	test('league name and description bounds, invite code and emblems', () => {
		expectPairs({
			pairs: { LEAGUE_NAME_MIN_LENGTH, LEAGUE_NAME_MAX_LENGTH, LEAGUE_DESCRIPTION_MAX_LENGTH },
			read: (constName) => extractIntConst({ source: appSource.league, constName })
		});

		const inviteCode = extractRegexLiteral({
			source: appSource.league,
			constName: 'LEAGUE_INVITE_CODE_REGEX'
		});

		expect(LEAGUE_INVITE_CODE_REGEX.source).toBe(inviteCode.source);
		expect(LEAGUE_INVITE_CODE_REGEX.flags).toBe(inviteCode.flags);

		expectPairs({
			pairs: { LEAGUE_INVITE_CODE_LENGTH, LEAGUE_LEGACY_INVITE_CODE_LENGTH },
			read: (constName) => extractIntConst({ source: appSource.league, constName })
		});

		expect(LEAGUE_INVITE_CODE_ALPHABET).toBe(
			extractStringConst({ source: appSource.league, constName: 'LEAGUE_INVITE_CODE_ALPHABET' })
		);

		const emblems: string[] = [...LEAGUE_EMBLEMS];

		expect(emblems).toEqual(
			quotedStrings(
				extractBlock({ source: appSource.league, marker: 'export const LEAGUE_EMBLEMS' })
			)
		);
	});

	test('league accent palette', () => {
		const palette = extractBlock({
			source: appSource.league,
			marker: 'export const LEAGUE_ACCENT_COLORS'
		});
		const appColors = [...palette.matchAll(/value:\s*'([^']*)'/g)].map(([, value]) => value ?? '');
		const colors: string[] = [...LEAGUE_ACCENT_COLORS];

		expect(colors).toEqual(appColors);
	});

	test('league cover size and JPEG quality', () => {
		expect(LEAGUE_IMAGE_SIZE_PX).toBe(
			extractIntConst({ source: appSource.league, constName: 'LEAGUE_IMAGE_SIZE_PX' })
		);
		// The browser encoder takes quality as 0..1, the server encoder as
		// 1..100: the same setting on two scales.
		expect(LEAGUE_IMAGE_JPEG_QUALITY).toBe(
			Math.round(
				extractDecimalConst({ source: appSource.league, constName: 'LEAGUE_IMAGE_JPEG_QUALITY' }) *
					100
			)
		);
	});

	test('battle amount range, trash-talk cap and respond-by window', () => {
		expectPairs({
			pairs: { BATTLE_AMOUNT_MIN, BATTLE_AMOUNT_MAX, BATTLE_TRASH_TALK_MAX_LENGTH },
			read: (constName) => extractIntConst({ source: appSource.battle, constName })
		});

		expect(BATTLE_RESPOND_BY_MS).toBe(
			extractProductConst({ source: appSource.battle, constName: 'BATTLE_RESPOND_BY_MS', units })
		);
	});

	test('tournament bracket, rounds, round window and qualification bar', async () => {
		const app = await importRepoModule<{
			TOURNAMENT_BRACKET_SIZE: number;
			TOURNAMENT_MIN_CALLS_PER_MATCH: number;
			TOURNAMENT_ROUND_DURATION_MS: number;
			TOURNAMENT_ROUNDS: readonly string[];
		}>('src/lib/types/tournament.ts');

		expect(TOURNAMENT_BRACKET_SIZE).toBe(app.TOURNAMENT_BRACKET_SIZE);
		expect(TOURNAMENT_MIN_CALLS_PER_MATCH).toBe(app.TOURNAMENT_MIN_CALLS_PER_MATCH);
		expect(TOURNAMENT_ROUND_DURATION_MS).toBe(app.TOURNAMENT_ROUND_DURATION_MS);

		const rounds: string[] = [...TOURNAMENT_ROUNDS];

		expect(rounds).toEqual([...app.TOURNAMENT_ROUNDS]);
	});
});

describe('shared drift: worlds', () => {
	test('affiliation switch lock and ranked-leaderboard bar', () => {
		expect(AFFILIATION_LOCK_MS).toBe(
			extractProductConst({
				source: appSource.affiliation,
				constName: 'AFFILIATION_LOCK_MS',
				units
			})
		);
		expect(MIN_CALLS_FOR_RANK).toBe(
			extractIntConst({ source: appSource.affiliationStats, constName: 'MIN_CALLS_FOR_RANK' })
		);
	});

	test('month anchor format', () => {
		const app = extractRegexLiteral({
			source: appSource.monthAnchor,
			constName: 'MONTH_ANCHOR_RE'
		});

		expect(MONTH_ANCHOR_RE.source).toBe(app.source);
		expect(MONTH_ANCHOR_RE.flags).toBe(app.flags);
	});

	test('school verification code, caps and public threshold', () => {
		expect(SCHOOL_CODE_TTL_MS).toBe(
			extractProductConst({
				source: appSource.schoolPicker,
				constName: 'SCHOOL_CODE_TTL_MS',
				units
			})
		);

		expectPairs({
			pairs: { SCHOOL_CODE_MAX_ATTEMPTS, SCHOOL_VERIFY_DAILY_CAP },
			read: (constName) => extractIntConst({ source: appSource.schoolPicker, constName })
		});

		expect(SCHOOL_VERIFIED_PUBLIC_THRESHOLD).toBe(
			extractIntConst({ source: appSource.school, constName: 'SCHOOL_VERIFIED_PUBLIC_THRESHOLD' })
		);
	});
});

describe('shared drift: social', () => {
	test('rejected friend-request cooldown and resolved-results retention', () => {
		expect(FRIEND_REQUEST_REJECTED_COOLDOWN_MS).toBe(
			extractProductConst({
				source: appSource.relation,
				constName: 'FRIEND_REQUEST_REJECTED_COOLDOWN_MS',
				units
			})
		);
		expect(RESOLVED_RESULTS_RETENTION_MS).toBe(
			extractProductConst({
				source: appSource.app,
				constName: 'RESOLVED_RESULTS_RETENTION_MS',
				units
			})
		);
	});
});

describe('shared drift: referral codes', () => {
	test('code length, alphabet, format and signup window', () => {
		const length = extractIntConst({
			source: appSource.referral,
			constName: 'REFERRAL_CODE_LENGTH'
		});
		const alphabet = extractStringConst({
			source: appSource.referral,
			constName: 'REFERRAL_CODE_ALPHABET'
		});

		expect(REFERRAL_CODE_LENGTH).toBe(length);
		expect(REFERRAL_CODE_ALPHABET).toBe(alphabet);

		// The app derives the format from the alphabet and length; evaluate its
		// template with the app's own values, and read its flags too, since a
		// flag such as `i` changes what the format accepts.
		const args = extractBlock({
			source: appSource.referral,
			marker: 'export const REFERRAL_CODE_REGEX = new RegExp',
			open: '(',
			close: ')'
		})
			.trim()
			.match(/^`([^`]*)`\s*(?:,\s*'([a-z]*)')?\s*,?$/);

		expect(args).not.toBeNull();

		const [, rawTemplate = '', flags = ''] = args ?? [];
		const template = rawTemplate
			.replace('${REFERRAL_CODE_ALPHABET}', alphabet)
			.replace('${REFERRAL_CODE_LENGTH}', String(length));
		const appRegex = new RegExp(template, flags);

		expect(REFERRAL_CODE_REGEX.source).toBe(appRegex.source);
		expect(REFERRAL_CODE_REGEX.flags).toBe(appRegex.flags);

		expect(REFERRAL_SIGNUP_WINDOW_MS).toBe(
			extractProductConst({
				source: appSource.referral,
				constName: 'REFERRAL_SIGNUP_WINDOW_MS',
				units
			})
		);
	});

	test('the existing-user refusal reason the client matches on', () => {
		expect(REFERRAL_EXISTING_USER_REASON).toBe(
			extractStringConst({ source: appSource.referral, constName: 'REFERRAL_EXISTING_USER_REASON' })
		);
	});
});

describe('shared drift: challenge links', () => {
	test('id length, alphabet and format', () => {
		const length = extractIntConst({
			source: appSource.challenge,
			constName: 'CHALLENGE_ID_LENGTH'
		});
		const alphabet = extractStringConst({
			source: appSource.challenge,
			constName: 'CHALLENGE_ID_ALPHABET'
		});

		expect(CHALLENGE_ID_LENGTH).toBe(length);
		expect(CHALLENGE_ID_ALPHABET).toBe(alphabet);

		// Same evaluation as the referral code format: the app derives the
		// pattern from its alphabet and length.
		const args = extractBlock({
			source: appSource.challenge,
			marker: 'export const CHALLENGE_ID_REGEX = new RegExp',
			open: '(',
			close: ')'
		})
			.trim()
			.match(/^`([^`]*)`\s*(?:,\s*'([a-z]*)')?\s*,?$/);

		expect(args).not.toBeNull();

		const [, rawTemplate = '', flags = ''] = args ?? [];
		const appRegex = new RegExp(
			rawTemplate
				.replace('${CHALLENGE_ID_ALPHABET}', alphabet)
				.replace('${CHALLENGE_ID_LENGTH}', String(length)),
			flags
		);

		expect(CHALLENGE_ID_REGEX.source).toBe(appRegex.source);
		expect(CHALLENGE_ID_REGEX.flags).toBe(appRegex.flags);
	});
});

describe('shared drift: markets', () => {
	test('the bulk translation read takes the chunk the app sends', () => {
		expect(MAX_BULK_SERIES_IDS).toBe(
			extractIntConst({ source: appSource.marketTranslations, constName: 'BULK_SERIES_ID_LIMIT' })
		);
	});
});

describe('shared drift: engine identifiers', () => {
	test('Vici engine id and oracle name', () => {
		expect(VICI_ENGINE_ID).toBe(
			extractStringConst({ source: appSource.icdc, constName: 'VICI_ENGINE_ID' })
		);
		expect(VICI_ORACLE_V1).toBe(
			extractStringConst({ source: appSource.app, constName: 'VICI_ORACLE_V1' })
		);
	});
});
