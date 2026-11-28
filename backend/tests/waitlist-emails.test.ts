import { nonNullish } from '@dfinity/utils';
import { describe, expect, test } from 'bun:test';
import { en } from '../src/waitlist/email-copy/en';
import { es } from '../src/waitlist/email-copy/es';
import { pt } from '../src/waitlist/email-copy/pt';
import {
	WAITLIST_EMAIL_COPY,
	waitlistAttemptEmail,
	waitlistEmailCopy,
	waitlistReceiptEmail,
	waitlistRemovedEmail
} from '../src/waitlist/emails';
import { importRepoModule } from './helpers/repo-source';

const REMOVE_URL = 'https://vici.app/waitlist/remove?r=id&t=token';

/** Every leaf path of a copy object, so two locales can be compared key by key. */
const leafPaths = (value: object, prefix = ''): string[] =>
	Object.entries(value).flatMap(([key, leaf]) =>
		typeof leaf === 'object' && nonNullish(leaf)
			? leafPaths(leaf, `${prefix}${key}.`)
			: [`${prefix}${key}`]
	);

describe('waitlist email copy', () => {
	test('every live app locale has copy, with every key', async () => {
		const { SUPPORTED_LOCALES } = await importRepoModule<{
			SUPPORTED_LOCALES: readonly { id: string }[];
		}>('src/lib/constants/locale.constants.ts');
		const live = SUPPORTED_LOCALES.map(({ id }) => id);

		expect(live.length).toBeGreaterThan(1);

		for (const locale of live) {
			const copy = WAITLIST_EMAIL_COPY[locale];

			expect({ locale, has: nonNullish(copy) }).toEqual({ locale, has: true });
			expect(leafPaths(copy ?? {})).toEqual(leafPaths(en));
		}
	});

	test('a regional locale falls back to its language, an unknown one to English', () => {
		expect(waitlistEmailCopy('pt-BR')).toBe(pt);
		expect(waitlistEmailCopy('es-MX')).toBe(es);
		expect(waitlistEmailCopy('ja')).toBe(en);
		expect(waitlistEmailCopy('xx')).toBe(en);
	});
});

describe('waitlist email builders', () => {
	for (const locale of Object.keys(WAITLIST_EMAIL_COPY)) {
		test(`${locale}: each builder names what it was given, and the remove link where due`, () => {
			const receipt = waitlistReceiptEmail({
				to: 'a@example.com',
				locale,
				handle: 'ada',
				holdMonths: 12,
				removeUrl: REMOVE_URL
			});

			expect(receipt.subject).toContain('@ada');
			expect(receipt.text).toContain('12');
			expect(receipt.text).toContain(REMOVE_URL);
			expect(receipt.html).toContain(REMOVE_URL.replaceAll('&', '&amp;'));
			expect(receipt.text).not.toMatch(/\d{6}/);

			const attempt = waitlistAttemptEmail({
				to: 'a@example.com',
				locale,
				tried: 'bob',
				held: 'ada'
			});

			expect(attempt.text).toContain('@bob');
			expect(attempt.text).toContain('@ada');
			expect(attempt.text).not.toContain('/waitlist/remove');

			expect(waitlistRemovedEmail({ to: 'a@example.com', locale, handle: 'ada' }).text).toContain(
				'@ada'
			);
		});
	}
});
