import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { randomInt } from 'node:crypto';
import { E2E_ADMIN_EMAIL } from '../../backend/e2e/fixtures';
import { E2E_API_URL, E2E_APP_URL } from './urls';

/**
 * Shared fixtures for the E2E suite.
 *
 * Every test runs sealed off from the network: only the SPA's own assets and
 * the local API are reachable. Everything else is aborted, which covers the
 * reads the app still makes on-chain (the order books; see
 * docs/ai/frontend/api-client.md) and anything third-party. The app must degrade on those, and the specs assert it does.
 *
 * Every test is also watched for the failure classes this suite exists to
 * catch, and fails at teardown if any occurred, whatever the spec asserted:
 * an uncaught page error, a 5xx from the API, a failed engine read, or a
 * 5xx surfacing through the app's HTTP client.
 */

const APP_ORIGIN = new URL(E2E_APP_URL).origin;
const API_ORIGIN = new URL(E2E_API_URL).origin;

/** The IC HTTP interface paths; on the app origin they only exist behind the
 * preview server's dev proxy, which has no replica behind it. */
const IC_HTTP_INTERFACE_PREFIX = '/api/';

const ENGINE_PATH_PREFIX = '/api/v1/engine/';

/** The message `ApiError` carries for a server-side failure. */
const API_SERVER_ERROR = /API error \(5\d\d\)/;

/** Absolute URL of an API path, for `page.request` reads: they share the
 * browser context's cookie jar, so they run as the signed-in user. */
export const apiUrl = (path: string): string => `${API_ORIGIN}${path}`;

/** The `GET /api/v1/me` body, as far as the specs read it. */
export interface MeBody {
	user: {
		id: string;
		identities: { provider: string; email: string | null }[];
		legacyPrincipals: { principal: string; matchedVia: string }[];
	};
}

const isAllowedUrl = (url: URL): boolean =>
	url.origin === API_ORIGIN ||
	(url.origin === APP_ORIGIN && !url.pathname.startsWith(IC_HTTP_INTERFACE_PREFIX));

/** The test-only surface of the E2E API server (backend/e2e/server.ts) plus
 * helpers that drive the real API directly. */
export class E2eBackend {
	constructor(private readonly request: APIRequestContext) {}

	/** The latest sign-in code the API "sent" to this address. */
	async otpFor(email: string): Promise<string> {
		let code: string | undefined;

		await expect
			.poll(
				async () => {
					const res = await this.request.get(`/__e2e/otp/${encodeURIComponent(email)}`);

					code = res.ok() ? ((await res.json()) as { code: string }).code : undefined;

					return code;
				},
				{ message: `no sign-in code was issued for ${email}` }
			)
			.toBeDefined();

		return code as string;
	}

	/** Records an executed fill for the account in the fake engine (positive
	 * `qty` buys Yes, negative buys No), so it holds a position there. */
	async fill(params: {
		userId: string;
		seriesId: string;
		qty: number;
		priceCents: number;
	}): Promise<void> {
		expect((await this.request.post('/__e2e/fill', { data: params })).ok()).toBe(true);
	}

	async resetRateLimits(): Promise<void> {
		expect((await this.request.post('/__e2e/reset-rate-limits')).ok()).toBe(true);
	}

	/** Signs this request context in through the real OTP routes, so it holds
	 * the session cookie for the address. */
	async signIn(email: string): Promise<void> {
		// The stack runs without a Turnstile secret, so the API skips the check,
		// but the field is still required, as from a build without a site key.
		const requested = await this.request.post('/api/v1/auth/otp/request', {
			data: { email, turnstileToken: '' }
		});

		expect(requested.status(), await requested.text()).toBe(200);

		const code = await this.otpFor(email);
		const verified = await this.request.post('/api/v1/auth/otp/verify', { data: { email, code } });

		expect(verified.status(), await verified.text()).toBe(200);
	}
}

export interface BetaGate {
	enabled: boolean;
	emails: string[];
	allowNewUsers?: boolean;
}

/** The seeded admin, signed in through the OTP flow, driving the admin
 * settings API exactly as an operator would. */
export class E2eAdmin {
	constructor(private readonly request: APIRequestContext) {}

	async setBetaGate(value: BetaGate): Promise<void> {
		const res = await this.request.put('/api/v1/admin/settings/beta_gate', { data: { value } });

		expect(res.status(), await res.text()).toBe(200);
	}

	async clearBetaGate(): Promise<void> {
		const res = await this.request.delete('/api/v1/admin/settings/beta_gate');

		expect(res.ok(), await res.text()).toBe(true);
	}
}

/** The forwarding header the API reads the client IP from (`clientIp` in
 * backend/src/lib/http.ts); its per-IP rate limits key on it. */
const CLIENT_IP_HEADER = 'x-forwarded-for';

/** A random private address: one per test, so no two tests share a limiter
 * window, whichever worker runs them. */
const randomClientIp = (): string => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;

interface Fixtures {
	/** The address this test's requests come from, browser and API contexts alike. */
	clientIp: string;
	/** A fresh API request context with its own cookie jar, from this test's address. */
	newApi: () => Promise<APIRequestContext>;
	backend: E2eBackend;
	admin: E2eAdmin;
	stackHealth: void;
}

// Playwright fixes the fixture signature to `(dependencies, use)`.
/* eslint-disable local-rules/prefer-object-params */
export const test = base.extend<Fixtures>({
	// Every local request reaches the API from the same address, so without
	// this the per-IP limits (sign-in, the landing read) would count the whole
	// parallel suite as one visitor. Browser contexts a spec opens itself get
	// it too: Playwright applies these options to `browser.newContext()`.
	extraHTTPHeaders: async ({ extraHTTPHeaders }, use) => {
		await use({ ...extraHTTPHeaders, [CLIENT_IP_HEADER]: randomClientIp() });
	},

	clientIp: async ({ extraHTTPHeaders }, use) => {
		await use(extraHTTPHeaders?.[CLIENT_IP_HEADER] ?? randomClientIp());
	},

	newApi: async ({ playwright, clientIp }, use) => {
		await use(() =>
			playwright.request.newContext({
				baseURL: E2E_API_URL,
				extraHTTPHeaders: { [CLIENT_IP_HEADER]: clientIp }
			})
		);
	},

	backend: async ({ newApi }, use) => {
		const request = await newApi();
		const backend = new E2eBackend(request);

		await use(backend);

		await request.dispose();
	},

	admin: async ({ newApi, backend }, use) => {
		const request = await newApi();

		await new E2eBackend(request).signIn(E2E_ADMIN_EMAIL);

		// The gate only guards sign-in, so this established session keeps working
		// whatever a spec sets the gate to.
		const admin = new E2eAdmin(request);

		await use(admin);

		// Leave the gate open for the next spec even when this one failed midway,
		// and the seeded admin's mailbox budget (shared, by address) unspent: the
		// admin signs in once per test. Safe as a global reset only because these
		// specs run alone, in the `global-state` project.
		await admin.clearBetaGate();
		await backend.resetRateLimits();
		await request.dispose();
	},

	stackHealth: [
		async ({ context }, use) => {
			const problems: string[] = [];

			await context.route(
				(url) => !isAllowedUrl(url),
				(route) => route.abort('blockedbyclient')
			);

			context.on('weberror', (webError) => {
				problems.push(`uncaught page error: ${webError.error().message}`);
			});

			context.on('response', (response) => {
				const url = new URL(response.url());

				if (url.origin !== API_ORIGIN) {
					return;
				}

				if (response.status() >= 500) {
					problems.push(`API ${response.status()}: ${url.pathname}`);
				} else if (url.pathname.startsWith(ENGINE_PATH_PREFIX) && response.status() >= 400) {
					problems.push(`engine read ${response.status()}: ${url.pathname}`);
				}
			});

			context.on('console', (message) => {
				if (message.type() === 'error' && API_SERVER_ERROR.test(message.text())) {
					problems.push(`console: ${message.text().split('\n')[0]}`);
				}
			});

			await use();

			expect(problems, 'the stack reported failures during this test').toEqual([]);
		},
		{ auto: true }
	]
});
/* eslint-enable local-rules/prefer-object-params */

export { expect };
