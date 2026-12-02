import type { MacroId } from '#lib/constants/market-taxonomy.constants.ts';

/**
 * "Create a market", the sheet the + in the Markets search opens. A preview:
 * the friends are the landing's sample friends, the duplicate check matches
 * words, and Continue ends at the claim. Nothing is sent. Real creation
 * (proposals, backers, review, then `add_series`; circles as a group with a
 * restricted series) is a later task.
 */

/** A public market opens once this many people back it (the visitor counts as the first). */
export const LANDING_CREATE_BACKERS_NEEDED = 5;

/** Continue wakes up once the question, without its @handles, is this long. */
export const LANDING_CREATE_READY_CHARS = 8;

/** The question, tidied, must be at least this long to go through. */
export const LANDING_CREATE_MIN_QUESTION_CHARS = 12;

export const LANDING_CREATE_MAX_QUESTION_CHARS = 120;
export const LANDING_CREATE_MAX_SOURCE_CHARS = 100;
export const LANDING_CREATE_MIN_SOURCE_CHARS = 3;

/** A similar open market is offered when it shares this share of the question's words. */
export const LANDING_CREATE_SIMILAR_SHARE = 0.6;

/** The last day the calendar offers (YYYY-MM-DD). */
export const LANDING_CREATE_LAST_DAY = '2027-12-31';

/** Default closing dates: a circle prediction in a week (a month when the question names a year), a public one in three months. */
export const LANDING_CREATE_CIRCLE_DEFAULT_DAYS = 7;
export const LANDING_CREATE_CIRCLE_YEAR_DAYS = 30;
export const LANDING_CREATE_PUBLIC_DEFAULT_DAYS = 91;

/** Words that say nothing about the topic: the duplicate check skips them. */
export const LANDING_CREATE_STOP_WORDS: ReadonlySet<string> = new Set(
	'will the a an of in on to be is it by for and or what who when are do does did this that before above below at its get go than from with into as has have can could would should there any next new'.split(
		' '
	)
);

/**
 * Words that suggest a category. A topic nobody recognises leaves the
 * category (and its source) for the visitor to pick.
 */
export const LANDING_CREATE_CATEGORY_WORDS: Readonly<Record<MacroId, readonly string[]>> = {
	politics: 'election president government vote law minister parliament senate'.split(' '),
	world: 'war treaty ceasefire summit country border'.split(' '),
	economics:
		'price prices rate rates inflation gold stock stocks fed bank economy dollar euro'.split(' '),
	crypto: 'bitcoin crypto ethereum btc eth token'.split(' '),
	tech: 'apple iphone ai launch google tesla chip robot'.split(' '),
	culture:
		'movie film album tour song show series oscar box office eurovision singer snow weather'.split(
			' '
		),
	sport:
		'football soccer match league cup win wins champion goal team player tennis race olympics final'.split(
			' '
		),
	gaming: 'game games gta console playstation xbox nintendo esports'.split(' '),
	art: 'auction painting museum artist exhibition banksy gallery'.split(' ')
};
