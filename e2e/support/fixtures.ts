import { nonNullish } from '@dfinity/utils';
import {
	test as base,
	expect,
	type APIRequestContext,
	type APIResponse,
	type BrowserContext
} from '@playwright/test';
import { randomInt } from 'node:crypto';
import { E2E_ADMIN_EMAIL } from '../../backend/e2e/fixtures';
import type { E2eOutboxMessage } from '../../backend/e2e/outbox';
import { e2eTurnstileToken, type E2eTurnstileMode } from '../../backend/e2e/turnstile';
import { PRIVACY_POLICY_VERSION } from '../../src/lib/constants/legal-docs.constants';
import {
	TURNSTILE_ACTION_EMAIL_CODE,
	TURNSTILE_ACTION_WAITLIST_RESERVE,
	TURNSTILE_SCRIPT_URL
} from '../../src/lib/constants/turnstile.constants';
import { E2E_API_URL, E2E_APP_URL } from './urls';

/**
 * Shared fixtures for the E2E suite.
 *
 * Every test runs sealed off from the network: only the SPA's own assets and
 * the local API are reachable, and anything third-party is aborted. The one
 * exception is Cloudflare's Turnstile loader, answered by a local stub (see
 * the `turnstile` fixture).
 *
 * Every test is also watched for the failure classes this suite exists to
 * catch, and fails at teardown if any occurred, whatever the spec asserted:
 * an uncaught page error, a 5xx from the API, a failed engine read, or a
 * 5xx surfacing through the app's HTTP client. A spec that provokes an API
 * failure on purpose declares it with `expectedApiFailures`.
 */

const APP_ORIGIN = new URL(E2E_APP_URL).origin;
const API_ORIGIN = new URL(E2E_API_URL).origin;

const ENGINE_PATH_PREFIX = '/api/v1/engine/';

/** The message `ApiError` carries for a server-side failure, with its status. */
const API_SERVER_ERROR = /API error \((5\d\d)\)/;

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

/** The page global the Turnstile stub asks for a token through. */
const TURNSTILE_TOKEN_BINDING = '__viciE2eTurnstileToken';

const isTurnstileScript = (url: URL): boolean => url.href.startsWith(TURNSTILE_SCRIPT_URL);

/**
 * Stands in for Cloudflare's loader: the `window.turnstile` API the app's
 * Turnstile service renders through, solving every widget invisibly with a
 * token the test mints (see the `turnstile` fixture), then the `onload`
 * callback the loader URL names, as Cloudflare's script does.
 */
const TURNSTILE_STUB_SCRIPT = `(() => {
	const onload = new URL(document.currentScript.src).searchParams.get('onload');
	let widgets = 0;

	window.turnstile = {
		render: (container, options) => {
			widgets += 1;
			window.${TURNSTILE_TOKEN_BINDING}(options.action).then(options.callback);

			return \`e2e-widget-\${widgets}\`;
		},
		remove: () => {}
	};

	if (onload !== null) {
		window[onload]();
	}
})();`;

const isAllowedUrl = (url: URL): boolean =>
	url.origin === API_ORIGIN || url.origin === APP_ORIGIN || isTurnstileScript(url);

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

	/** Every message the API "sent" to this address so far, oldest first. */
	async outbox(email: string): Promise<E2eOutboxMessage[]> {
		const res = await this.request.get(`/__e2e/outbox/${encodeURIComponent(email)}`);

		expect(res.ok()).toBe(true);

		return ((await res.json()) as { messages: E2eOutboxMessage[] }).messages;
	}

	/** Reserves `handle` for `email` on the waitlist through the real route, as
	 * another visitor would from the landing; answers the response, so a spec
	 * can count it against a limit. */
	async reserveWaitlistHandle({
		handle,
		email
	}: {
		handle: string;
		email: string;
	}): Promise<APIResponse> {
		return await this.request.post('/api/v1/waitlist/reserve', {
			data: {
				handle,
				email,
				turnstileToken: e2eTurnstileToken({
					mode: 'pass',
					action: TURNSTILE_ACTION_WAITLIST_RESERVE
				}),
				privacyVersion: PRIVACY_POLICY_VERSION,
				source: 'nav',
				locale: 'en'
			}
		});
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

	/** Drops the API's in-memory read cache, the landing body included, so the
	 * next read rebuilds from the fake engine and the database. */
	async resetCaches(): Promise<void> {
		expect((await this.request.post('/__e2e/reset-caches')).ok()).toBe(true);
	}

	/** Signs this request context in through the real OTP routes, so it holds
	 * the session cookie for the address. */
	async signIn(email: string): Promise<void> {
		const requested = await this.request.post('/api/v1/auth/otp/request', {
			data: {
				email,
				turnstileToken: e2eTurnstileToken({ mode: 'pass', action: TURNSTILE_ACTION_EMAIL_CODE })
			}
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

/** The outcome of every Turnstile token this test's pages solve, `pass`
 * until a spec sets another. */
export class E2eTurnstile {
	mode: E2eTurnstileMode = 'pass';

	set(mode: E2eTurnstileMode): void {
		this.mode = mode;
	}

	/** Answers Cloudflare's loader in `context` with the stub, minting tokens
	 * for this test's mode. The test's own context has it already; a context a
	 * spec opens itself (a second visitor) needs it too. */
	async install(context: BrowserContext): Promise<void> {
		await context.exposeFunction(TURNSTILE_TOKEN_BINDING, (action: string) =>
			e2eTurnstileToken({ mode: this.mode, action })
		);
		await context.route(isTurnstileScript, (route) =>
			route.fulfill({ contentType: 'text/javascript', body: TURNSTILE_STUB_SCRIPT })
		);
	}
}

/** The forwarding header the API reads the client IP from (`clientIp` in
 * backend/src/lib/http.ts); its per-IP rate limits key on it. */
const CLIENT_IP_HEADER = 'x-forwarded-for';

/** A random private address: one per test, so no two tests share a limiter
 * window, whichever worker runs them. */
const randomClientIp = (): string => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;

/** A path pattern, or a path pattern with the one status it may fail with. */
export type ExpectedApiFailure = RegExp | { path: RegExp; status: number };

const isExpectedFailure = ({
	expected,
	pathname,
	status
}: {
	expected: ExpectedApiFailure;
	pathname: string;
	status: number;
}): boolean =>
	expected instanceof RegExp
		? expected.test(pathname)
		: expected.status === status && expected.path.test(pathname);

interface Fixtures {
	/** The address this test's requests come from, browser and API contexts alike. */
	clientIp: string;
	/** A fresh API request context with its own cookie jar, from this test's address. */
	newApi: () => Promise<APIRequestContext>;
	backend: E2eBackend;
	admin: E2eAdmin;
	turnstile: E2eTurnstile;
	/** API paths this test answers with a failure on purpose (a `page.route`
	 * 503, a Turnstile `unavailable`): stack health lets a 5xx or engine 4xx on
	 * a matching path through, and for each one at most one `API error` log of
	 * that status. `{ path, status }` lets only that status through. */
	expectedApiFailures: ExpectedApiFailure[];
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

	turnstile: [
		async ({ context }, use) => {
			const turnstile = new E2eTurnstile();

			await turnstile.install(context);

			await use(turnstile);
		},
		{ auto: true }
	],

	expectedApiFailures: [[], { option: true }],

	stackHealth: [
		async ({ context, expectedApiFailures }, use) => {
			const problems: string[] = [];
			// How many declared failures of each status are still unmatched by an
			// app log: each excuses one `API error` line of its status, no more.
			const excusedByStatus = new Map<number, number>();
			const loggedFailures: { status: number; line: string }[] = [];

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

				const status = response.status();
				const isEngineRead = url.pathname.startsWith(ENGINE_PATH_PREFIX);

				if (status < 400 || (status < 500 && !isEngineRead)) {
					return;
				}

				if (
					expectedApiFailures.some((expected) =>
						isExpectedFailure({ expected, pathname: url.pathname, status })
					)
				) {
					excusedByStatus.set(status, (excusedByStatus.get(status) ?? 0) + 1);

					return;
				}

				problems.push(`${status >= 500 ? 'API' : 'engine read'} ${status}: ${url.pathname}`);
			});

			context.on('console', (message) => {
				const status = API_SERVER_ERROR.exec(message.text())?.[1];

				if (message.type() === 'error' && nonNullish(status)) {
					loggedFailures.push({ status: Number(status), line: message.text().split('\n')[0] });
				}
			});

			await use();

			// Judged at teardown: the app logs a failure around the time the
			// response event lands, in either order. The log names the error code,
			// not the path, so a line is paired with a declared failure by status.
			for (const { status, line } of loggedFailures) {
				const excused = excusedByStatus.get(status) ?? 0;

				if (excused > 0) {
					excusedByStatus.set(status, excused - 1);
				} else {
					problems.push(`console: ${line}`);
				}
			}

			expect(problems, 'the stack reported failures during this test').toEqual([]);
		},
		{ auto: true }
	]
});
/* eslint-enable local-rules/prefer-object-params */

export { expect };
