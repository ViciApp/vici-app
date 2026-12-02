// The disposable-domain list's file and its format, with no imports, so the
// E2E suite reads a refused domain the same way the API does.

/** The reviewed list, next to this module in src/waitlist/. */
export const DISPOSABLE_DOMAINS_FILE_NAME = 'disposable-domains.txt';

/** One domain per line; blank lines and `#` comments are skipped. */
export const parseDomainList = (text: string): ReadonlySet<string> =>
	new Set(
		text
			.split('\n')
			.map((line) => line.trim().toLowerCase())
			.filter((line) => line !== '' && !line.startsWith('#'))
	);
