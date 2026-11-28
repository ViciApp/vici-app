// Every email of the waitlist, one builder each, written in the person's
// language from email-copy/<locale>.ts. A registered locale without copy of
// its own falls back to its base language (`pt-BR` to `pt`, `es-MX` to `es`)
// and then to English, the way the app's catalogs fall back. The builders are
// pure: callers send what they return through `sendEmail`.

import { isNullish } from '@dfinity/utils';
import { env } from '../env';
import type { EmailMessage } from '../lib/email';
import { escapeHtml } from '../lib/html';
import { de } from './email-copy/de';
import { en, type WaitlistEmailCopy } from './email-copy/en';
import { es } from './email-copy/es';
import { fr } from './email-copy/fr';
import { it } from './email-copy/it';
import { pt } from './email-copy/pt';
import { zhHans } from './email-copy/zh-Hans';

/** The copy of every live locale, keyed by locale id. */
export const WAITLIST_EMAIL_COPY: Readonly<Record<string, WaitlistEmailCopy>> = {
	en,
	es,
	pt,
	it,
	fr,
	de,
	'zh-Hans': zhHans
};

const FALLBACK_LOCALE = 'en';

export const waitlistEmailCopy = (locale: string): WaitlistEmailCopy => {
	const [base = FALLBACK_LOCALE] = locale.split('-');

	return WAITLIST_EMAIL_COPY[locale] ?? WAITLIST_EMAIL_COPY[base] ?? en;
};

/** The public page a remove link opens; only its button deletes. */
export const WAITLIST_REMOVE_PATH = '/waitlist/remove';

export const waitlistRemoveUrl = ({ id, token }: { id: string; token: string }): string => {
	const url = new URL(WAITLIST_REMOVE_PATH, env.publicAppUrl);

	url.searchParams.set('r', id);
	url.searchParams.set('t', token);

	return url.toString();
};

const paragraph = (text: string): string => `<p>${escapeHtml(text)}</p>`;

const link = ({ href, label }: { href: string; label: string }): string =>
	`<p><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></p>`;

const quiet = (html: string): string => `<div style="color:#888;font-size:13px">${html}</div>`;

/** The remove link every email to a reservation ends with. */
const removeFooter = ({
	copy,
	removeUrl
}: {
	copy: WaitlistEmailCopy;
	removeUrl: string;
}): { text: string; html: string } => ({
	text: `${copy.footer.remove}: ${removeUrl}`,
	html: quiet(link({ href: removeUrl, label: copy.footer.remove }))
});

/** The receipt once the handle is held, with the remove link: how a mailbox
 * owner removes a reservation someone else made with their address. */
export const waitlistReceiptEmail = ({
	to,
	locale,
	handle,
	holdMonths,
	removeUrl
}: {
	to: string;
	locale: string;
	handle: string;
	holdMonths: number;
	removeUrl: string;
}): EmailMessage => {
	const copy = waitlistEmailCopy(locale);
	const lines = [
		copy.receipt.held(handle),
		copy.receipt.next,
		copy.receipt.hold(holdMonths),
		copy.receipt.notYou
	];
	const footer = removeFooter({ copy, removeUrl });

	return {
		to,
		subject: copy.receipt.subject(handle),
		text: [...lines, footer.text].join('\n\n'),
		html: `${lines.map(paragraph).join('')}${footer.html}`
	};
};

/** A request for a mailbox that already holds a handle changed nothing; the
 * mailbox is told here instead of on the page. No remove link: the held
 * handle's own emails carry it. */
export const waitlistAttemptEmail = ({
	to,
	locale,
	tried,
	held
}: {
	to: string;
	locale: string;
	tried: string;
	held: string;
}): EmailMessage => {
	const copy = waitlistEmailCopy(locale);
	const body = copy.attempt.body(tried, held);

	return { to, subject: copy.attempt.subject, text: body, html: paragraph(body) };
};

/** The reservation is gone; sent to the address just deleted. */
export const waitlistRemovedEmail = ({
	to,
	locale,
	handle
}: {
	to: string;
	locale: string;
	handle: string | null;
}): EmailMessage => {
	const copy = waitlistEmailCopy(locale);
	const body = copy.removed.body(isNullish(handle) ? undefined : handle);

	return { to, subject: copy.removed.subject, text: body, html: paragraph(body) };
};
