import { SUPPORTED_LOCALES } from '#lib/constants/locale.constants.ts';
import { MICRO_IDS, microLabelKey } from '#lib/constants/market-taxonomy.constants.ts';
import { ensureLocaleCatalogs, t } from '#lib/utils/i18n.utils.ts';
import { categoryLabel } from '#lib/utils/market-tags.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('categoryLabel', () => {
	// The portfolio row chips and the market rows render the label of a
	// market's primary micro: the localized word, never the shouted id.
	it('is the localized micro label in every locale', async () => {
		for (const { id: locale } of SUPPORTED_LOCALES) {
			await ensureLocaleCatalogs(locale);

			for (const micro of MICRO_IDS) {
				assert.equal(
					categoryLabel({ category: micro, locale }),
					t({ locale, key: microLabelKey(micro) })
				);
			}
		}
	});

	it('reads a loaded catalog, not the English fallback', async () => {
		await ensureLocaleCatalogs('it');

		const translated = MICRO_IDS.filter(
			(micro) =>
				categoryLabel({ category: micro, locale: 'it' }) !==
				categoryLabel({ category: micro, locale: 'en' })
		);

		assert.ok(translated.length > 0);
	});

	it('reads the wc artwork category as the World Cup label', () => {
		assert.equal(
			categoryLabel({ category: 'wc', locale: 'en' }),
			t({ locale: 'en', key: microLabelKey('world-cup') })
		);
	});

	it('reads an id outside the taxonomy as itself', () => {
		assert.equal(categoryLabel({ category: 'legacy-tag', locale: 'en' }), 'legacy-tag');
	});
});
