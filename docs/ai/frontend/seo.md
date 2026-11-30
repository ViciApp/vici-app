# SEO / crawler surface

> **Status:** vici.app ships the web image in `coming-soon` mode (`WEB_MODE`
> in `fly.web.toml`): one static `noindex` page, no app shell, so none of the
> heads below reach search from there until it ships the `app` mode.

> Higher up the chain: [`README.md`](./README.md) → [`docs/ai/`](../README.md).

The app is a static SPA (`adapter-static`, `ssr = false`), with two shells
from one template: `/` is prerendered to `index.html` (the landing's route
modules preloaded), and every other URL gets the `200.html` fallback. Both
carry the same head, so what a crawler or a chat app's link preview reads is
that head. vici.app has no
per-market pages and no sitemap: [`static/robots.txt`](../../../static/robots.txt)
allows everything and names no sitemap. A sitemap is added together with
whatever emits it, in the web image build, and only then named in
`robots.txt`.

## The shell head

[`src/app.html`](../../../src/app.html) names the site's origin,
`https://vici.app`, once per tag that carries an address: the canonical link,
`og:url`, the image tags and the JSON-LD `Organization` + `WebSite` `@graph`.
Its title, description and link-preview headline and image are a generic
fallback: their real values live in TypeScript modules that `app.html`
cannot import, so the web image fills them in a build step:

- [`scripts/build/generate-shell-head.ts`](../../../scripts/build/generate-shell-head.ts)
  (`npm run seo:shell-head`) runs in [`Dockerfile.web`](../../../Dockerfile.web)
  right after `npm run build` and rewrites both shells (`build/index.html`
  and `build/200.html`) in place: title
  and description (the English `seo.landing.*` catalog entries), the
  link-preview headline and image (`LANDING_SHARE_TITLE`,
  `LANDING_SHARE_IMAGE_*` in
  [`landing-page.constants.ts`](../../../src/lib/constants/landing-page.constants.ts),
  the 1200×630 card at `static/branding/landing-share.jpg`).
- The rewrite itself is the pure `rewriteShellHead` in
  [`shell-head.utils.ts`](../../../src/lib/utils/shell-head.utils.ts). It
  builds the absolute image address on the origin of the shell's canonical
  link, so the origin is written in `app.html` only. The canonical link and
  every tag it rewrites must match exactly once, or it throws and the image
  build fails. Never write literal head-tag markup into the JSON-LD block or
  a comment: a second match fails the build.
- Copying the catalog strings or the share-card constants into `app.html`
  instead would give them a second home; the backend's challenge-link head
  ([`challenge-head.ts`](../../../backend/src/social/challenge-head.ts)) reads
  the same card, pinned to the app constants by the shared-drift suite.
- The web image serves one shell for every address, so this head is the
  landing page's everywhere: a link to any vici.app page previews as the
  landing card. A local `npm run build` skips the step and keeps the generic
  fallback.

A link preview is read without running the app, so a page's
`<svelte:head>` never reaches it: change the shell, not the page.

The phrase **"prediction market"** lives only in this crawler-facing layer
(`<title>`, meta description, JSON-LD), never in the rendered UI, which keeps
saying "Social Markets".

## Unlinked pages

`/team`, the team's sign-in while sign-in on vici.app is team-only, is meant
to stay out of search: no page links to it, a sitemap must never name it,
and the page sets `<meta name="robots" content="noindex, nofollow">` in its
`<svelte:head>`.
That tag only reaches a crawler that runs the app, which is enough for a page
nothing links to; never add the path to `static/robots.txt`, which would
publish it. A new unlinked page follows the same three rules.

## Runtime head include for challenge links

A challenge link (`/c/<id>`) is created at runtime, so no deploy step can write its head. The web image fills it per request instead, through an nginx server-side include (SSI):

- [`src/app.html`](../../../src/app.html) keeps every link-preview tag (title, description, canonical, `og:*`, `twitter:*`) together inside an SSI block named `generic_preview`, followed by an include of `/__challenge_head/$challenge_id` that names the block as its stub. SSI directives are HTML comments, so wherever SSI is off (every other path, local dev) the shell reads as before. New preview tags go inside the block, and moving one out of it would leak the generic tag into every challenge preview.
- [`nginx.web.conf`](../../../nginx.web.conf) turns SSI on only in the `/c/<id>` location (the id pattern of [`challenge.constants.ts`](../../../src/lib/constants/challenge.constants.ts), case-insensitive), which serves the shell with `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`. The include goes to an `internal` location that proxies `GET /api/v1/challenges/:id/head` on the API ([`backend/README.md`](../../../backend/README.md)) with sub-second timeouts and a 60 second micro-cache per id, without the visitor's headers. The API origin and the DNS resolver are filled into the config when the container starts (`CHALLENGE_HEAD_UPSTREAM` in [`Dockerfile.web`](../../../Dockerfile.web), the public `https://api.vici.app`).
- **Failure mode:** a timeout, a 404 (unknown, revoked or hidden link), any other error, or a visitor past the per-client `limit_req` budget gets the generic block: the page always loads, only the preview degrades.
- The fragment ([`challenge-head.ts`](../../../backend/src/social/challenge-head.ts)) is English, built from a fixed template with every value escaped, carries `robots: noindex, nofollow`, and always uses the landing's generic share card (`landing-share.jpg` on the app origin); the shared-drift suite pins the card and the nginx id pattern to the app constants.
- `/c/` is deliberately not in `robots.txt`: a preview crawler that honours it would fetch nothing. The header and the meta tag keep the pages out of search instead.
- Smoke check (Playwright does not run nginx): build the image from `Dockerfile.web`, run it with `CHALLENGE_HEAD_UPSTREAM` pointing at a stub, and check the fragment on `/c/<id>`, the generic head on a stub 404, 500 or timeout, that `/` is byte-identical to `build/index.html`, and that `/flow` (the `200.html` fallback) is never cached.

## Slugged share links

`#lib/utils/market-slug.utils` is the single source of the `/m/{param}`
shape: `slugifyMarketTitle` (EN registry title → `will-brazil-beat-norway`)
and `marketShareParam` (`slug~id8`). The 8-hex id suffix pins the market:
registry titles are immutable but not collision-proof after normalization,
and whoever builds a link has only the one market in hand. `marketShareUrl`
is the one share link (`/m/{slug~id8}?ref=<code>`), used by every share
surface (the landing's Markets, the Flow `SharePopover`,
`MarketDetailShareButton`), and it is built from the **on-chain EN title,
never `displayTitle`**, so a link reads the same for everyone. The `/m/[id]`
route waits for the auth handshake. A signed-out visitor goes to the landing
with the market as the deck's lead card (`/?m={param}`, the query string
kept); the landing resolves the param itself and opens its Markets view when
it names nothing. A signed-in session resolves the param
(`resolveMarketShareSeriesId`: the `marketShareIdPrefix` of either form
matched against the catalog) and opens the detail page; unresolvable params
land on the markets board. `/?m=` is an alias: a signed-in session opening it
is handed to `/m/`.

A crawler that runs the page's script follows the same signed-out redirect to
the landing; one that does not reads the landing's shell head.

## The signed-out call to action on a market page

A signed-out visitor landing on a market detail page (`/markets/[id]`)
can't predict there: direct trading is build-flag-off
(`MARKET_DETAIL_DIRECT_TRADE_ENABLED`) and predictions are placed in Flow,
which needs an account. So a **live** market closes with "Claim your
@handle" (`onTryFlow`), which opens the landing on that market with the claim
capsule open (`landingHref({ market, claim: true })`). Signed-in members see
"Make a call". Search traffic joins the same funnel as every other
signed-out visitor.
