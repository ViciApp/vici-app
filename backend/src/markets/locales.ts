// Registered app locale ids, mirrored from the app's locale registry. Market
// translation overlays are allowed for any REGISTERED locale, not just the
// live tier: a translation row is independent of the UI string catalog's
// completeness, so a not-yet-live locale can carry market translations before
// its catalog is promoted.

export const REGISTERED_LOCALE_IDS = [
	'en',
	'es',
	'es-419',
	'es-ES',
	'es-MX',
	'es-AR',
	'es-CO',
	'pt',
	'pt-BR',
	'it',
	'fr',
	'de',
	'nl',
	'pl',
	'cs',
	'sk',
	'ru',
	'zh-Hans',
	'ja',
	'ko',
	'hi',
	'vi'
] as const;

export type AppLocale = (typeof REGISTERED_LOCALE_IDS)[number];

const REGISTERED_LOCALE_ID_SET: ReadonlySet<string> = new Set(REGISTERED_LOCALE_IDS);

/** The app's default language (mirrored, pinned by tests/shared-drift/locales.test.ts): the one a first visit reads the landing in. */
export const DEFAULT_LOCALE: AppLocale = 'en';

/** The longest registered locale id: a longer one can never be registered. */
export const LOCALE_ID_MAX_LENGTH = Math.max(...REGISTERED_LOCALE_IDS.map(({ length }) => length));

export const isRegisteredLocale = (locale: string): locale is AppLocale =>
	REGISTERED_LOCALE_ID_SET.has(locale);
