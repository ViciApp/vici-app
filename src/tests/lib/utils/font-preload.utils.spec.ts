import { PRELOADED_FONTS } from '#lib/constants/fonts.constants.ts';
import { fontPreloadLinks } from '#lib/utils/font-preload.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('fontPreloadLinks', () => {
	it('preloads each file as a CORS woff2 font, in order', () => {
		assert.equal(
			fontPreloadLinks(['/a.woff2', '/b.woff2']),
			[
				'<link rel="preload" href="/a.woff2" as="font" type="font/woff2" crossorigin />',
				'<link rel="preload" href="/b.woff2" as="font" type="font/woff2" crossorigin />'
			].join('\n')
		);
	});

	it('writes nothing for no file', () => {
		assert.equal(fontPreloadLinks([]), '');
	});
});

describe('PRELOADED_FONTS', () => {
	it('preloads the headline face and the body face from the bundled fonts', () => {
		assert.deepEqual(PRELOADED_FONTS, [
			'/src/lib/assets/fonts/bricolage-grotesque-variable-latin.woff2',
			'/src/lib/assets/fonts/hanken-grotesk-variable-latin.woff2'
		]);
	});
});
