import { SUPPORTED_LOCALES } from '#lib/constants/locale.constants.ts';
import { MICRO_IDS, microLabelKey } from '#lib/constants/market-taxonomy.constants.ts';
import { t } from '#lib/utils/i18n.utils.ts';
import { categoryLabel } from '#lib/utils/market-tags.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('categoryLabel', () => {
	// The portfolio row chips and the market rows render the label of a
	// market's primary micro: the localized word, never the shouted id.
	it('is the localized micro label in every locale', () => {
		for (const { id: locale } of SUPPORTED_LOCALES) {
			for (const micro of MICRO_IDS) {
				assert.equal(
					categoryLabel({ category: micro, locale }),
					t({ locale, key: microLabelKey(micro) })
				);
			}
		}
	});

	it('reads an id outside the taxonomy as itself', () => {
		assert.equal(categoryLabel({ category: 'legacy-tag', locale: 'en' }), 'legacy-tag');
	});
});
