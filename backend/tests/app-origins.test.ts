// staging.vici.app and vici.app share one API: the extra app origin must pass
// the credentialed CORS allowlist and the write gate, and nothing else may.

import { describe, expect, test } from 'bun:test';
import { appOrigins, refuseUnsafeRequest } from '../src/lib/same-origin';

const allowedOrigins = appOrigins({
	publicAppUrl: 'https://vici.app',
	extraAppOrigins: ['https://staging.vici.app']
});

const writeFrom = (origin: string): Request =>
	new Request('https://api.vici.app/api/v1/events', {
		method: 'POST',
		headers: { origin, 'content-type': 'application/json' },
		body: '{}'
	});

describe('appOrigins', () => {
	test('allows the app URL, each extra origin and their www twins', () => {
		expect(allowedOrigins.toSorted()).toEqual(
			[
				'https://vici.app',
				'https://www.vici.app',
				'https://staging.vici.app',
				'https://www.staging.vici.app'
			].toSorted()
		);
	});

	test('a write from the extra origin passes the gate', () => {
		expect(
			refuseUnsafeRequest({
				request: writeFrom('https://staging.vici.app'),
				allowedOrigins,
				nonJsonRoutes: []
			})
		).toBeUndefined();
	});

	test('a write from an origin that is not configured is still refused', () => {
		for (const origin of ['https://other.vici.app', 'null']) {
			expect(
				refuseUnsafeRequest({ request: writeFrom(origin), allowedOrigins, nonJsonRoutes: [] })
			).toBe('origin_not_allowed');
		}
	});
});
