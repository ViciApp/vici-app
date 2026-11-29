import type { AppLocale } from '#lib/constants/locale.constants.ts';
import {
	isMacroId,
	isMicroId,
	macroLabelKey,
	microLabelKey
} from '#lib/constants/market-taxonomy.constants.ts';
import { t } from '#lib/utils/i18n.utils.ts';

/**
 * Frontend-only rendering helpers for market categories.
 *
 * Kept apart from `market-taxonomy.constants.ts` on purpose: that module is
 * plain data that types and other constants import, and `t` is a runtime
 * value whose module statically imports the English catalog: a value import
 * of it from the constants module would pull the i18n runtime into every one
 * of those importers.
 */

/**
 * Single source of truth for rendering a market category label: the localized
 * taxonomy label, in the catalog's own (sentence) case, so a compact chip and a
 * detail header read the same word. `category` may be a macro id OR a micro id:
 * the matching taxonomy label key (`macroLabelKey` / `microLabelKey`) is picked,
 * so a caller can pass either a top-level bucket or a subcategory chip. An id
 * outside the taxonomy (a legacy free tag) reads as itself.
 */
export const categoryLabel = ({
	category,
	locale
}: {
	category: string;
	locale: AppLocale;
}): string => {
	if (isMacroId(category)) {
		return t({ locale, key: macroLabelKey(category) });
	}

	if (isMicroId(category)) {
		return t({ locale, key: microLabelKey(category) });
	}

	return category;
};
