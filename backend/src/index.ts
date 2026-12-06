// VICI app backend entry: Bun + Elysia + Postgres. The SPA talks only to this;
// sessions and integrations are all server-side. Route modules land under
// src/routes/ and register here as the domains are ported.

import { isNullish, nonNullish } from '@dfinity/utils';
import { cors } from '@elysiajs/cors';
import { Elysia } from 'elysia';
import { applyAssetAllowlist } from './custody/assets';
import { isDbUnavailable, query } from './db/client';
import { env } from './env';
import { logger } from './lib/logger';
import { refuseUnsafeRequest, type NonJsonRoute } from './lib/same-origin';
import { getLandingBody, landingLocales } from './markets/landing';
import { DEFAULT_LOCALE } from './markets/locales';
import { accountRoutes } from './routes/account';
import { adminRoutes } from './routes/admin';
import { authRoutes } from './routes/auth';
import { battlesRoutes } from './routes/battles';
import { challengesRoutes } from './routes/challenges';
import { engineRoutes } from './routes/engine';
import { eventsRoutes } from './routes/events';
import { landingRoutes } from './routes/landing';
import { leaderboardRoutes } from './routes/leaderboard';
import { leaguesRoutes } from './routes/leagues';
import { marketsRoutes } from './routes/markets';
import { profilesRoutes } from './routes/profiles';
import { referralsRoutes } from './routes/referrals';
import { schoolRoutes } from './routes/school';
import { socialRoutes } from './routes/social';
import { tournamentsRoutes } from './routes/tournaments';
import { vxpRoutes } from './routes/vxp';
import { waitlistRoutes } from './routes/waitlist';
import { walletRoutes } from './routes/wallet';
import { worldsRoutes } from './routes/worlds';

// Baseline hardening headers on every response. The API serves JSON only, so a
// deny-all framing posture is safe.
const securityHeaders = (set: { headers: Record<string, string | number> }): void => {
	set.headers['x-content-type-options'] = 'nosniff';
	set.headers['x-frame-options'] = 'DENY';
	set.headers['referrer-policy'] = 'no-referrer';
	set.headers['strict-transport-security'] = 'max-age=63072000; includeSubDomains';
};

/** The health probe must resolve or fail well inside the checker's 8s timeout
 * (fly.toml): a pool handing out a dead socket otherwise hangs the probe past
 * the deadline and the checker sees a timeout instead of an honest 503. */
const HEALTH_PROBE_TIMEOUT_MS = 2_500;

/** Consecutive bounded-probe failures before the process exits for a
 * supervised restart (fresh pool). */
const HEALTH_EXIT_THRESHOLD = 3;

let healthFailStreak = 0;
let healthExitTimer: ReturnType<typeof setTimeout> | undefined;

// The self-exit only makes sense under a supervisor (Fly restarts the
// machine); armed when this module actually serves, so importing the app in
// tests can never kill the test runner.
let selfExitArmed = false;

const withHealthProbeDeadline = <T>(probe: Promise<T>): Promise<T> => {
	let timer: ReturnType<typeof setTimeout> | undefined;

	return Promise.race([
		probe.finally(() => clearTimeout(timer)),
		new Promise<never>((_, reject) => {
			timer = setTimeout(() => reject(new Error('health probe timeout')), HEALTH_PROBE_TIMEOUT_MS);
		})
	]);
};

/** SPA origins allowed for credentialed CORS: the configured app URL and any
 * extra app origin, each with its www./apex twin, so a site works on both
 * hostnames without extra config. */
const allowedOrigins = (() => {
	const origins = new Set<string>();

	for (const appUrl of [env.publicAppUrl, ...env.extraAppOrigins]) {
		origins.add(appUrl);

		try {
			const url = new URL(appUrl);

			url.hostname = url.hostname.startsWith('www.')
				? url.hostname.slice('www.'.length)
				: `www.${url.hostname}`;
			origins.add(url.origin);
		} catch {
			// non-URL publicAppUrl (dev): keep as-is
		}
	}

	return [...origins];
})();

/** The routes that take a body other than JSON: Apple posts its sign-in
 * callback cross-site as a form (the signed state cookie is that route's own
 * check), and the league cover upload is a multipart post from the app. */
const NON_JSON_ROUTES: readonly NonJsonRoute[] = [
	{
		method: 'POST',
		path: /^\/api\/v1\/auth\/apple\/callback$/,
		mediaType: 'application/x-www-form-urlencoded',
		crossSite: true
	},
	{
		method: 'POST',
		path: /^\/api\/v1\/leagues\/[^/]+\/image$/,
		mediaType: 'multipart/form-data',
		crossSite: false
	}
];

/** Request body ceiling, enforced by Bun before any route parses the body.
 * Bun's own default (128 MB) lets an anonymous route buffer far more than any
 * client sends; the largest legitimate body is a league cover upload
 * (LEAGUE_IMAGE_MAX_BYTES plus multipart framing), well under this. */
export const MAX_REQUEST_BODY_BYTES = 16 * 1024 * 1024;

export const app = new Elysia({ serve: { maxRequestBodySize: MAX_REQUEST_BODY_BYTES } })
	.onRequest(({ set }) => {
		securityHeaders(set);
	})
	// A THROWN error (e.g. a DB timeout mid-handler) must still answer with the
	// CORS headers: without them the browser masks the real status as a CORS
	// violation. The cors plugin's hooks don't cover every error path, so set
	// the pair here (idempotent, same values the plugin would set) and return a
	// clean JSON body instead of a stack.
	.onError(({ code, error, set, request }) => {
		// Echo the request's origin only when it's on the allowlist: a fixed
		// value would break the www variant, a blind echo would break the scoping.
		const origin = request.headers.get('origin') ?? '';

		set.headers['access-control-allow-origin'] = allowedOrigins.includes(origin)
			? origin
			: env.publicAppUrl;
		set.headers['access-control-allow-credentials'] = 'true';

		const vary = String(set.headers['vary'] ?? '');

		if (
			!vary
				.toLowerCase()
				.split(',')
				.map((t) => t.trim())
				.includes('origin')
		) {
			set.headers['vary'] = vary === '' ? 'Origin' : `${vary}, Origin`;
		}

		if (code === 'NOT_FOUND') {
			set.status = 404;

			return { error: 'not found' };
		}

		if (code === 'VALIDATION' || code === 'PARSE') {
			set.status = 400;

			return { error: 'bad request' };
		}

		const path = new URL(request.url).pathname;

		// A momentary dependency blip (DB failover / restart / dropped socket) is
		// NOT a bad request: answer 503, which clients can retry, instead of a
		// 500. Only genuine faults collapse to 500.
		if (isDbUnavailable(error)) {
			logger.error(`transient dependency error on ${path}, 503 (client retries):`, error);
			set.status = 503;

			return { error: 'unavailable' };
		}

		logger.error(`unhandled error on ${path}:`, error);
		set.status = 500;

		return { error: 'internal' };
	})
	// Credentialed CORS scoped to the SPA origins so the session cookie rides along.
	.use(cors({ origin: allowedOrigins, credentials: true }))
	// After the CORS hook, so the app reads its own refusal.
	.onRequest(({ request, set }) => {
		const refusal = refuseUnsafeRequest({
			request,
			allowedOrigins,
			nonJsonRoutes: NON_JSON_ROUTES
		});

		if (isNullish(refusal)) {
			return;
		}

		set.status = refusal === 'origin_not_allowed' ? 403 : 415;

		return { error: refusal };
	})
	.use(authRoutes)
	.use(walletRoutes)
	.use(engineRoutes)
	.use(profilesRoutes)
	.use(leaderboardRoutes)
	.use(socialRoutes)
	.use(marketsRoutes)
	.use(landingRoutes)
	.use(eventsRoutes)
	.use(vxpRoutes)
	.use(leaguesRoutes)
	.use(battlesRoutes)
	.use(worldsRoutes)
	.use(tournamentsRoutes)
	.use(accountRoutes)
	.use(referralsRoutes)
	.use(challengesRoutes)
	.use(schoolRoutes)
	.use(waitlistRoutes)
	.use(adminRoutes)
	// Liveness + DB connectivity. Bounded probe; three consecutive failures exit
	// the process for a supervised restart with a fresh pool.
	.get('/health', async ({ set }) => {
		try {
			await withHealthProbeDeadline(query('select 1'));
			healthFailStreak = 0;

			if (nonNullish(healthExitTimer)) {
				clearTimeout(healthExitTimer);
				healthExitTimer = undefined;
			}

			return { ok: true, db: 'connected' };
		} catch (err) {
			healthFailStreak++;
			set.status = 503;

			if (
				selfExitArmed &&
				healthFailStreak >= HEALTH_EXIT_THRESHOLD &&
				isNullish(healthExitTimer)
			) {
				logger.error(
					`health: db probe failed ${healthFailStreak}x consecutively (${err instanceof Error ? err.message : String(err)}), exiting for a supervised restart (fresh pool)`
				);
				healthExitTimer = setTimeout(() => process.exit(1), 250);
			}

			return { ok: false, db: 'unreachable' };
		}
	});

if (import.meta.main) {
	selfExitArmed = true;
	app.listen(env.port);
	logger.info(`vici backend listening on :${env.port}`);

	// The landing's read is held in memory and only refreshed behind a served
	// value, so the one cold build (several seconds of engine reads) would fall
	// on the first visitor after every deploy. Build it now instead, for the
	// default English page; other languages build on their first visit.
	getLandingBody(landingLocales(DEFAULT_LOCALE)).catch((err: unknown) =>
		logger.warn('landing warm-up failed, the first visit builds it:', err)
	);

	// Env is the source of truth for which custody assets are live; re-applied
	// at boot so a config change lands with the deploy. Non-fatal on failure
	// (the DB may still be coming up; /health covers that path).
	applyAssetAllowlist().catch((err) => {
		logger.error('custody asset allowlist sync failed at boot:', err);
	});
}

export type App = typeof app;
