# The API client (the backend seam)

The app has one backend: the HTTP API in
[`backend/`](../../../backend/README.md), served under `/api/v1/...`. The
browser holds no signing identity. Sessions are HttpOnly cookies, every
account-scoped engine call is signed server-side with the caller's derived
custodial identity, and public engine reads ride the API's HTTP bridge. The frontend reads no canister directly: the
API serves every engine and ledger read, the order books and the ledger fees
included.

Read this page before adding an API call to a frontend service.

## The seam

Three files under `src/lib/api-client/`, plus the base URL helper:

- [`client.ts`](../../../src/lib/api-client/client.ts): thin typed fetch client.
  Every request sends `credentials: 'include'` (the client holds no auth
  state) and non-2xx responses throw `ApiError` carrying `status` plus
  the stable `code` from the API's `{ error: string }` envelope (plus
  `amounts` when an `insufficient_balance` order refusal carries them). One
  typed wrapper per endpoint, shape mapping only.
- [`engine-wire.ts`](../../../src/lib/api-client/engine-wire.ts): the bridge
  returns the canisters' candid responses serialized to JSON (bigints as
  decimal strings, principals as text, optionals still `[] | [value]`). The
  per-type mappers convert each payload back into the exact `#declarations`
  types, so utils, stores and components consume candid shapes. Mappers are
  field-explicit on purpose: a blanket digits-to-bigint pass cannot tell an id
  string from a serialized bigint.
- [`session.ts`](../../../src/lib/api-client/session.ts): the cookie-session store
  (see "Auth").
- `apiBaseUrl()` in [`#lib/env/app.env.ts`](../../../src/lib/env/app.env.ts)
  reads `VITE_API_URL`.

## Env vars

| Var                       | Values              | Default | Effect                                                                                                                                                                                             |
| ------------------------- | ------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`            | origin URL          | empty   | Base of the HTTP API. Empty = same-origin relative (reverse-proxy shape). `fly.web.toml` bakes the production value.                                                                               |
| `VITE_TURNSTILE_SITE_KEY` | Cloudflare site key | empty   | Public key of the Turnstile widget in front of the anonymous endpoints (`turnstileSiteKey()` in `#lib/env/app.env.ts`). Empty sends an empty token, which the API accepts only outside production. |

## The service pattern

1. **Call the API from the owning `*.services.ts` module.** Buffering,
   debounce, validation, UX and error swallowing stay in the service; the
   `client.ts` wrapper only sends bytes and maps shapes.
2. **Static imports only.** Never `await import()` a wrapper.
3. **One typed wrapper per endpoint in `client.ts`**, typed to the route's
   wire contract. If the wire shape differs from the app shape, map it inside
   the wrapper, not in the service. A money or identity endpoint parses its
   body with a schema from `#lib/schema/api.schema.ts` through
   `parsedRequest`: a body that does not match throws `ApiError`
   `invalid_response` with the 2xx status, so a caller reads the outcome as
   unknown, never as success.
4. **A single HTTP read is the final pass.** Loaders built for a
   query-then-update pair (`onLoad({ certified, response })`) receive the one
   API response as `certified: true`.
5. **Components never call `client.ts`.** They go through a service.

### The identity rename

The API keys a user by an opaque account id (`userId`, a uuid). The app's
domain shapes carry that identity in a single `owner` string
(`UserProfile.owner`, `Relation.participants`, `ResolvedResult.owner`,
`UserStatsDoc.owner`), and the league surfaces in `LeagueDoc.owner`,
`LeagueMemberDoc.member`, `AffiliationDoc.member`, `BattleDoc.proposer` and
`friendMembers`. The `client.ts` wrappers carry the `userId` → `owner`
rename and re-narrow the loose wire string unions (`visibility`, `role`) back
to the app enums. Duel `sideA` / `sideB` hold account ids.

## Auth

- **Session state: `api-client/session.ts`.** `loadSession()` probes `/me` (a
  401 is the signed-out steady state, not an error), `adoptSession(user)`
  seeds it from a login response, and `clearSession()` revokes
  server-side then drops local state.
- **Session follows the cookie: `watchSession()`.** Tabs share the
  cookie, so a sign-in or sign-out in one tab changes the account of every
  tab. A request the API refuses as `unauthenticated` (the `client.ts`
  session-lost handler; any other 401, such as a wrong sign-in code, is not
  one) signs the tab out. The account is re-read from `/me` when another tab
  changes it (a `BroadcastChannel`) and when the tab is shown again; a
  different account is adopted and the app rehydrates for it, and a `/me`
  401 there signs the tab out. `/me` reads answer in any order, so only the
  newest one settles the store, and only while no write landed after it
  started: a late answer never brings back an account the cookie left.
- **Writes in an account's name confirm the cookie first.** A profile PUT is a
  full-doc write onto the cookie's account, so `upsertProfile` and
  `saveMyEmail` run `assertSessionOwner(owner)` (a `/me` read) before it:
  when the cookie belongs to another account the store moves to it and the
  write is refused with `SessionChangedError`. The Wallet send
  (`sendCustodialToken`) runs the same guard before it files a withdrawal,
  and names the account on screen in the request (`expectedUserId`) so the
  API refuses it with 409 `session_changed` if the cookie moves in between;
  the Wallet page shows `wallet.send.session_changed` and the send's key is
  dropped, since nothing was filed.
- **App-shell hydration: `Authn.svelte`.** `onMount` starts the watcher and
  the probe. An `$effect` mirrors `sessionStore` into `userStore`: a
  resolved user builds a `User` (`key` / `owner` = account id), reads the
  profile via `loadProfileShell` (the default shell with
  `profileExisted: false` for a brand-new account, so the onboarding drain
  runs), and sets `userStore`. A signed-out probe releases `authBusy`
  directly; a live one leaves it held until the hydration sets the user,
  because `authBusy` false with no user is what the `(app)` gate reads as
  signed out. A hydration captures the session (`captureSession`) before
  its profile read and writes only if the session has not changed by the
  time the read resolves: a slow read from a session since left (another tab
  signed in, a sign-out, even a switch away and back to the same account) is
  dropped instead of overwriting the newer shell. Every transition runs
  `resetIdentityScopedState`.
- **Sign-in: `SignInProviderStack.svelte`.** Email one-time code (request
  through `requestEmailSignInCode` in `email-sign-in.services.ts`, which solves
  a Turnstile token for the `email_code` action on every request, then
  `verifyOtp`, which needs none), Google as a full-page redirect to
  `googleSignInUrl()` (the API drives the OAuth dance and lands back on the
  app root, where `Authn` picks up the session), and Apple + Passkey shown
  disabled ("coming soon"). Gated refusals arrive as the OTP error code
  or, for OAuth, as a `?e=` marker on `/team` (`TEAM_SIGNIN_PATH` in
  `backend/src/auth/team-gate.ts`): `beta_closed` / `e=beta` render
  `signin.beta_closed`, and `e=state` / `e=google` / `e=apple` (a callback
  that did not complete) render `signin.oauth_failed`; the marker is stripped
  once read. Gate semantics live in
  [`backend/README.md`](../../../backend/README.md#beta-access-gate). A
  refused or unsolvable bot check renders `signin.otp.bot_check_failed`, an
  API that cannot check it `signin.otp.bot_check_unavailable`, and either rate
  limit (per network, per inbox) `signin.otp.rate_limited`; see
  [Email sign-in code](../../../backend/README.md#email-sign-in-code).
- **Team-only sign-in: `/team`.** While vici.app is closed to the public the
  API refuses every sign-in and session outside the team, and the app has no
  public way in: a visitor without a session is sent to the landing
  (`PublicPath.Landing`) by the `(app)` auth gate, sign-out in Settings and a
  signed-out save heart, and `/signin` and `/signup` send one there too
  (signed in, they send on to Flow; `/signup` keeps a new account's handle
  step). Someone already inside who signs in again (switching sign-in method,
  the dev panel's sign-out) goes to `PublicPath.Team`, which renders
  `SignInScreen` with `canSwitch={false}`. The page is unlinked; see
  [`seo.md`](./seo.md#unlinked-pages).
- **Sign-out and identity probes: `identity.services.ts`.** `signOut()`
  revokes the cookie session; `isSignedIn()` and `getSignedInOwner()` read
  the session store (`IdentityAwareLoader` runs every polling loader through
  `isSignedIn`). The browser holds no identity at all: public engine reads,
  the order books included, go through the API.

## Domain notes

### Profiles and social

- `profile.services.ts`: `patchProfile` builds the patch on the session's own
  row (`getMyProfile`), never on the public `getProfile` read.
  `getMyJoinedAtMs` reads the session account's `createdAt`. The caller's own
  email lives on their profile row (never on a public profile object;
  `mapProfile` drops it), read via `getMyProfileEmail` and written by a
  read-modify-write through the profile PUT; with no profile row yet the write
  is skipped, since writing a default shell would falsely flip a fresh account
  to "existed" for the onboarding drain.
- A public profile read (leaderboard, search, handle lookup, someone else's
  profile by id) carries only `preferences.sharing.leaderboardOptIn`, the one
  setting the app reads off another user's profile
  (`isShownOnGlobalLeaderboard`); the caller's own read carries the whole bag.
  `mapProfile` fills the leaves a public read leaves out from
  `defaultPreferences()`, the way the profile schema decodes a partial bag, so
  `UserProfile.preferences` stays complete. A new reader of another user's
  preferences needs that key added to the public shape (`shapeProfile` in
  `backend/src/profiles/profile.ts`) first.
- `waitlist.services.ts`: the landing's handle waitlist. `reserve` solves a
  fresh Turnstile token for the `waitlist_reserve` action and posts
  `/api/v1/waitlist/reserve` with the privacy policy version, the locale,
  the capsule's entry point, any stashed referral code and this browser's
  status token, and keeps the private status token it is answered in
  `localStorage`; `restore` re-reads it through `/status` on the next visit
  and drops the cache on `not_found`; `removeReservation` serves the public
  `/waitlist/remove` page, whose button (never the link alone) posts
  `/remove`. Expected refusals resolve `{ error }` instead of throwing.
  `landing-waitlist.services.ts` wires it into the landing.
- `handle-availability.services.ts`: a visitor before sign-up probes
  `/public-nickname-availability` with a Turnstile-backed proof (one solve per
  window, see the "Anonymous handle probe" section of
  [`backend/README.md`](../../../backend/README.md)). Once the API answers
  `turnstile_unconfigured` (no secret in production), the probe replays that
  refusal for the rest of the page without contacting Cloudflare or the API
  (`latchesPublicProbe` in `handle-probe.utils.ts`). A picker that serves both
  signed-in users and visitors (the onboarding handle field and its
  claim-time re-check) probes through `checkHandleAvailability`, which takes
  the public probe with no session (`handleProbeRoute`) and the session probe
  otherwise; the handle editor and the post-sign-in drain stay on the session
  probe, the authoritative re-check.
- `leaderboard.services.ts` / `menagerie.services.ts`: the API ranks from
  settled history, never `points` (see
  [`PRODUCT.md`](../PRODUCT.md#global-leaderboard-qualify-gate--confidence-adjusted-ranking)).
- The profile's server-derived fields (`DERIVED_PROFILE_FIELDS` in
  `profile.constants.ts`: calls, accuracy, P&L, the trophy counters, points
  and level, unlocked achievements, the top-decile and sharpest-eye
  standings) and the Dash stats come from the API's own data on every read;
  the client never writes them. `LoaderMyStats` re-reads both while the app is
  open (and when the tab comes back) and copies only those fields onto the
  cached own profile, so the numbers move as markets settle.

### Markets and public engine reads

- `market.services.ts`: the series catalog, per-series reads, the order
  book (`/series/:id/orders`), settlement status, traded volumes and a market's activity (total volume and number of trades, `getMarketActivity`) ride the bridge (`/api/v1/engine/...`). The
  tradeable-now filter stands in for `only_unexpired` (no series carries a
  future start gate). On the market detail the order book fails open (an
  empty book, priced as unknown) so a failed book read never blanks the
  page. A market order walks the book with `fresh: true`, which the API
  honours for a session only.
- `landing.services.ts`: the signed-out landing reads everything it shows from `GET /api/v1/landing` (`getLanding`), which the API serves whole from memory: the open series, their books trimmed to what prices them, volumes, tags, translations in the visitor's locale chain and a week of candles. Only the lead's month chart and a history the read does not hold are read on their own.
- `market-tags.services.ts`: the catalog-wide tag and metadata projections
  read `GET /api/v1/markets/metadata` (public).
- `market-metadata.services.ts` / `market-translation.services.ts`: reads and
  curator-gated upserts; the API already speaks the app's camelCase shapes.
- `resolution.services.ts`: `getSettledSeriesIds` fails open to the empty set
  so one engine error never blanks every market list.

### Engine account operations and the custodial wallet

- `order.services.ts`: `placeOrder` submits limit orders via
  `/engine/orders/limit` and walks the book with `/engine/orders/market`; the
  book read inside the walk is the public anonymous on-chain query, with the
  caller's own resting orders excluded by id from the session-gated own-orders
  read. Order refusals arrive as a 4xx with a stable code (table in
  [`backend/README.md`](../../../backend/README.md#order-rejections));
  `orderRejectionMessage` in `canisters/clearing.errors.ts` maps each code to
  a `trade.error.*` key. A new code goes in the API table and in
  `ORDER_REJECTION_KEYS`; the shared-drift suite fails until both agree.
- `position.services.ts` / `trade.services.ts`: positions and the user's own
  trade history read `/engine/positions` and `/engine/trade-history`, scoped
  to the visible market catalog.
- `collateral.services.ts`: deposits post to `/engine/collateral/deposit`
  (the API approves and deposits from the custodial identity; the clearing
  `asset_id` resolves client-side from the public catalog). The playground
  VXP auto-sweep reads its amount through `getSweepableVxpAmount()`, the
  custodial balance less two public ledger fees. Account state reads
  `/engine/account?domain=<variant>`, delivered as the `certified: true`
  pass.
- `wallet.services.ts`: `/wallet/balances` keyed back to the app's token ids
  by symbol (an asset whose read fails is left out, never reported as zero;
  `LoaderBalances` keeps the last known balance), and the receive address
  `/wallet/deposit-address/ic`.
- `send.services.ts` `sendToken`: a self-custody withdrawal request
  (`POST /wallet/withdrawals`). The idempotency key belongs to the send
  (asset, amount, destination): the Wallet page keeps it with
  `send.utils.ts` `pendingSendFor`, and `pendingSendAfterError` keeps it only
  while the outcome is unknown (network failure, timeout, 408, 5xx). The Send
  tab offers only assets `withdrawable` on `/wallet/assets`.
- `transaction-history.services.ts`: `loadVxpLedgerHistory` returns
  `undefined` (the index keys history by principal and the API exposes no
  custodial transfer feed yet), so `/dash/transactions` shows its unavailable
  state.

### Leagues, battles, worlds and tournaments

- Everything rides `/api/v1/leagues`, `/api/v1/battles`, `/api/v1/worlds` and
  `/api/v1/tournaments`. The invite code is minted server-side (the returned
  league carries it); battle ids are uuids.
- `loadLeaguesByIds` hydrates the league directory from the caller's own list
  reads, because no public by-id league read exists; an id outside them falls
  back to the shortened-id render.
- League cover images: `storage.services.ts` posts the client-downscaled
  bytes as multipart to `/leagues/:id/image`, which stamps the serving URL on
  the league row.
- Lazy triggers: founder-award settlement (Leagues page), the tournament draw
  and round resolution (Tournament page) and the Worlds podium claim (Worlds
  page) still fire on page mount. The API also runs them from its worker;
  they are idempotent server-side, so whichever side gets there first wins.
- `getLeagueStandings` (`standings.services.ts`) returns an empty result: the
  bridge leaderboard has no member filter. Member-scoped standings slices
  render their empty states until a member-filtered read exists.

### VXP, referrals, school, account lifecycle and activities

- Awards fire inside the matching API routes from server-side truth: the
  activity POST runs the trade triggers (onboarding call-count milestones,
  referral settlement, Flow volume milestones, achievements the engine
  history proves); the Flow swipe POST is only the daily counter and the
  overtime mint; the profile PUT carries only the registration grant. So
  `logActivity` posting a trade is all the trade awards need (see
  [`economy.md`](../economy.md#caps-and-gates-the-anti-farming-spine)).
- `referral.services.ts`: the code is assigned server-side on first read;
  error reasons are rethrown as the Error message so the onboarding drain's
  terminal-reason matching stays shared.
- `school-verification.services.ts` and `worlds.services.ts` writes run under
  a 15s hang guard.
- `account.services.ts`: delete pre-flight, delete (with league
  resolutions), recover, hibernate, resume; the flow's closing sign-out goes
  through `identity.services.ts` `signOut`.
- `challenge.services.ts`: challenge links (`/api/v1/challenges`).

## Guardrails

- Components and stores never call `client.ts`; the seam lives in services.
  The identity layer is the sanctioned exception (`Authn.svelte`,
  `SignInProviderStack.svelte`, `api-client/session.ts`).
- Analytics event payloads stay behavioural and pseudonymous; the server
  stamps time and identity.
- Constants mirrored between `src/` and `backend/` (locales, market taxonomy,
  analytics taxonomy, VXP tunables, vendored engine declarations, custody
  asset seeds) are pinned by the drift suite in `backend/tests/shared-drift/`;
  see "Mirrored constants" in [`backend/README.md`](../../../backend/README.md).
  Keep both sides in the same PR.
