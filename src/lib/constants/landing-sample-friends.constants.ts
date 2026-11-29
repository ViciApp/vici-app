/**
 * The landing's sample friends: public handles shown as people who called a
 * market, on the deck cards, the Markets rows, the lead and the detail. They
 * are sample data (the footer says so), each with a generated portrait
 * served from `static/landing/friends/<handle>.jpg` (192px). The order is the
 * order of their ring tokens, `--friend-ring-1` to `--friend-ring-7`.
 *
 * Provenance: the portraits are AI-generated, supplied by the product owner
 * on 2026-11-28 and made to a brief of adults only, nobody resembling a
 * public figure, no text or logos; no real person's photo is used. The
 * generator and its licence terms are not recorded yet and must be
 * confirmed by the owner before the landing shows them publicly. To
 * replace them, swap the seven files: the handles and rings stay.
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

export type LandingAvatarTone = 'violet' | 'blue' | 'pink' | 'sand' | 'stone';

/**
 * The letter disc's tone for a handle without a portrait, by its first
 * letter, so the same name looks the same everywhere. Any other letter is
 * `stone`.
 */
export const LANDING_AVATAR_LETTER_TONES: Readonly<Record<string, LandingAvatarTone>> = {
	m: 'violet',
	n: 'violet',
	j: 'blue',
	s: 'blue',
	a: 'pink',
	p: 'pink',
	l: 'sand',
	t: 'sand'
};
