/**
 * The landing's sample friends: public handles shown as people who called a
 * market, on the deck cards, the Markets rows, the lead and the detail. They
 * are sample data (the footer says so), each with a generated portrait
 * served from `static/landing/friends/<handle>.jpg` (192px).
 *
 * Provenance: the portraits are AI-generated, supplied by the product owner
 * on 2026-11-28 and made to a brief of adults only, nobody resembling a
 * public figure, no text or logos; no real person's photo is used. The
 * generator and its licence terms are not recorded yet and must be
 * confirmed by the owner before the landing shows them publicly. To
 * replace them, swap the seven files: the handles stay.
 */
export const LANDING_SAMPLE_FRIENDS = [
	'gio',
	'lena',
	'tim',
	'ella',
	'grace',
	'giulia',
	'anto'
] as const;

export type LandingSampleFriend = (typeof LANDING_SAMPLE_FRIENDS)[number];

export const LANDING_SAMPLE_FRIEND_PORTRAIT_DIR = '/landing/friends';

/** How many other callers a market's friends line names: from the minimum, spread over the span. */
export const LANDING_SAMPLE_OTHERS_MIN = 57;
export const LANDING_SAMPLE_OTHERS_SPAN = 380;

/**
 * A Markets search for a handle no sample friend has reads as the closest
 * friend's once typing pauses: from `minLength` characters, within
 * `shortEdits` edits up to `shortUpTo` characters and `longEdits` beyond
 * (an edit is a letter changed, missing or extra, or two letters swapped).
 */
export const LANDING_FRIEND_GUESS = {
	minLength: 3,
	shortUpTo: 4,
	shortEdits: 1,
	longEdits: 2,
	delayMs: 300
} as const;
