// The one-shot toast (locale-aware) fired when a refresh of the own profile
// finds an achievement the server has newly unlocked. Lives in `services/` so the only places
// that depend on `notificationsStore` from a non-component context
// stay narrow and discoverable.

import { ACHIEVEMENT_MAP } from '#lib/constants/achievements.constants.ts';
import { localeStore } from '#lib/stores/locale.store.ts';
import { notificationsStore } from '#lib/stores/notification.store.ts';
import { t } from '#lib/utils/i18n.utils.ts';
import { nonNullish } from '@dfinity/utils';
import { get } from 'svelte/store';

/**
 * Fires one success toast per newly-unlocked achievement id the catalog
 * knows. No-op on empty input. Locale is sampled at call time from
 * `localeStore`.
 */
export const notifyAchievementsUnlocked = (newlyUnlocked: readonly string[]): void => {
	if (newlyUnlocked.length === 0) {
		return;
	}

	const locale = get(localeStore);
	const title = t({ locale, key: 'achievement.toast.title' });

	const known = newlyUnlocked.map((id) => ACHIEVEMENT_MAP.get(id)).filter(nonNullish);

	for (const named of known) {
		const name = t({ locale, key: named.nameKey });
		const message = t({
			locale,
			key: 'achievement.toast.message',
			params: { name, xp: named.xp }
		});

		notificationsStore.add({ title, message, type: 'success' });
	}
};
