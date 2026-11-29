import type { AppLocale } from '#lib/constants/locale.constants.ts';
import {
	isMacroId,
	isMicroId,
	macroLabelKey,
	microLabelKey
} from '#lib/constants/market-taxonomy.constants.ts';
import type { FlowArtCategory } from '#lib/utils/flow-art.utils.ts';
import { t } from '#lib/utils/i18n.utils.ts';

/**
 * Frontend-only rendering helpers for market categories.
 *
 * Kept apart from `market-taxonomy.constants.ts` on purpose: that module is
 * bundled into the satellite wasm (via the classification helpers), and `t`
 * is a runtime value whose module statically imports every locale catalog:
 * a value import of it from the constants module would ship all catalogs
 * inside the satellite and make every copy-only release count as a satellite
 * change for the deploy pipeline's upgrade check.
 */

/**
 * Single source of truth for rendering a market category label: the localized
 * taxonomy label, in the catalog's own (sentence) case, so a compact chip and a
 * detail header read the same word. `category` may be a macro id OR a micro id:
 * the matching taxonomy label key (`macroLabelKey` / `microLabelKey`) is picked,
 * so a caller can pass either a top-level bucket or a subcategory chip, or the
 * `wc` artwork category. Any other id (a legacy free tag) reads as itself.
 */
export const categoryLabel = ({
	category,
	locale
}: {
	category: string;
	locale: AppLocale;
}): string => {
	// The `wc` artwork category is the World Cup tentpole, resolved from the
	// `world-cup` tag, so it reads as that micro's label.
	if (category === ('wc' satisfies FlowArtCategory)) {
		return t({ locale, key: microLabelKey('world-cup') });
	}

	if (isMacroId(category)) {
		return t({ locale, key: macroLabelKey(category) });
	}

	if (isMicroId(category)) {
		return t({ locale, key: microLabelKey(category) });
	}

	return category;
};
