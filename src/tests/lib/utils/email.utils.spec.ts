import { mailtoHref, mailtoHrefWithSubject } from '#lib/utils/email.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('email.utils', () => {
	it('links the address alone', () => {
		assert.equal(mailtoHref('info@example.com'), 'mailto:info@example.com');
	});

	describe('mailtoHrefWithSubject', () => {
		it('encodes the subject into the query', () => {
			assert.equal(
				mailtoHrefWithSubject({ email: 'founders@example.com', subject: 'Data room access code' }),
				'mailto:founders@example.com?subject=Data%20room%20access%20code'
			);
		});
	});
});
