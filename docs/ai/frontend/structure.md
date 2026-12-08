# Frontend Structure & Naming

The folder taxonomy is **closed**: do not add new top-level folders under
`src/lib/` (or `src/`) without explicit user approval. Place new code in
the folder that already owns the concern.

## Top level (`src/`)

```
src/
├── app.css                 Tailwind theme + design tokens (primary, background, card, …)
├── app.d.ts                Ambient SvelteKit types
├── app.html                HTML shell
├── custom-events.d.ts      Ambient custom-event types for Svelte
├── hooks.server.ts         Fills the HTML shell at render (the landing's title cover script)
├── landing.css             Unscoped shared primitives (`.flow-card`, `.btn`, `.tag`, …), imported by app.css
│
├── routes/                 SvelteKit file-based routing, one folder per URL
│   ├── (app)/              App shell group: +layout.svelte mounts navs, loaders, hosts
│   │   ├── +layout.svelte
│   │   └── admin/ app/ arena/ calibration/ dash/ flow/ info/ markets/
│   │       notifications/ portfolio/ profile/ settings/ wallet/
│   ├── claim/ signin/ signup/                        Public pages
│   ├── about/ welcome/                               Earlier marketing URLs: redirect to `/`
│   ├── i/[code]/ join/[code]/ league/[code]/ m/[id]/ Invite / share links
│   ├── auth/callback/google/                         OAuth callback flow
│   ├── +layout.svelte
│   ├── +layout.ts
│   └── +page.svelte        Root landing gate (signed in → /flow, else LandingPage)
│
├── lib/                    Application code (cross-route)
│   ├── components/         UI grouped by feature (see below)
│   ├── services/           Side-effectful orchestration (`*.services.ts`)
│   ├── canisters/          Engine error mapping (`clearing.errors.ts`)
│   ├── stores/             Writable / readable Svelte stores (`*.store.ts`)
│   ├── derived/            Derived stores (`*.derived.ts`)
│   ├── schema/             Zod schemas (`*.schema.ts`)
│   ├── validation/         Validation helpers (assertions, parsers)
│   ├── enums/              Plain TS enums (UserRole, Permission, …)
│   ├── types/              TS interfaces / types
│   ├── constants/          Static config / lookup tables / routes / canister IDs
│   ├── utils/              Pure helpers: no I/O, no DOM
│   ├── actions/            Svelte `use:` actions (e.g. click-outside)
│   ├── assets/             Bundled assets imported by code: flags/ behind COUNTRY_FLAGS,
│   │                       fonts/, landing/ footage and portraits (see below)
│   ├── env/                Runtime env types
│   └── api-client/         The HTTP API client: typed /api/v1 wrappers, the
│                           candid wire mappers and the cookie-session store
│                           (see api-client.md)
│
├── service-worker/         Navigation fallback and build-asset cache (see its header)
└── tests/                  Unit tests mirroring src/ (see testing.md)
```

The engine bindings live outside `src/`, in `declarations/` at the repo
root, shared with the API (generated, DO NOT hand-edit). The app imports
only their types, through `#declarations`.

### Bundled assets, not `static/`

A file the code or the CSS points at (a font, a still, a clip, a portrait)
lives under `src/lib/assets/` and is imported: `import url from
'#lib/assets/<path>?url'` in TS, a path relative to the stylesheet in CSS.
The build then serves it under `/_app/immutable/assets/` with a hash of its
bytes in the name, which nginx caches for a year (`nginx.web.conf`): a
returning visitor never downloads it again, and a changed file gets a new
name, so nobody keeps the old one. `static/` keeps only the files whose
public address is fixed by something outside the code (`favicon.png`,
`robots.txt`, `manifest.webmanifest`, verification files, images other
sites link to, such as the link-preview images); nginx sends them with no
`Cache-Control`, so a browser revalidates them, and every deploy gives them
a new `ETag`. The market covers still under `static/markets/` predate this
rule and move to `src/lib/assets/` when next touched.

- Import each file by its name (no `import.meta.glob` in a module a spec
  imports): `npm test` and the Playwright specs run on Node, where a hook
  (`src/tests/setup/asset-url.hooks.mjs`, registered by `npm test` and by
  `playwright.config.ts`) gives a `?url` import the file's path from the
  repository root, as the dev server does.
- A URL only the build knows that the app shell needs (the font
  preloads) is put into `src/app.html` by `src/hooks.server.ts`.
- A video asks for its file in byte ranges, and WebKit keeps no partial
  (206) response in its HTTP cache, so Safari would download every clip
  again on every visit. The service worker answers a ranged request for a
  bundled file itself: it downloads the whole file once, serves every range
  from that one download while it arrives, keeps it in the `vici-media`
  cache, which survives deploys, and slices later ranges from there. On
  activate it drops any file the new build no longer lists, so the cache
  never holds more than the current footage. The range logic is
  `#lib/utils/byte-range.utils.ts`.

### Components: feature folders today

`src/lib/components/` is split by feature. Look here before creating a new
top-level group:

- `admin/`: admin console surfaces.
- `arena/`: Arena surface: social-graph UI (relations, comments, discussion).
- `artwork/`: generative visual primitives shared across features
  (e.g. `FlowArtFrame`: per-category SVG marks rendered by
  `#lib/utils/flow-art.utils.ts`). Parallel to `characters/`.
- `authn/`: authentication / Internet Identity / OAuth flows.
- `authz/`: authorization (role gating, guards rendering).
- `characters/`: character SVGs (Vici, Oracle, Trickster, Flame).
- `claim/`: legacy-to-new-app migration banners.
- `dash/`: Dashboard surfaces.
- `dev/`: dev-build-only tooling (`TweaksPanel`).
- `icons/`: bespoke icons not covered by `@lucide/svelte`.
- `layout/`: app chrome (`ScreenHeader`, `DesktopAppNav`, `MobileNav`).
- `landing/`: the signed-out landing's pieces (`LandingNav`, `LandingDeck`, `LandingMarkets`, `LandingFooter`, …).
- `leagues/`: leagues, battles and the affiliation picker.
- `loaders/`: loader shells and the `LoaderXxx` cache fillers mounted by `Loaders`.
- `market/`: prediction-market UI (filters, cards, detail, order book, …).
- `menagerie/`: the achievement trophy layer.
- `onboarding/`: first-run / profile onboarding flows.
- `pages/`: page-level shells composed inside specific routes.
- `portfolio/`: user portfolio surfaces (positions, balances).
- `profile/`: user profile (own + public).
- `pwa/`: Add-to-Home-Screen install sheet.
- `saved-markets/`: the market bookmark toggle.
- `settings/`: settings screen row primitives (`SetRow`, `SetToggle`, …).
- `ui/`: app-local UI primitives (see
  [`reusability.md`](./reusability.md#ui-primitives-libcomponentsui)).
- `wallet/`: collateral / token / send-receive UI.
- `worlds/`: Worlds (school / country) battle cards and prompts.

Add a new `components/<feature>/` folder only if the concern doesn't fit
any of the above. Surface the question in the PR description.

## Naming conventions

These are **strict**. ESLint / `svelte-check` do not enforce all of them,
so agents must.

### File suffixes

| Suffix               | Meaning                                                    | Example                                        |
| -------------------- | ---------------------------------------------------------- | ---------------------------------------------- |
| `*.svelte`           | Component (PascalCase filename)                            | `FlowCard.svelte`, `SignInActions.svelte`      |
| `*.svelte.ts`        | Module that uses Svelte 5 runes outside a component        | _(rare today; introduce as needed)_            |
| `*.services.ts`      | Side-effectful module (calls APIs, mutates stores, toasts) | `market.services.ts`, `collateral.services.ts` |
| `*.store.ts`         | Writable / readable Svelte store factory                   | `markets.store.ts`, `user.store.ts`            |
| `*.derived.ts`       | Derived Svelte store                                       | `markets.derived.ts`                           |
| `*.schema.ts`        | Zod schema                                                 | `profile.schema.ts`                            |
| `*.utils.ts`         | Pure helpers: no I/O, no side effects, no DOM access       | `format.utils.ts`, `market.utils.ts`           |
| `*.constants.ts`     | Compile-time constants, enums, lookup tables               | `app.constants.ts`, `locale.constants.ts`      |
| `*.ts` (in `types/`) | Interfaces / types                                         | `market.ts`, `profile.ts`                      |
| `*.ts` (in `enums/`) | Plain TS enums                                             | `user.ts` (`UserRole`), `permission.ts`        |

### Casing

| Thing                    | Style                         | Example                               |
| ------------------------ | ----------------------------- | ------------------------------------- |
| `.svelte` filename       | `PascalCase`                  | `FlowCard.svelte`                     |
| `.ts` filename           | `kebab-case`                  | `market-price-history.utils.ts`       |
| Folder                   | `kebab-case` (or single word) | `market/`, `wallet/`, `address-book/` |
| Component name           | `PascalCase`                  | `FlowCard`                            |
| TS type / interface      | `PascalCase`                  | `MarketSummary`                       |
| Function / variable      | `camelCase`                   | `formatBalance`                       |
| Constant export          | `SCREAMING_SNAKE`             | `VICI_ENGINE_ID`                      |
| Test ID / data attribute | `kebab-case`                  | `data-tid="market-card"`              |

### Time variables: `_ms` / `_ns`

Time values must carry their unit in the variable name:

- **`_ms`**: milliseconds. Default for business logic
  (`marketExpiry_ms`, `createdAt_ms`).
- **`_ns`**: nanoseconds. Use when the value crosses an IC protocol
  boundary or an idempotency key (`requestId_ns`, `submittedAt_ns`).

Convert with `MILLISECOND_IN_NANOSECONDS` from
`#lib/constants/time.constants` (divide nanoseconds by it, as
`market.utils.ts` does), and name a helper after the unit it takes, so
the caller sees which one to pass (`formatRelativeAgoFromNs` in
`format.utils.ts`).

### Terminology: "prediction", never "bet"

Use **"prediction"** in code identifiers, comments, and any user-visible
copy. The exception is when calling external libraries that already use
the word "bet"; wrap the boundary so it doesn't leak into Vici code.

The ban covers the whole betting lexicon in **every** locale, not just the
word "bet". The words that replace it, approved for the whole app:

| Betting word              | Prediction word                                            |
| ------------------------- | ---------------------------------------------------------- |
| bet, wager                | call (make a call, predict)                                |
| odds, quote               | chance ("55% chance"); price when it is the market price   |
| stake (the amount)        | call size; as a verb, "uses N VXP"                         |
| staked, at stake, in play | open ("in N open calls", "VXP in open calls")              |
| payout, win (VXP)         | "earns N VXP if right"; a wrong call loses the VXP it used |

Each locale reuses the word it already has for a call (`previsione`,
`prédiction`, `Vorhersage`, `predicción`, `previsão`, `预测`). No
multipliers. Winning a battle, a match or a round is not a payout and
stays.

`npm run check:i18n` rejects the lexicon in every catalog value:
`BETTING_TERMS` in
[`scripts/check-locale-catalogs.mjs`](../../../scripts/check-locale-catalogs.mjs)
is the only list of the banned words, per locale, with the false
positives it steps around (mail, "Mise à jour", `{placeholder}` names).
Extend it there, never here. The legal texts in
`legal-docs.constants.ts` name gambling to rule it out; they are not
catalog copy, the check never reaches them, and they are never reworded.

### Imports: aliases only

The local rule `local-rules/no-relative-imports` is **`error`** under
`src/**`. Import through the subpath imports declared in
[`package.json`](../../../package.json) `imports` (SvelteKit 3 deprecates
`config.alias`, and there is no `svelte.config.js`). Paths under them need
the file extension (`.ts`, `.svelte`; `.d.ts` for type-only imports of
generated bindings that have no runtime file). Bare `#declarations` is the
one extensionless import: `package.json` maps it straight to
`declarations/index.ts`:

| Import          | Path           |
| --------------- | -------------- |
| `#lib`          | `src/lib`      |
| `#declarations` | `declarations` |
| `#root`         | repo root      |

```ts
import { localeStore } from '#lib/stores/locale.store.ts';
import type { Market } from '#lib/types/market.ts';
import { ZERO } from '#lib/constants/app.constants.ts';
import { t } from '#lib/utils/i18n.utils.ts';
import type { _SERVICE as ClearingService } from '#declarations/clearing/clearing.d.ts';
```

### Forbidden imports / patterns

- Relative imports across folders (`../../...`) under `src/**` (eslint
  `local-rules/no-relative-imports`).
- Hand-edits to `declarations/**` (regenerate via `npm run did`).
- `0n` literal: use `ZERO` from `#lib/constants/app.constants.ts` (eslint).
- `return undefined;`: bare `return;` for early exits, or comment-explain
  in `catch` blocks (eslint).
- Direct comparisons against `null`/`undefined` (`x === null`,
  `x !== undefined`, loose `== null`, …): use `isNullish` / `nonNullish`
  from `@dfinity/utils` (eslint).
- Hardcoded user-visible strings in `.svelte` templates: route through
  `t({ locale: $localeStore, key })` from `#lib/utils/i18n.utils.ts`. The
  ESLint rule `local-rules/no-bare-svelte-text` flags this in components
  that already import `i18n.utils`. See [`i18n.md`](./i18n.md).
- **Dynamic `import()` of internal (`#lib/**`) modules: avoid it.** The
  codebase has one deliberate exception: the per-locale catalog loader in
  [`i18n.utils.ts`](../../../src/lib/utils/i18n.utils.ts) imports on demand
  the non-English catalogs in the selected locale's fallback chain (a
  partial `es-MX` also loads `es`), so a first visit downloads only those. That is a structural split, not a workaround; new dynamic
  imports are not welcome. Dynamic import was
  previously used to paper over circular dependencies; that is the wrong
  fix. **Circular references are solved by extraction, not by deferring the
  import to runtime:** a cycle means a shared symbol lives in the wrong
  module, so pull it into its own small, scoped module that both sides
  import statically. Worked example: the read-only relation queries were
  split into
  [`relation-queries.services.ts`](../../../src/lib/services/relation-queries.services.ts),
  away from the mutation layer in `relation.services.ts`, so
  `group.services` and `relation.services` no longer form a cycle. If you
  hit a circular dependency, split the module; do not reach for `await import()`. (This is a hard project preference; keep modules small
  and single-purpose rather than gigantic ones that import each other.)

## Where to put new files (decision tree)

1. **Is it a new screen?** Add a route folder under `src/routes/(app)/<path>/`
   (or `src/routes/<path>/` for a public page) whose `+page.svelte` is a thin
   shell rendering one page component from `src/lib/components/pages/`. The
   screen's UI lives in that page component and feature folders, not in the
   route file.
2. **Is it a generic UI primitive (Button, Card, Modal, Tooltip)?** → look
   in `#lib/components/ui/` first; only add a new primitive if neither it
   nor an existing component covers it.
3. **Is it specific to a feature (market, wallet, arena, admin, …)?** →
   `#lib/components/<feature>/<Name>.svelte`.
4. **Is it a side-effectful operation?** → `*.services.ts` under
   `#lib/services/`.
5. **Is it a canister read?** → it belongs on the API, which serves every
   engine and ledger read: add a route in `backend/` and a call in
   `#lib/api-client/client.ts`. The browser holds no agent.
6. **Is it a pure helper?** → `*.utils.ts` under `#lib/utils/`.
7. **Is it a constant / enum / lookup table?** → `*.constants.ts` in
   `#lib/constants/`, or a TS enum in `#lib/enums/` if it's a closed set
   of named values used as a discriminator.
8. **Is it a Svelte store?** → `*.store.ts` under `#lib/stores/`.
9. **Is it a derived store?** → `*.derived.ts` under `#lib/derived/`.
10. **Is it a Zod schema for an external boundary?** → `*.schema.ts` under
    `#lib/schema/`.
11. **Is it generated?** → don't create it by hand. Run the generator.
12. **None of the above?** → ask. Don't invent a folder.
