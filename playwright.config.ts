import { defineConfig, devices } from '@playwright/test';
import { register } from 'node:module';
import { E2E_TEAM_SIGNIN_EMAILS } from './backend/e2e/fixtures';
import { E2E_API_URL, E2E_APP_URL } from './e2e/support/urls';

/**
 * End-to-end suite: the production bundle, served by `vite preview`, talking to the real API
 * (`backend/`) on a disposable local Postgres. The API runs through its E2E
 * entrypoint (`backend/e2e/server.ts`), which swaps the on-chain engine and
 * the VXP ledger for deterministic fakes and keeps email in an in-memory
 * outbox, so the suite needs no mainnet access and no secrets. See
 * docs/ai/frontend/testing.md, "E2E against the API".
 *
 * Postgres is the one external prerequisite: `E2E_DATABASE_URL` (default:
 * the backend docker-compose database) must reach a loopback instance, which
 * the server's boot guard enforces.
 */

// Specs import app constants that bundle assets (`?url`): outside Vite they
// resolve to the file's path, as in `npm test`. The config loads in every
// worker, so each one registers the hook.
register('./src/tests/setup/asset-url.hooks.mjs', import.meta.url);

const isCI = process.env.CI === 'true';

const DATABASE_URL = process.env.E2E_DATABASE_URL ?? 'postgres://vici:vici@127.0.0.1:5432/vici';

const API_PORT = new URL(E2E_API_URL).port;
const APP_PORT = new URL(E2E_APP_URL).port;

const FIVE_MINUTES_MS = 5 * 60 * 1000;

const DESKTOP_VIEWPORT = { width: 1440, height: 900 };

const PHONE_VIEWPORT = { width: 390, height: 844 };

/** The signed-out public product, run on a phone and on a desktop. */
const LANDING_SPECS = [
	'**/landing-a11y.spec.ts',
	'**/landing-cover.spec.ts',
	'**/landing-deck.spec.ts',
	'**/landing-footer.spec.ts',
	'**/landing-i18n.spec.ts',
	'**/landing-links.spec.ts',
	'**/landing-live.spec.ts',
	'**/landing-markets.spec.ts',
	'**/landing-markets-detail.spec.ts',
	'**/landing-waitlist.spec.ts'
];

/** Specs that change a server-wide setting (the beta gate): they run alone,
 * after every other project, so no parallel test meets the setting. */
const GLOBAL_STATE_SPECS = ['**/beta-gate.spec.ts'];

/** The landing's key frames against baselines taken on the CI runner (Linux).
 * Elsewhere they run only with `E2E_VISUAL=1`: fonts and anti-aliasing differ,
 * and a missing baseline is written instead of compared. */
const VISUAL_SPECS = ['**/landing-visual.spec.ts'];

const visual = process.platform === 'linux' || process.env.E2E_VISUAL === '1';

export default defineConfig({
	testDir: 'e2e',
	// `<spec>-snapshots/<frame>-<project>-<platform>.png` under e2e/snapshots.
	snapshotDir: 'e2e/snapshots',
	testMatch: ['**/*.spec.ts'],
	outputDir: 'test-results',
	timeout: 2 * 60 * 1000,
	expect: {
		timeout: 20_000
	},
	// Every test signs in as a fresh address and the landing keeps its state
	// in the browser, so tests run side by side; the one server-wide setting
	// has its own serial project below.
	fullyParallel: true,
	forbidOnly: isCI,
	// One retry at most: the stack is local and deterministic, so a failure
	// that survives a retry is a real regression, and a second retry would
	// only hide flakes that should be fixed at the source.
	retries: isCI ? 1 : 0,
	workers: isCI ? 3 : 2,
	reporter: isCI ? [['html', { outputFolder: 'playwright-report' }], ['list']] : 'list',
	use: {
		baseURL: E2E_APP_URL,
		testIdAttribute: 'data-tid',
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		actionTimeout: 20_000,
		navigationTimeout: 30_000
	},
	projects: [
		{
			name: 'landing-desktop',
			testMatch: LANDING_SPECS,
			use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT }
		},
		{
			name: 'landing-phone',
			testMatch: LANDING_SPECS,
			// Chromium with a phone's touch, user agent and viewport.
			use: { ...devices['Pixel 7'], viewport: PHONE_VIEWPORT }
		},
		{
			name: 'app',
			testIgnore: [...LANDING_SPECS, ...GLOBAL_STATE_SPECS, ...VISUAL_SPECS],
			use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT }
		},
		{
			name: 'global-state',
			testMatch: GLOBAL_STATE_SPECS,
			dependencies: ['landing-desktop', 'landing-phone', 'app'],
			// One at a time: its specs share the seeded admin, whose sign-in codes
			// two parallel tests would burn for each other.
			workers: 1,
			fullyParallel: false,
			use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT }
		},
		...(visual
			? [
					{
						name: 'visual-desktop',
						testMatch: VISUAL_SPECS,
						use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT }
					},
					{
						name: 'visual-phone',
						testMatch: VISUAL_SPECS,
						use: { ...devices['Pixel 7'], viewport: PHONE_VIEWPORT }
					}
				]
			: [])
	],
	webServer: [
		{
			// Guard preflight, schema, fixture seed, then the API with its
			// test-only fakes (see `e2e:stack`). Each step is idempotent, so a
			// local re-run against the same database converges.
			command: 'bun run e2e:stack',
			cwd: 'backend',
			url: `${E2E_API_URL}/health`,
			reuseExistingServer: !isCI,
			timeout: FIVE_MINUTES_MS,
			stdout: 'pipe',
			stderr: 'pipe',
			env: {
				NODE_ENV: 'test',
				VICI_E2E: '1',
				DATABASE_URL,
				PORT: API_PORT,
				PUBLIC_APP_URL: E2E_APP_URL,
				API_BASE_URL: E2E_API_URL,
				// Record-only VXP economy: awards are recorded, never paid.
				VXP_TREASURY_DISABLED: '1',
				// Sign-in is team-only, as in production; the fixture domain is the
				// team, so the specs sign in with per-run addresses.
				TEAM_SIGNIN_EMAILS: E2E_TEAM_SIGNIN_EMAILS,
				// Unroutable on purpose: every engine and ledger call is faked, so
				// any IC path the fakes do not cover fails fast here instead of
				// reaching mainnet.
				IC_HOST: 'http://127.0.0.1:9',
				LOG_LEVEL: 'warn'
			}
		},
		{
			// The production bundle, not the dev server: the suite asserts what
			// ships. VITE_* are build-time, hence the build inside the command.
			command: `npx vite build && npx vite preview --port ${APP_PORT} --strictPort`,
			url: E2E_APP_URL,
			reuseExistingServer: !isCI,
			timeout: FIVE_MINUTES_MS,
			stdout: 'ignore',
			stderr: 'pipe',
			env: {
				VITE_API_URL: E2E_API_URL,
				// Any key turns the Turnstile widget path on; the specs stub the loader.
				VITE_TURNSTILE_SITE_KEY: 'e2e-turnstile-site-key'
			}
		}
	]
});
