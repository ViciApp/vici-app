import { LOCALE_EXPLICIT_KEY, LOCALE_STORAGE_KEY } from '#lib/constants/locale.constants.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';

// The pre-paint locale boot in the real shell, run as the browser would run
// it: it must mirror `locale.store` (English unless the person picked a
// language) and must not read the device language.
const SHELL = readFileSync(new URL('../../../app.html', import.meta.url), 'utf8');

const BOOT_START = SHELL.indexOf('// Flash-free locale boot.');
const BOOT = SHELL.slice(BOOT_START, SHELL.indexOf('})();', BOOT_START) + '})();'.length);

interface Html {
	lang?: string;
	locale?: string;
	dir?: string;
}

const boot = (storage: Record<string, string>): Html => {
	const html: Html = {};
	const attributes: Record<string, keyof Html> = {
		lang: 'lang',
		'data-locale': 'locale',
		dir: 'dir'
	};

	runInNewContext(BOOT, {
		localStorage: { getItem: (key: string) => storage[key] ?? null },
		navigator: { languages: ['it-IT', 'it'], language: 'it-IT' },
		document: {
			documentElement: {
				// eslint-disable-next-line local-rules/prefer-object-params -- Stands in for the DOM's own Element.setAttribute signature
				setAttribute: (name: string, value: string) => {
					html[attributes[name]] = value;
				}
			}
		}
	});

	return html;
};

describe('locale boot script', () => {
	it('finds the boot script in the shell', () => {
		assert.notEqual(BOOT_START, -1);
	});

	it('spells the store keys as the constants do', () => {
		assert.ok(BOOT.includes(`'${LOCALE_STORAGE_KEY}'`));
		assert.ok(BOOT.includes(`'${LOCALE_EXPLICIT_KEY}'`));
	});

	it('never reads the device language', () => {
		assert.doesNotMatch(BOOT, /navigator/);
	});

	it('keeps the English markup default on a first visit', () => {
		assert.deepEqual(boot({}), {});
	});

	it('ignores a locale seeded by the retired browser detection', () => {
		assert.deepEqual(boot({ [LOCALE_STORAGE_KEY]: '"it"' }), {});
	});

	it('applies a locale the person picked', () => {
		assert.deepEqual(boot({ [LOCALE_STORAGE_KEY]: '"pt-BR"', [LOCALE_EXPLICIT_KEY]: 'true' }), {
			lang: 'pt-BR',
			locale: 'pt-BR',
			dir: 'ltr'
		});
	});

	it('keeps the default when the picked value is unreadable', () => {
		assert.deepEqual(boot({ [LOCALE_STORAGE_KEY]: '{', [LOCALE_EXPLICIT_KEY]: 'true' }), {});
	});
});
