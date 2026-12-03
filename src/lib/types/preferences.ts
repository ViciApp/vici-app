import type { CallSide } from '#lib/types/market.ts';
type FlowSessionLength = 5 | 10 | 20;

export type SettingsVisibility = 'public' | 'friends' | 'private';

interface NotificationPrefs {
	streakReminder: boolean;
	marketAlerts: boolean;
	friendActivity: boolean;
	weeklyDigest: boolean;
}

/**
 * Wallet-side default call amounts, per surface. Stored as decimal
 * strings so we can carry exact tokens without floating-point drift.
 */
interface DefaultAmountPrefs {
	flow: string;
	manual: string;
}

/**
 * Privacy / sharing preference group. The user-facing controls in the
 * Settings privacy sections round-trip through here so they sync across
 * devices.
 *
 * `profileVisibility` is the settings-grouped source for who can see the
 * profile; it is mirrored to the top-level `profile.visibility` enum on
 * every write because that is the field the API stores in its checked
 * `visibility` column (and derives `profileVisibility` from when a row has
 * no sharing slice).
 *
 * `leaderboardOptIn` and `worldsOptIn` are opt-out flags (default `true`,
 * matching the always-shown behaviour). `leaderboardOptIn` is enforced by
 * the API's leaderboard and rank reads and, client-side, by
 * `isShownOnGlobalLeaderboard` on every ranked list other people see; it is
 * the only preference a public profile read carries. `worldsOptIn` is
 * enforced at read time by the API's Worlds standings.
 * See `docs/ai/PRODUCT.md` (Privacy: leaderboard & Worlds
 * sharing opt-outs).
 */
export interface SharingPrefs {
	profileVisibility: SettingsVisibility;
	/**
	 * Kept so stored profiles keep decoding (the profile schema is
	 * strict). The schema defaults, the API's `sanitizePreferences` and
	 * `hydrateSharing` still read and carry it so legacy rows round-trip,
	 * but no control sets it and no surface is gated on it, since there
	 * is no public call-history surface.
	 */
	callsPublic: boolean;
	/** Surface the user's rank on the global leaderboard. */
	leaderboardOptIn: boolean;
	/** Surface the user's contribution in Worlds Universities. */
	worldsOptIn: boolean;
}

/**
 * Cross-device user preferences. Lives on the profile doc
 * (`profile.preferences`); every leaf has a server-side default so
 * legacy profile rows decode cleanly. The store layer hydrates from
 * the profile on auth and writes through `upsertProfile` on every
 * change so settings sync across devices.
 */
export interface UserPreferences {
	defaultAmount: DefaultAmountPrefs;
	notify: NotificationPrefs;
	flowSessionLength: FlowSessionLength;
	hapticsEnabled: boolean;
	/**
	 * When `true`, Flow plays its Web Audio feedback cues (per-swipe
	 * tick, milestone beat, wildcard treat, session summary). Sound is
	 * the primary feedback channel on iOS Safari, which has no Vibration
	 * API, so it defaults on and is honored independently of haptics.
	 */
	soundEnabled: boolean;
	/**
	 * Privacy / sharing preference group. See {@link SharingPrefs}.
	 */
	sharing: SharingPrefs;
	flowTags: string[];
	/**
	 * When `true`, Flow deck is filtered to World Cup markets only; the
	 * category-pill grid is hidden and the deck surfaces just the
	 * featured-event markets. Matches the SetSegmented control on
	 * SettingsScreen.
	 */
	worldCupMode: boolean;
	/**
	 * Market ids the user has hearted to revisit later. Round-trips
	 * through the profile so the list survives device swaps.
	 */
	savedMarketIds: string[];
	/**
	 * Featured-event participant id picked during Beat 1.a of onboarding.
	 * Empty string means the user skipped the team pick.
	 */
	favoriteParticipantId: string;
	/**
	 * YES/NO commitment locked in during Beat 1.b of onboarding. Empty
	 * string means no commitment was made (skip path).
	 */
	favoriteSide: '' | CallSide;
	/**
	 * Flips to `true` once the 3-beat onboarding flow finishes,
	 * regardless of which picks were ultimately persisted. Source of
	 * truth for whether to re-prompt a signed-in user on next visit.
	 */
	onboardingCompleted: boolean;
}
