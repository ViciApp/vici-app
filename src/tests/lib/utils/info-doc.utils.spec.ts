import { INFO_DOCS } from '#lib/constants/info-docs.constants.ts';
import { t } from '#lib/utils/i18n.utils.ts';
import { infoDocTitle } from '#lib/utils/info-doc.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('infoDocTitle', () => {
	it('reads a help doc title from the catalog', () => {
		assert.equal(
			infoDocTitle({ doc: INFO_DOCS.faq, locale: 'en' }),
			t({ locale: 'en', key: 'info.doc.faq.title' })
		);
	});

	it('reads a legal doc title as written', () => {
		const doc = INFO_DOCS.terms;

		assert.ok('title' in doc);
		assert.equal(infoDocTitle({ doc, locale: 'it' }), doc.title);
	});
});
