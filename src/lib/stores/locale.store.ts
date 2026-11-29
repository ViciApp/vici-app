import {
	DEFAULT_LOCALE,
	isRegisteredLocale,
	LOCALE_EXPLICIT_KEY,
	LOCALE_STORAGE_KEY,
	type AppLocale
} from '#lib/constants/locale.constants.ts';
import { initStorageStore } from '#lib/stores/storage.store.ts';
import { ensureLocaleCatalogs } from '#lib/utils/i18n.utils.ts';
import {
	del as delStorage,
	get as getStorage,
	has as hasStorage,
	set as setStorage
} from '#lib/utils/storage.utils.ts';
import { browser } from '$app/env';
import { isNullish, nonNullish } from '@dfinity/utils';
import { readonly, writable } from 'svelte/store';

// Everyone starts in English: the device language is not read. Only a locale
// the person picked (stored together with LOCALE_EXPLICIT_KEY) wins. A stored
// locale without that flag was seeded by the retired browser detection, so it
// is dropped before the store reads storage.
if (browser && !hasStorage({ key: LOCALE_EXPLICIT_KEY })) {
	delStorage({ key: LOCALE_STORAGE_KEY });
}

export const localeStore = initStorageStore<AppLocale>({
	key: LOCALE_STORAGE_KEY,
	defaultValue: DEFAULT_LOCALE
});

const explicitChoice = writable<boolean>(
	browser ? hasStorage({ key: LOCALE_EXPLICIT_KEY }) : false
);

/** Whether the active locale is an explicit user choice (vs. the English default). */
export const localeChoiceExplicit = readonly(explicitChoice);

// Monotonic pick token: catalogs load async before a switch applies, so two
// rapid picks could otherwise resolve out of order and land the app on the
// earlier (slower-loading) locale. Only the latest pick may commit.
let localeSwitchToken = 0;

const switchLocale = ({ locale, commit }: { locale: AppLocale; commit: () => void }): void => {
	const token = ++localeSwitchToken;

	// Load the catalog chain BEFORE flipping the store; the flip is what
	// re-renders every `t()` consumer, and a flip that beats the chunk fetch
	// would paint the `en` fallback with no later re-render to correct it.
	// (`ensureLocaleCatalogs` resolves even when a chunk fetch fails; the
	// switch still commits and renders `en` copy until a later retry, but
	// that trades a wrong-language paint on a flaky network for never
	// wedging the picker.)
	void ensureLocaleCatalogs(locale).then(() => {
		if (token === localeSwitchToken) {
			commit();
		}
	});
};

/**
 * Apply an explicit locale choice from the picker: persist the locale and mark
 * it as a deliberate pick so the "Use automatic" reset becomes available.
 * The switch commits once `ensureLocaleCatalogs` settles, so on a healthy
 * network the UI never paints the fallback copy mid-switch; if a catalog
 * chunk fails to fetch, the switch still commits and `t()` renders `en`
 * until a later load retries.
 */
export const setLocale = (locale: AppLocale): void => {
	switchLocale({
		locale,
		// The flag goes first: a tab booting between the two writes must not
		// take the new locale for a detection seed and delete it.
		commit: () => {
			setStorage({ key: LOCALE_EXPLICIT_KEY, value: true });
			explicitChoice.set(true);
			localeStore.set({ key: LOCALE_STORAGE_KEY, value: locale });
		}
	});
};

/**
 * Drop the explicit choice and fall the app back to the default locale.
 * `reset` removes the persisted locale rather than overwriting it, so nothing
 * pins a later visit.
 */
export const clearLocaleChoice = (): void => {
	delStorage({ key: LOCALE_EXPLICIT_KEY });
	explicitChoice.set(false);

	switchLocale({
		locale: DEFAULT_LOCALE,
		commit: () => {
			localeStore.reset({ key: LOCALE_STORAGE_KEY });
		}
	});
};

// Startup guard. `initStorageStore` JSON-parses the stored value but cannot
// know which locales are registered, so a corrupted / foreign payload would
// otherwise seed the in-memory store, and a garbage BCP-47 tag can throw in
// `Intl` consumers (`new Intl.DateTimeFormat($localeStore)`). An unparseable
// payload reads as absent, so presence is checked apart from the value. Drop
// both keys and fall back to the default, like `clearLocaleChoice`.
if (browser && hasStorage({ key: LOCALE_STORAGE_KEY })) {
	const stored: unknown = getStorage({ key: LOCALE_STORAGE_KEY });

	if (!isRegisteredLocale(stored)) {
		delStorage({ key: LOCALE_EXPLICIT_KEY });
		explicitChoice.set(false);
		localeStore.reset({ key: LOCALE_STORAGE_KEY });
	}
}

// Storage values are JSON-encoded (see `storage.utils`), and a `storage` event
// carries the raw string: parse and gate it against the registry so a
// corrupted or foreign value can never put the app in an unknown locale.
const parseStoredLocale = (raw: string | null): AppLocale | undefined => {
	if (isNullish(raw)) {
		return;
	}

	try {
		const value: unknown = JSON.parse(raw);

		if (isRegisteredLocale(value)) {
			return value;
		}
	} catch {
		// Unparseable payload: treated as absent by falling through.
	}
};

// Multi-tab sync (mirrors `theme.store`). The `storage` event fires only in
// the *other* tabs of the origin: the writing tab already updated itself via
// `setLocale` / `clearLocaleChoice`, so mirroring the new value into the
// in-memory store keeps every open tab on the chosen locale without a reload.
// `update` deliberately bypasses the store's persisting `set`: the value is
// already in storage, and re-writing it from here would be redundant.
if (browser) {
	window.addEventListener('storage', (event) => {
		if (event.key === LOCALE_STORAGE_KEY) {
			// A removed key (`newValue === null`) is `clearLocaleChoice` in another
			// tab: fall back to the default, like `reset` does. An
			// unparseable / unregistered value is ignored rather than reset: no
			// code path writes one, so treat it as noise instead of a choice.
			if (isNullish(event.newValue)) {
				switchLocale({
					locale: DEFAULT_LOCALE,
					commit: () => {
						localeStore.update(() => DEFAULT_LOCALE);
					}
				});

				return;
			}

			const next = parseStoredLocale(event.newValue);

			if (nonNullish(next)) {
				switchLocale({
					locale: next,
					commit: () => {
						localeStore.update(() => next);
					}
				});
			}

			return;
		}

		if (event.key === LOCALE_EXPLICIT_KEY) {
			explicitChoice.set(nonNullish(event.newValue));
		}
	});
}
