// The public landing's one read: everything the signed-out page shows, from
// the shared in-memory cache, so a visitor costs one request and no engine call
// of their own.

import { nonNullish } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import { clientIp } from '../lib/http';
import { enforceLimit } from '../lib/rate-limit';
import { MINUTE_IN_MS } from '../lib/time';
import { acceptsGzip, getLandingBody, landingLocales } from '../markets/landing';

/** A visitor reads the landing about three times a minute (the deck's and the
 * Markets refreshes); the bound leaves room for a shared network. Counted per
 * machine like every limit on the caller: a fleet-wide window costs a database
 * write per read, which is what this cached route exists to avoid. */
const LANDING_READ_LIMIT_PER_MINUTE = 120;

export const landingRoutes = new Elysia({ prefix: '/api/v1/landing' }).get(
	'/',
	async ({ query: qs, request, set }) => {
		const limited = enforceLimit({
			set,
			name: 'landing-read',
			ip: clientIp(request),
			limit: LANDING_READ_LIMIT_PER_MINUTE,
			windowMs: MINUTE_IN_MS
		});

		if (nonNullish(limited)) {
			return limited;
		}

		const { json, gzip } = await getLandingBody(landingLocales(qs.locales));
		const gzipped = acceptsGzip(request);

		return new Response(gzipped ? gzip : json, {
			headers: {
				'content-type': 'application/json',
				vary: 'accept-encoding',
				...(gzipped ? { 'content-encoding': 'gzip' } : {})
			}
		});
	},
	{ query: t.Object({ locales: t.Optional(t.String({ maxLength: 64 })) }) }
);
