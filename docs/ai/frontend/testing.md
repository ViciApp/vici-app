# Frontend Testing

> **Status: bootstrap.** No Vitest runner yet; pure-logic specs under
> `src/tests/` run on Node's built-in runner via `npm test` (see
> [Today](#today)) and already follow the layout and naming conventions
> below. The `@dfinity/eslint-config-oisy-wallet/vitest` preset is wired
> into `eslint.config.js`, so once Vitest exists ESLint will already
> understand it; the Vitest-specific parts below (component tests, mocks,
> `tsconfig.spec.json`) are the forward-looking contract until then.
>
> **End-to-end (Playwright) tests are configured**: see
> [E2E against the API](#e2e-against-the-api).

## Today

- **Pure-logic specs are required by CI; there is no component test
  runner yet.** The `checks.yml` workflow runs `format`, `lint`, `check`
  and `test`. The one spec under `src/tests/lib/components/`
  (`authn/Authn.spec.ts`) reads the component's source as text.
- **Pure-logic specs run on Node's built-in runner** until Vitest lands:
  `npm test` (`tsx --test`, which resolves the `#lib` alias, plus a hook
  that turns a bundled asset's `?url` import into its path; see
  [`structure.md`](./structure.md#bundled-assets-not-static)) picks up
  `src/tests/**/*.spec.ts`. Use `node:test` + `node:assert/strict`, import
  only modules with no Svelte / SvelteKit / env dependencies, and keep the
  mirror-`src/` layout below (`eslint.config.js` lifts
  `vitest/no-import-node-test` for `src/tests/**` only). CI runs it in the
  `test` job. One exception: a `*.svelte.ts` class whose only Svelte
  dependency is the `$state` rune can be tested by defining a plain
  `$state` stand-in on `globalThis` before importing it dynamically (see
  `src/tests/lib/stores/wallet-history-pager.spec.ts`); it covers the
  logic, not reactivity.
- **E2E (Playwright) runs in CI.** `e2e.yml` builds the production
  bundle and runs it against the real API on every PR and push to `main`
  (`npm run e2e`, see
  [E2E against the API](#e2e-against-the-api)).
- **Bug fixes still benefit from a manual repro.** Document repro steps in
  the PR body's `# Tests` section so a reviewer can verify.

## When the first Vitest spec lands

The expected setup:

- **Stack:** Vitest + `@testing-library/svelte` + `jsdom`.
- **Where tests live:** mirror `src/` under `src/tests/`. Never put a
  `.spec.ts` next to the file it tests.
- **Naming:** `*.spec.ts` for the test file, mirroring the source path.
  Reusable mocks under `src/tests/mocks/<thing>.mock.ts`. Reusable test
  helpers under `src/tests/utils/<thing>.test-utils.ts`.
- **Type-check tests:** add a `tsconfig.spec.json` and a `npm run check:tests`
  script.

### What to test (when the runner exists)

| Add tests for                                                     | Don't bother                                          |
| ----------------------------------------------------------------- | ----------------------------------------------------- |
| Pure utils (`*.utils.ts`): every public function                  | Re-exports, barrels                                   |
| Service modules (`*.services.ts`): happy path + each error branch | Generated files (`#declarations`)                     |
| Derived stores (`*.derived.ts`) with non-trivial logic            | Throwaway prototypes                                  |
| Reusable components in `#lib/components/ui/`                      | One-off presentational components used in 1 page only |
| Components with logic (any non-trivial branch / event handler)    | -                                                     |
| Schemas / validation modules                                      | -                                                     |
| Bug fixes (write the regression test that fails on `main`)        | -                                                     |

If you fix a bug, **the PR contains a test that fails on `main` and
passes on your branch**. Otherwise it's an "I think this is fine" PR.

### File shape (target convention)

```ts
import { describe, expect, it } from 'vitest';
import { formatBalance } from '#lib/utils/format.utils.ts';
import { ZERO } from '#lib/constants/app.constants.ts';

describe('formatBalance', () => {
	it('returns "0" for zero', () => {
		expect(formatBalance(ZERO, 8)).toEqual('0');
	});

	// … one `it` per behaviour
});
```

Notes (forward-looking):

- One `describe` per module under test, nested `describe` per public
  function.
- One `it` per behaviour; name it from the user/caller perspective.
- Reset mocks in `beforeEach`. Never let test order matter.
- For API calls: mock the matching `#lib/api-client` module rather than
  stubbing `fetch` directly.

### Component testing

```ts
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Button from '#lib/components/ui/Button.svelte';

describe('Button', () => {
	it('renders the label', () => {
		render(Button, { props: { label: 'Confirm' } });
		expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
	});
});
```

Prefer `getByRole`, `getByLabelText`, `getByText`; they exercise the same
semantics as a screen reader.

### Forbidden in tests

- `it.skip` / `describe.skip` / `it.todo` left on `main`.
- Real network calls. Stub `fetch` with `vi.stubGlobal` (and
  `vi.unstubAllGlobals()` in `afterAll`).
- `setTimeout`-based waits. Use `vi.useFakeTimers()` or `await waitFor(...)`.
- Console-noise (`console.log` debug output). Remove before commit.

## Adding Vitest: what is left

`npm test`, the `src/tests/` layout, the `*.spec.ts` suffix and the `test`
job in `checks.yml` already exist. Moving to Vitest is **not** something an
agent should do silently. If a PR genuinely needs it:

1. Surface the request in the PR description and ask for explicit
   approval to add `vitest`, `@testing-library/svelte`, `jsdom`, and a
   matching `tsconfig.spec.json`.
2. Point `npm test` at Vitest, port the existing `node:test` specs, and
   drop the `vitest/no-import-node-test` override in `eslint.config.js`.
   Update the `test` row in [`pr-and-ci.md`](../pr-and-ci.md).
3. **Update this page** in the same PR to flip "bootstrap" → the actual
   policy (no skipped tests on `main`, regression tests for bug fixes,
   etc.). That's the
   [meta-update rule](../governance.md#meta-update-rule) in action.

Until then, this page documents the target shape so the first Vitest spec
doesn't have to invent it from scratch.

## E2E against the API

The end-to-end suite: the production bundle driven against the real HTTP API in [`backend/`](../../../backend/README.md)
on a throwaway Postgres. Specs live under
[`e2e/`](../../../e2e/), config in
[`playwright.config.ts`](../../../playwright.config.ts).

### Stack

- **Frontend:** `vite build` + `vite preview` on `:4173` (the shipped bundle,
  not the dev server), built with `VITE_API_URL=http://localhost:8787` and a
  dummy `VITE_TURNSTILE_SITE_KEY`, so the Turnstile widget path runs as in
  production. Both servers use `localhost` because the session cookie is
  host-only.
- **API:** `backend/e2e/server.ts` on `:8787`, the production app
  (`src/index.ts`) with its external dependencies swapped through the
  existing test seams: the engine actors and the VXP ledger are the
  deterministic fakes in `backend/e2e/fake-engine.ts` (the fixture catalog
  with its books, a week of hourly candles drawn relative to the read's clock
  and traded volumes; one settled market, the VXP collateral asset, ledgers and collateral deposits
  that enforce the real allowance and domain rules, every account the
  never-deposited empty one until a deposit lands, no trades until a spec
  seeds a fill through `POST /__e2e/fill` (`backend.fill`); every other
  method, other writes included, rejects), and email lands in an in-memory outbox. Both
  servers boot from Playwright's
  `webServer` (migrate, seed, serve; then build, preview).
- **Catalog:** fixture values live in `backend/e2e/fixtures.ts`, import-free
  so the specs read the same data. About sixteen series across every macro,
  each with its `market_metadata` tags; a priced one carries `yesPercent`
  (a two-sided book centred on it, so it prices at exactly that), optionally
  `history` (the week path; the 24h move is `yesPercent - dayAgoPercent`),
  `volume` and `translations` (Italian, on a few). Named groups: the live
  `E2E_LIVE_SERIES`, the deck's `E2E_LANDING_DECK_SERIES` (45, 55, 66),
  `E2E_CATALOG_SERIES`, `E2E_NO_BOOK_SERIES` (the no-liquidity dash),
  `E2E_UNRELEASED_SERIES` (future `start_ns`, never tradeable) and
  `E2E_SETTLED_SERIES`; `E2E_OPEN_SERIES` is what the landing lists. Every
  series but the four `e2e-series-*` ones (the three live, the settled) has
  a hex id, so a `/m/{slug~id8}` share link resolves to it. With the deck
  priced, `/` passes from the cover into the first card. When the deck rotates or a landing
  constant names a series, update the fixture too;
  `e2e/landing-deck-fixtures.spec.ts` fails until you do.
- **Seed:** `backend/e2e/seed.ts` writes an admin account and, through the
  curator upserts, every fixture series' tags and translations. Idempotent.
- **Sign-in:** the email one-time code, as a user does it. The specs read the
  code from `GET /__e2e/otp/:email`; the admin drives the beta gate through
  the real admin settings API after an OTP sign-in.
- **Network:** each test's browser context aborts everything except the app
  assets and the API, which covers anything third-party (the app
  reads no canister itself). No request ever reaches mainnet.
- **Turnstile:** the API verifies every token (the E2E server configures a
  secret) through a fake siteverify that reads the outcome out of the token
  (`backend/e2e/turnstile.ts`). An auto fixture answers Cloudflare's loader
  with a stub that solves every widget invisibly with a token for the
  `turnstile` fixture's mode: `pass` by default, `turnstile.set('fail')` or
  `'unavailable'` per test. The outcome lives in the token, so parallel
  workers never share it and nothing needs resetting. A context a spec opens
  itself (a second visitor) gets the stub with `turnstile.install(context)`;
  API-level calls mint a token with `e2eTurnstileToken({ mode, action })`.
- **Stack health:** an auto fixture (`e2e/support/fixtures.ts`) fails
  any test that saw an uncaught page error, an API 5xx, an engine read
  answering 4xx/5xx, or an `API error (5xx)` logged by the app,
  whatever the spec itself asserted. A spec that provokes a failure on
  purpose declares the paths with
  `test.use({ expectedApiFailures: [/^\/api\/v1\/landing\/?$/] })`: a failure
  on a matching path passes, and so does one app `API error` log of that
  status per declared failure; anything else still fails the test. An entry
  `{ path, status }` lets only that status through (the sign-out test excuses
  the session guard's 401 on an engine read that races the revoke, nothing
  else).

The test-only hooks and why they cannot run in production are in
[`backend/README.md`](../../../backend/README.md#end-to-end-stack-test-only).

### Projects

`playwright.config.ts` runs the specs in four projects, Chromium in all of them:

| Project           | Viewport                    | Specs                                                                                            |
| ----------------- | --------------------------- | ------------------------------------------------------------------------------------------------ |
| `landing-desktop` | 1440x900                    | the signed-out landing (`LANDING_SPECS` in the config)                                           |
| `landing-phone`   | 390x844, touch, phone agent | the same landing specs                                                                           |
| `app`             | 1440x900                    | everything else: team sign-in, the signed-in app, API-level specs                                |
| `global-state`    | 1440x900                    | specs that change a server-wide setting (`GLOBAL_STATE_SPECS`), run alone, after the other three |

Two more, `visual-desktop` and `visual-phone` (the same two viewports), run the landing's frames (`VISUAL_SPECS`, see [Visual frames](#visual-frames)) on Linux, where the baselines are taken; elsewhere only with `E2E_VISUAL=1`.

Tests run in parallel (`fullyParallel`, 3 workers on CI). A new landing spec goes in `LANDING_SPECS`; a spec that changes a setting every other test would meet (the beta gate) goes in `GLOBAL_STATE_SPECS`. Run one project with `npx playwright test --project=landing-phone`.

### Layout

```text
e2e/
├── pages/app.page.ts       # sign-in / sign-up / sign-out, shell locators, page headings
├── pages/landing.page.ts   # cover (and its recorded phases), call to action, capsule (handle and email steps, status line), Markets (search, chips, lead, rows, movers, detail), deck (card in hand and its two faces, bar, flip, dragCard, first-visit hand), challenge line, live rooms (LandingLiveRoom), footer and sheets; english(), skipCover(), waitForCoverMarkedPlayed(), skipDeckIntro(), openMarkets()
├── snapshots/              # frame baselines: <spec>-snapshots/<frame>-<project>-linux.png
├── support/fixtures.ts     # network seal, Turnstile stub, stack health, per-test client address, backend + admin helpers
├── support/urls.ts         # the two local origins (ports from E2E_APP_PORT / E2E_API_PORT)
├── app-routing.spec.ts     # signed in, markets addresses and share links stay in the app
├── app-smoke.spec.ts       # signed-in app in one pass: markets, detail, settled, Dash, transactions, profile, notifications, settings
├── beta-gate.spec.ts       # allowlist refusal, allowNewUsers admits a new email (global-state)
├── challenge-share.spec.ts # Challenge a friend: action gate, preview, consent, revoke, answer card
├── landing-a11y.spec.ts    # axe on deck (front, back), Markets, detail, live room, capsule, footer sheets: serious and critical findings fail
├── landing-cover.spec.ts   # title cover: plays once per tab, tap/click/key skips, holds for the deck, lifts into the card or Markets, reduced motion, not for links
├── landing-deck.spec.ts    # deck: priced cards in order, calls by button/key/swipe, flip, both faces between the bars on a phone on its side, kept calls, float into Markets, links, failed first read
├── landing-deck-fixtures.spec.ts # the fake engine serves every curated landing market
├── landing-footer.spec.ts  # footer and its sheets: How it works, Investors, Contact, Terms, Privacy; bottom sheet on a phone, Escape / scrim close, focus back
├── landing-i18n.spec.ts    # language: a browser in another language still gets English; a picked language switches the catalog and the market titles; no raw catalog key on any view
├── landing-links.spec.ts   # signed out: /m/ and /c/ lead the deck with their card, invites open the capsule + stash, app addresses reach the landing
├── landing-live.spec.ts    # live rooms: Live chip and rail, footage markup, Moments to recap on the page clock, hide/expand/close, claim with source markets
├── landing-markets.spec.ts # Markets: lead, rows, movers, categories, Live chip, search, @friend search, / opens Create, layout switch, ?view= and ?m= links with back/forward
├── landing-markets-detail.spec.ts # a market's detail: panel beside the list, phone sheet (×, scrim, handle), friends line, chart ranges, waitlist calls
├── landing-visual.spec.ts  # the landing's frames against CI baselines (visual-* projects); baselines in snapshots/
├── landing-waitlist.spec.ts # handle waitlist: each capsule source reserves, refusals, bot check, referral, remove link
├── session.spec.ts         # team sign-up (code + handle step), handle cleaning, sign-out revokes
├── team-gate.spec.ts       # API: an outsider is refused and never mailed, a team address signs in
├── team-signin.spec.ts     # the landing links no sign-in, /team is the only sign-in
└── test-seams.spec.ts      # Turnstile outcomes, declared API failures, cache reset
```

### Conventions

- **Assertions, no screenshots.** The suite pins behaviour, not pixels.
  Pixels are shown, never asserted: a frame that moved is retaken, not
  failed ([Visual frames](#visual-frames)).
- **Fresh identities per test** (`uniqueEmail`, `uniqueHandle`): runs share
  one database, locally re-runs included, and tests run in parallel. The seeded admin account is
  written so a re-run converges.
- **Wait on the onboarding handoff** (`AppPage.signUp` does) before a
  full page load after sign-up: the claimed handle is written by an async
  drain, and reloading mid-write re-hydrates a profile-less account.
- **Leave the beta gate open.** Use the `admin` fixture to set it; its
  teardown clears it even when the spec fails.
- **One client address per test.** The API keys its per-IP limits on
  `x-forwarded-for`, and every local request would otherwise share one
  address. The fixtures send a random private address per test from every
  context (the page, `browser.newContext()`, `backend`, `admin`), so parallel
  workers never share a limiter window and a spec that asserts a limit counts
  only its own requests. A spec that needs another API client takes the
  `newApi` fixture, not `playwright.request.newContext()`, so it carries the
  same address.
- **Timers run on the page clock, never real sleeps.** A spec that waits
  on the app's own timers (a live replay, a cover that lifts by itself)
  installs `page.clock` before the first navigation and pauses it (`pauseAt`
  a few seconds ahead of the page's `Date.now()`: it cannot go back), then
  moves it with `runFor` and lets it go with `resume`: a loaded machine can
  then neither run a timer out before an assertion nor hold one past it.
  `resume()` before driving UI with animations (the claim capsule). A fully
  paused page still needs a few ticks to render what timers feed (the deck
  deals a few frames after its read), so step the clock until it shows.
  Delay a read with `page.route` and a held `route.continue()`.
- **Media is markup, not playback.** Assert a `<video>`'s poster and
  sources and that each file is served (a `HEAD` request), never that it
  plays: headless codecs differ.
- **Skip the cover** with `LandingPage.skipCover()` before the first
  navigation in any spec that drives `/` and is not about the cover: under
  the cover a click only skips it.
- **Swipe with the page object.** `LandingPage.dragCard` drags the card in
  hand with a real finger on the phone project (Chromium touch events, so
  the app sees `pointerType: 'touch'`) and the mouse on the desktop one. A
  release that must carry no speed (`still`) fast-forwards the page clock,
  so install it (`page.clock.install()`) before the first navigation.
  A spec that grabs the card calls `LandingPage.skipDeckIntro()` first:
  on a first visit a hand rocks the card out to each stamp, and a card
  caught mid-swing is wherever the hand left it.
- **Reload only once the app is up.** The cover is played by an inline
  shell before the app boots, and only the booted page records what the
  visit has seen (the cover played this tab): a reload before that starts
  over. Wait for the record (`LandingPage.waitForCoverMarkedPlayed()`)
  before a reload that must remember it.
- **Wait for a page's read after leaving the last page.** A
  `page.waitForResponse` armed before `page.goto` can match a read the
  previous page still had in flight, whose body the navigation then throws
  away. Navigate with `waitUntil: 'commit'`, then wait: the new page reads
  only after it boots.
- **A flake is a bug until shown otherwise.** Reproduce it before fixing it:
  Chromium's CPU throttle (`Emulation.setCPUThrottlingRate` through a CDP
  session, 20x) makes a busy CI runner's long frames on a laptop. A product
  timer that assumes smooth frames is a product fix, not a longer wait.
- **Provoke a failure, declare it.** Fail a read with `page.route` (`times: 1`
  for a single failure) and list its path in `expectedApiFailures`, in the
  `describe` of the tests that provoke it, never for a whole file.
- **Emails by subject, never by copy.** `backend.outbox(email)` lists what the
  API sent to an address as subjects and links: assert the subject from the
  API's email copy (`backend/src/waitlist/email-copy/en.ts`) and follow a link
  (the waitlist's remove link) from it.
- **Limits from their module.** A spec that asserts a limit reads its figure
  from an import-free module the route reads too (the waitlist's
  `backend/src/waitlist/limits.ts`), never a typed number.
- **Fixture state changed mid-test?** The API caches public reads (the
  landing body for a minute); `backend.resetCaches()` drops them.
  `backend.fill` already does.
- **Accessibility: fix the product, never the rule list.** `landing-a11y.spec.ts`
  runs axe (WCAG 2.1 A/AA and best practice) on each landing view and fails
  on serious and critical findings. A finding is a product bug: fix it in its
  own PR; disabling a rule or excluding an element needs the reason in the
  spec. A new landing view gets its step there.
- **English unless a language is picked.** The app never reads the
  browser's language (`locale.store.ts`), so `test.use({ locale })` alone
  leaves the landing in English; a spec in another language stores the
  locale with its explicit flag, as the picker does. `LandingPage` locators
  match the English catalog: in another language find cards and rows by
  `data-tid` or by that language's catalog (`landing-i18n.spec.ts`).
- **Sheets that slide stay mounted.** A closed bottom sheet (the Markets
  detail on a phone) keeps its market and moves off the bottom of the
  screen, so it is still "visible" to Playwright: assert it open with
  `toBeInViewport({ ratio: 1 })` and closed with `not.toBeInViewport()`.

### Local commands

```bash
cd backend && docker compose up -d && cd ..   # Postgres on localhost:5432
npm run e2e                                   # installs Chromium, builds, boots both servers, runs
npm run e2e:report                            # HTML report after a CI-style run
```

`E2E_DATABASE_URL` overrides the database. It must be a loopback host: the
API server is started through `bun run e2e:stack` (in `backend/`), which runs
the boot guard as a preflight before `migrate`, so a shared or production
database is refused before anything connects to it. Outside CI, Playwright reuses
servers already listening on `:4173` / `:8787`, so stop stale ones after
changing backend code or rebuild-relevant frontend code. Another worktree's
stack on those ports would be tested in place of yours: move both with
`E2E_APP_PORT` / `E2E_API_PORT` and run with `CI=true`, so a taken port fails
instead of being reused:

```bash
CI=true E2E_APP_PORT=4373 E2E_API_PORT=8987 E2E_DATABASE_URL=postgres://you@127.0.0.1:5432/your_db npx playwright test
```

### CI

[`.github/workflows/e2e.yml`](../../../.github/workflows/e2e.yml)
runs on every pull request, every push to `main`, the merge queue and manual
dispatch, with no path filter: the suite spans the frontend, the backend and
their contract, on the pull request's head commit (so retaken frames land on
top of it). Concurrency cancels a superseded PR run. It starts a
`postgres:16` service, installs npm (cached by `prepare`), Bun (install cache)
and Chromium (browser cache keyed on the Playwright version), then runs
`npm run e2e:ci -- --update-snapshots=changed` (the same suite without the
browser install, which CI does in its own cached step). One retry on CI; the
report ships as `playwright-report`, raw results as `test-results` on
failure. The `e2e` job needs no secrets; `e2e-snapshots-apply` holds the bot
key and only lands retaken frames ([Visual frames](#visual-frames)).

### Visual frames

`e2e/landing-visual.spec.ts` takes the landing's key frames (deck front and
back, Markets, a market's detail, a live room, the capsule, each footer sheet;
desktop and phone) in the same E2E run as every other spec, and compares them
with the baselines in `e2e/snapshots/landing-visual.spec.ts-snapshots/`
(`<frame>-<project>-linux.png`, Playwright's names under `snapshotDir`).

- **A frame that moved never fails a run.** CI runs with
  `--update-snapshots=changed`: a frame past its tolerance (or a new one) is
  retaken, and `e2e-snapshots-apply` lands it through `apply-changes.yml`, a
  bot commit on the pull request's branch (a bot PR, `bot-e2e-snapshots`,
  from `main`). The visual change shows in the PR's diff: open each changed
  frame before merging, a baseline is what every later run compares with.
  The landing changes daily, so a moved frame is a prompt to look, not a
  regression by itself; `e2e-pass` does not wait for the bot.
- **Baselines come from the CI runner only.** Fonts and anti-aliasing differ
  between machines: the visual projects run on Linux, and other platforms'
  frames (`-darwin`, `-win32`) are git-ignored.
- **Frames are deterministic.** A fixed page clock (no countdown moves), the
  live room's replay run to a fixed point on the page clock, the fixture
  catalog, animations disabled, footage hidden by a stylesheet
  (`e2e/support/hide-footage.css`, passed as `stylePath`: the landing's film
  fills the screen behind everything), and the price chart masked (its
  candles follow the server's clock). A new frame keeps to the same: mask or
  hide what time or the network changes, never raise the tolerance. A frame
  that drifts run after run would have the bot commit on every push;
  `apply-changes.yml` stops after its own commit if the frames still differ.
- **Locally**, `E2E_VISUAL=1 npx playwright test --project=visual-desktop --project=visual-phone --update-snapshots=missing` writes your platform's frames (a missing baseline otherwise fails the test); the same run without `--update-snapshots` then compares, which checks that a new frame is stable.
