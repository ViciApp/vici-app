import {
	LANDING_CREATE_CATEGORY_WORDS,
	LANDING_CREATE_CIRCLE_DEFAULT_DAYS,
	LANDING_CREATE_CIRCLE_YEAR_DAYS,
	LANDING_CREATE_LAST_DAY,
	LANDING_CREATE_PUBLIC_DEFAULT_DAYS,
	LANDING_CREATE_READY_CHARS,
	LANDING_CREATE_SIMILAR_SHARE,
	LANDING_CREATE_STOP_WORDS
} from '#lib/constants/landing-create.constants.ts';
import type { AppLocale } from '#lib/constants/locale.constants.ts';
import { MACRO_IDS, type MacroId } from '#lib/constants/market-taxonomy.constants.ts';
import { settleDateLocale } from '#lib/utils/market-settle.utils.ts';
import { isNullish } from '@dfinity/utils';

const WORDS = new Intl.Segmenter(undefined, { granularity: 'word' });

/**
 * The words of a text in any script, lower case, without accents. A
 * segmenter, not spaces, finds them, so a Chinese title splits too.
 */
const createWords = (text: string): string[] =>
	[
		...WORDS.segment(
			text
				.toLowerCase()
				.normalize('NFD')
				.replace(/\p{Diacritic}/gu, '')
		)
	]
		.filter(({ isWordLike }) => isWordLike === true)
		.map(({ segment }) => segment);

const MENTION = /@([a-z]+)/gi;

const withoutMentions = (question: string): string =>
	question.replace(/@\w*/g, ' ').replace(/\s+/g, ' ').trim();

/** The question is written out enough for Continue to wake up. */
export const isCreateQuestionReady = (question: string): boolean =>
	withoutMentions(question).length >= LANDING_CREATE_READY_CHARS;

/**
 * An open market that shares most of the question's topic words (a word
 * also matches a longer one it starts, so "elect" finds "election"). Words,
 * not meaning: it is a nudge, not a guard.
 */
export const findSimilarMarket = <T extends { title: string }>({
	question,
	markets
}: {
	question: string;
	markets: readonly T[];
}): T | undefined => {
	const topic = createWords(question).filter((word) => !LANDING_CREATE_STOP_WORDS.has(word));

	if (topic.length < 2) {
		return;
	}

	let best: T | undefined;
	let bestShare = 0;

	for (const market of markets) {
		const words = createWords(market.title);
		const shared = topic.filter((token) =>
			words.some((word) => word === token || (token.length > 3 && word.startsWith(token)))
		).length;
		const share = shared / topic.length;

		if (share > bestShare) {
			bestShare = share;
			best = market;
		}
	}

	return bestShare >= LANDING_CREATE_SIMILAR_SHARE ? best : undefined;
};

/** The sample friends a question names with @, in order, once each. */
export const createMentions = ({
	question,
	handles
}: {
	question: string;
	handles: readonly string[];
}): string[] => {
	const named = [...question.matchAll(MENTION)].map(([, handle]) => handle.toLowerCase());

	return named.filter((handle, i) => handles.includes(handle) && named.indexOf(handle) === i);
};

/** The category the question's words point to, or none when the topic is not recognised. */
export const guessCreateCategory = (question: string): MacroId | undefined => {
	const words = createWords(question);
	let best: MacroId | undefined;
	let bestCount = 0;

	for (const macro of MACRO_IDS) {
		const count = words.filter((word) =>
			LANDING_CREATE_CATEGORY_WORDS[macro].includes(word)
		).length;

		if (count > bestCount) {
			bestCount = count;
			best = macro;
		}
	}

	return best;
};

const ENGLISH_QUESTION_START = /^(will|who|which|is|are|does|do|can|did|has|have)\b/i;
// "may" is left out: as a verb it is far more common in a question than the month.
const ENGLISH_CALENDAR_WORDS =
	/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december)\b/gi;

/**
 * The question as the ready card shows it: no @handles, one question mark,
 * a capital first letter. In English it also reads as a question ("Will …")
 * and names days and months with a capital.
 */
export const tidyCreateQuestion = ({
	question,
	locale
}: {
	question: string;
	locale: AppLocale;
}): string => {
	let tidy = withoutMentions(question).replace(/[?.!\s]+$/, '');

	if (tidy.length === 0) {
		return '';
	}

	if (locale === 'en') {
		tidy = ENGLISH_QUESTION_START.test(tidy) ? tidy : `Will ${tidy}`;
		tidy = tidy.replace(
			ENGLISH_CALENDAR_WORDS,
			(word) => `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`
		);
	}

	return `${tidy.charAt(0).toUpperCase()}${tidy.slice(1)}?`;
};

/** A local calendar day as YYYY-MM-DD. */
export const isoDay = (date: Date): string =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** A day so many days from today, never past the calendar's last day. */
export const addDays = ({ today, days }: { today: Date; days: number }): string => {
	const day = isoDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));

	return day > LANDING_CREATE_LAST_DAY ? LANDING_CREATE_LAST_DAY : day;
};

/** The coming Saturday (today when it is Saturday; Sunday counts as this weekend). */
export const thisWeekend = (today: Date): string => {
	const weekday = today.getDay();

	return addDays({ today, days: weekday === 0 ? 0 : 6 - weekday });
};

const NAMES_A_YEAR = /\b20\d\d\b/;

/** A circle prediction closes in a week, or when its words say: today, tomorrow, the weekend, Sunday; a month when it names a year. */
export const defaultCircleDay = ({
	question,
	today
}: {
	question: string;
	today: Date;
}): string => {
	if (NAMES_A_YEAR.test(question)) {
		return addDays({ today, days: LANDING_CREATE_CIRCLE_YEAR_DAYS });
	}

	if (/\b(tonight|today)\b/i.test(question)) {
		return addDays({ today, days: 0 });
	}

	if (/\btomorrow\b/i.test(question)) {
		return addDays({ today, days: 1 });
	}

	if (/\b(weekend|saturday)\b/i.test(question)) {
		return thisWeekend(today);
	}

	if (/\bsunday\b/i.test(question)) {
		return addDays({ today, days: (7 - today.getDay()) % 7 });
	}

	return addDays({ today, days: LANDING_CREATE_CIRCLE_DEFAULT_DAYS });
};

/** A public prediction closes in three months, or at the calendar's end when it names a year. */
export const defaultPublicDay = ({ question, today }: { question: string; today: Date }): string =>
	NAMES_A_YEAR.test(question)
		? LANDING_CREATE_LAST_DAY
		: addDays({ today, days: LANDING_CREATE_PUBLIC_DEFAULT_DAYS });

/** A YYYY-MM month moved by whole months. */
export const shiftMonth = ({ month, by }: { month: string; by: number }): string => {
	const [year, index] = month.split('-').map(Number);

	return isoDay(new Date(year, index - 1 + by, 1)).slice(0, 7);
};

/** A month's grid, weeks starting on Monday: the blank cells before the 1st, then each day. */
export const createCalendarMonth = (month: string): { lead: number; days: string[] } => {
	const [year, index] = month.split('-').map(Number);
	const first = new Date(year, index - 1, 1);
	const count = new Date(year, index, 0).getDate();

	return {
		lead: (first.getDay() + 6) % 7,
		days: Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
	};
};

/** The calendar offers today to its last day. */
export const isCreateDayOpen = ({ day, today }: { day: string; today: Date }): boolean =>
	day >= isoDay(today) && day <= LANDING_CREATE_LAST_DAY;

/** A day as the sheet names it: "Sat 6 Dec", with the year when it is not this one. */
export const formatCreateDay = ({
	day,
	locale,
	today
}: {
	day: string;
	locale: AppLocale;
	today: Date;
}): string => {
	const date = new Date(`${day}T12:00:00`);

	return date
		.toLocaleDateString(settleDateLocale(locale), {
			weekday: 'short',
			day: 'numeric',
			month: 'short',
			year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric'
		})
		.replace(',', '');
};

/** The category as the question is typed: the guess follows the words until the visitor picks one; an unrecognised topic keeps the last. */
export const nextCreateCategory = ({
	question,
	current,
	chosen
}: {
	question: string;
	current: MacroId | undefined;
	chosen: boolean;
}): MacroId | undefined => {
	if (chosen) {
		return current;
	}

	const guessed = guessCreateCategory(question);

	return isNullish(guessed) ? current : guessed;
};
