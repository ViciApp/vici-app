# App Design

Working roadmap and rule book for the SvelteKit app's design. This
page is the single source of truth for which surfaces / tokens /
assets exist, which still need work, and the behavioural rules that
govern Flow Mode (§7). Tick rows off as PRs land.

> **Conventions**: any agent or contributor working on the design
> must respect both:
>
> 1. Any commit that adjusts a design surface must update at least
>    one row here in the same commit. When a row reaches "✅ Done"
>    it stays in the table for traceability; it's not deleted.
> 2. **Never reference temporary or external design source materials**
>    (folder names, spec exports, file names, or section numbers
>    from those files) anywhere in the repo (code, comments, commit
>    messages, PR bodies). Temporary scratch is temporary; the
>    product reflects **the** design. When a code comment needs to
>    cite a rule, point at this file (`docs/ai/frontend/design.md`)
>    for surface / Flow / component rules, or
>    [`brand.md`](./brand.md) for brand / voice / palette / type /
>    iconography rules, never at the off-repo brand book by name.
>    Don't qualify the design as "new", "old", "redesigned", or
>    "previous"; there is only one.

The companion guidance lives in:

- [`brand.md`](./brand.md): palette, typography triad, landing display
  face, voice & tone, iconography, character cast, copy patterns. The
  brand book lives there; this file is the surface roster.
- [`reusability.md`](./reusability.md): extend existing components before
  adding new ones.
- [`stack-and-patterns.md`](./stack-and-patterns.md): Tailwind v4 token
  rules (no `[var(--token)]` arbitrary values; tokens flow through
  `@theme` in [`src/app.css`](../../../src/app.css)).
- [`a11y.md`](./a11y.md): `aria-hidden` on decorative icons, labelled
  inputs, real buttons.

---

## 1. Tokens

The brand palette is already exposed through Tailwind v4 `@theme` in
[`src/app.css`](../../../src/app.css). Most named colours, the laurel
ramp, the YES/NO/HOLD signals, the parchment / ink scale, and the
easing curve are present. Outstanding items:

| Token                                                                                                                                                                                                                                                                                                                                                                                     | App status  | Action                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--shadow-toast`, `--shadow-card`, `--shadow-card-light`                                                                                                                                                                                                                                                                                                                                  | ✅ Done     | Exposed in `@theme`. `Notifications.svelte` uses `shadow-toast`. `Card.svelte` default variant uses `shadow-card`, which resolves to `--inset-hi` in dark and `--shadow-card-light` in light.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--font-data`                                                                                                                                                                                                                                                                                                                                                                             | ✅ Done     | Data role: the text face, tabular figures (`.num`, `font-data`); mono is code only (`.code`). See [`brand.md` § 5.1](./brand.md#51-families-and-roles).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--ticker-h: 32px`                                                                                                                                                                                                                                                                                                                                                                        | ✅ Done     | Declared in `:root`; nothing reads it today.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Peach theme tokens                                                                                                                                                                                                                                                                                                                                                                        | ✅ Done     | `[data-theme='peach']` defines the warm blush canvas, warm dark foreground, and deeper laurel accent swap.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Landing palette (`--landing-ground`, `--landing-pane`, `--landing-raised`, `--landing-text`, `--landing-yes`, `--landing-no`, `--landing-accent`, `--landing-accent-hi`, `--landing-art`, `--landing-scrim`, `--landing-face`) and film surface (`--film-bg`, `--film-back`, `--film-fg`, `--film-yes`, `--film-no`, `--film-yes-deep`, `--film-no-deep`, `--film-glass`, `--film-white`) | ✅ Done     | The landing's one palette, dark under every theme: two near-blacks (`#0A0908` ground, `#181614` pane) and a raised step, one off-white, the Yes / No pair, and one accent (`#F0C14B`, hover `#F6D067`) for the sign-up action, its focus ring, link hover, the copied share button and the result sweep. Colour means Yes, No, Live or the sign-up action and nothing else: decorative text (a card's category, the crowd line, a sheet's eyebrow, the challenger's handle) is the off-white, and every face (portrait ring, letter disc) is the neutral `--landing-face`. The film tokens are aliases of it for the deck's footage cards. The `.landing-palette` class in `app.css`, on the landing root and on the sheets and the claim capsule, maps the app tokens a surface and its shared pieces read (`--ink*`, `--parchment`, `--yes`, `--no`, `--laurel`, the theme aliases) onto it. The landing has one ease-out, `LANDING_EASE_OUT` in `landing-page.constants.ts`, set as `--lp-out` on the landing root: its styles read the variable, its Web Animations the constant. |
| `--live`                                                                                                                                                                                                                                                                                                                                                                                  | ✅ Done     | The Live colour, a pink-red hue (`oklch(0.7 0.22 352)`) apart from the No red, so red only ever means No. The Live indicator is a white dot whose ring in this colour pulses outwards every two seconds (the global `.landing-live-pulse` class; a steady ring with reduced motion, a grey dot once the event has ended); the word "Live" and the tiles' frames are neutral. Inside an open room it also marks the clock and the event marks, and a Moment has a white frame with the same pulse.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Named oversize type (`--t-88`, `--t-128`)                                                                                                                                                                                                                                                                                                                                                 | ✅ Done     | Available for hand-tuned editorial moments via `var(--t-88)` etc.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--font-headline`                                                                                                                                                                                                                                                                                                                                                                         | ✅ Done     | Headline face: Bricolage Grotesque for every heading, app and landing (`h1`..`h6` base rule, `font-headline`). Preloaded. See [`brand.md` § 5.2](./brand.md#52-headline-face).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Z-index scale (`--z-overlay`, `--z-modal`, `--z-dropdown`, `--z-toast`, `--z-tooltip`)                                                                                                                                                                                                                                                                                                    | ❓ Implicit | Audit existing modals / popovers; if z-index is inlined per-component, extract to `@theme` once during a primitive pass.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

Three large-radius / edge-spacing surfaces sit just off the standard
scale and are named for the surface they belong to, so call-sites read
the intent rather than a bare literal: `--radius-frame` (18px, elevated
framed surfaces, e.g. the swipeable onboarding card), `--radius-nav`
(28px, the floating bottom-nav pill shell only), and `--spacing-edge`
(20px, the screen-edge horizontal gutter, owned by `ScreenHeader`).
`--text-micro` (10px) is the hard type-size floor for dense data labels:
nothing renders smaller. `--r-xl` is a back-compat alias of
`--radius-frame`.

For spacing, sizing, radii, and most typography use Tailwind v4 utilities
(`p-*`, `gap-*`, `text-*`, `tracking-*`, `leading-*`, `rounded-*`).
Utility classes already exposed in `src/app.css`: `.eyebrow`, `.small-label`,
`.serif-italic`, `.display`, `.display-num`, `.lede`, `.surface`,
`.surface-elevated`, `.hairline`, `.num`, `.code`. Add tokens or helpers to
`src/app.css` only when a real consumer needs one.

Card-system primitives in `src/app.css` (use these, don't re-style cards
per surface): `.card-surface` (self-contained tile, `--gap-card` stack,
12px radius, the Markets featured/trending carousel cards), `.card-inline`
(flush list row: transparent, hairline-top separator, used as a `<button>`
in the Markets list; the parent column owns the side padding and uses
`gap: 0`), and `.card-empty` (the **only** dashed-border surface in product;
pairs with `.c-eyebrow` / `.c-title` / `.c-body` for its type ramp).
`.title-action` is the "See all" affordance in the data face (its trailing `→`
is appended via `::after`, so pass an arrow-free label). Selection state on
`.chip.active` is parchment-on-elevated (`--bg-popover` / `--text-base` /
`--border-strong`); laurel is reserved as an identity accent, never a
filter/tab selection state.

**Small labels are sentence case.** Eyebrows, tags, chips, badges, pills,
"See all", sheet and row labels, toasts and section heads are set in the
body face at normal tracking, in the case the catalog writes them: the
first word capitalised, the rest lower case, except proper nouns and
acronyms (`VXP`, `FIFA World Cup`, and German nouns). The utilities
(`.eyebrow`, `.eyebrow-xs`, `.small-label`, `.tag`, `.c-eyebrow`,
`.t-eyebrow`, `.title-action`) and `Badge` carry no
`text-transform` and no letter-spacing, so no label needs an escape. Never
add `text-transform: uppercase`, the Tailwind `uppercase` / `tracking-wide*`
classes, wide `letter-spacing` or a display `.toUpperCase()` to a label,
and never write a catalog string in capitals. Only three things keep
capitals: the VICI wordmark (§ 2.1), the Yes / No / Pass stamps that land
on a swiped landing card (they are stamps), and machine strings a person
reads or types (invite, league and school codes), which keep their own
case and tracking.

Lower case reads smaller than capitals at the same size, so no small
label goes under 11px (`--t-11`): the dense ones (`.eyebrow-xs`, `.tag`,
`.t-eyebrow`, row and chip labels, `Badge` `xs` / `sm`) sit at 11px, a
standalone eyebrow at 12px. The share card (`share-card.utils`) follows
the same rule: every word comes from the viewer's catalog, and only the
wordmark is in capitals.

---

## 1.1 Themes

The app supports three themes through `data-theme` on `<html>`:

| Theme   | Canvas / register                     | Accent rule                                                                |
| ------- | ------------------------------------- | -------------------------------------------------------------------------- |
| `dark`  | Warm near-black, terminal / editorial | `--laurel`                                                                 |
| `light` | Parchment / ink                       | `--laurel`                                                                 |
| `peach` | Warm blush / coral-cream              | `--laurel-deep` (`#B68B1F`) for primary/accent so contrast holds on peach. |

The `peach` theme is **labelled "Coral"** in the UI (`ui.theme.peach`,
localized per locale). The `data-theme="peach"` value and the `Theme`
union keep the internal `peach` name; the rename is display-only.

Theme state lives in
[`src/lib/stores/theme.store.ts`](../../../src/lib/stores/theme.store.ts)
and persists to `localStorage` as `vici-theme`.

The canonical picker is
[`src/lib/components/ui/AppearancePicker.svelte`](../../../src/lib/components/ui/AppearancePicker.svelte).
It renders three swatch tiles as pressed buttons (`aria-pressed`) and
is currently mounted in the user menu and the dev-only Tweaks panel.
When the Settings surface lands, use the same component; do not create
a second picker.

Third-party marks keep their own colours in every theme (see §2).

---

## 2. Brand assets

This section is the in-repo source of truth for the VICI mark, palette,
and asset wiring. The rules below are mirrored from the upstream brand
book; when the two diverge, this file is the one that ships, and the
divergence is a bug to reconcile.

### 2.1 Logo rules

The wordmark is **type-set**, not custom letterforms: Hanken Grotesk
weight 700, ALL CAPS, `letter-spacing: 0.18em`. It travels as text,
which is why the in-product mark in
[`Logo.svelte`](../../../src/lib/components/layout/Logo.svelte) is a
`<span>` and not an SVG.

**Colour variants.** Only two:

| Variant   | Use on         | Token         | Hex       |
| --------- | -------------- | ------------- | --------- |
| Black     | Light surfaces | `--ink`       | `#0E0D0B` |
| Parchment | Dark surfaces  | `--parchment` | `#F2ECDC` |

Pure `#FFFFFF` and pure `#000000` are **not** used; the warm ink and
parchment are part of the brand. The in-product `Logo.svelte` resolves
this automatically via `text-foreground` (`--text-base`), which swaps
parchment → ink between dark and light themes.

**Monogram (V).** Use when the wordmark won't fit: below the `Logo`
`xs` step on screen, under 12 mm in print. Same colour rules as the
wordmark.

**App icon.** Encapsulated mark: gold V on an ink tile, 14 px corner
radius (proportional). **Laurel gold (`#E2B842`) is reserved for the
app-icon tile.** Do not apply it to the wordmark or monogram.

**Clear space & minimum size.**

- Clear space = the height of the **I** stem on all four sides.
- Minimum digital size: the `Logo` `xs` step (wordmark) · 16 px (monogram); see [`brand.md` § 3.3](./brand.md#33-six-application-surfaces).
- Minimum print height: 12 mm (wordmark) · 8 mm (monogram).

**Don't.**

- Don't italicize, skew, stretch, or rotate the mark.
- Don't apply gradients, glow, drop shadow, or bevel.
- Don't recolour outside Black or Parchment (laurel gold is app-icon-only).
- Don't lock up the mark with a tagline.
- Don't typeset the wordmark with a different font or tracking; Hanken
  Grotesk Bold + 0.18em or use the SVG/PNG files.

### 2.2 Asset wiring

| Asset             | App target                                                                                                                                                                                                               | Status                                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wordmark          | [`Logo.svelte`](../../../src/lib/components/layout/Logo.svelte) (type-set, live) · `static/branding/vici-wordmark-{black,parchment}.{svg,png}` (locked artwork for OG / partner / print use)                             | ✅ Done. Every DOM wordmark renders `Logo` (type-set per §2.1). The PNGs serve surfaces with no DOM font (share card, OG, email); the `<text>` SVGs are never an `<img>`.                           |
| Monogram          | `static/branding/vici-monogram-{black,parchment}.{svg,png}`                                                                                                                                                              | ✅ Done. Wrap in `IconViciMonogram.svelte` if a reusable in-product consumer appears (placements below the `Logo` `xs` step per §2.1).                                                              |
| App icon          | `static/branding/vici-favicon.svg` (favicon) · `vici-favicon-32.png` (legacy favicon) · `vici-favicon-192.png` (PWA / Android home-screen) · `vici-app-icon-{512,1024}.{svg,png}` (master) · `apple-touch-icon.png` 180² | ✅ Done. Wired in [`app.html`](../../../src/app.html) and [`manifest.webmanifest`](../../../static/manifest.webmanifest). Gold V on ink tile per §2.1; `apple-touch-icon.png` is derived from 512². |
| Signal icons      | `IconSignalYes` / `IconSignalNo` (not in the repo)                                                                                                                                                                       | Not built. Add the components when an in-product consumer appears.                                                                                                                                  |
| Streak-flame icon | [`StreakFlame`](../../../src/lib/components/characters/StreakFlame.svelte)                                                                                                                                               | ✅ Done. Distinct from `FlameChar.svelte` (the animated character).                                                                                                                                 |
| Grain texture     | `static/branding/grain.svg`                                                                                                                                                                                              | Static asset only; no in-product consumer today.                                                                                                                                                    |
| Laurel watermark  | `static/branding/laurel-watermark.svg`                                                                                                                                                                                   | ✅ Done.                                                                                                                                                                                            |

When adding bespoke icons, register them in
[`reusability.md`](./reusability.md) so the next agent finds them.

Third-party marks keep their own brand colours. Do not recolour the
Internet Computer mark, Google mark, or future Apple mark with VICI
theme tokens. They may sit inside VICI surfaces, but the
SVG paths / fills remain brand-owned.

---

## 3. Characters

Already implemented. **No work needed.**

| Character                                                 | App equivalent                                                                                                                                                                          | Status  |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Vici (4 moods)                                            | [`src/lib/components/characters/ViciChar.svelte`](../../../src/lib/components/characters/ViciChar.svelte)                                                                               | ✅ Done |
| Oracle                                                    | [`OracleChar.svelte`](../../../src/lib/components/characters/OracleChar.svelte)                                                                                                         | ✅ Done |
| Trickster (± lightning)                                   | [`TricksterChar.svelte`](../../../src/lib/components/characters/TricksterChar.svelte)                                                                                                   | ✅ Done |
| Flame (5 stages: spark → ember → flame → blaze → inferno) | [`FlameChar.svelte`](../../../src/lib/components/characters/FlameChar.svelte) + [`streak.utils.ts`](../../../src/lib/utils/streak.utils.ts)                                             | ✅ Done |
| Companion message UX                                      | [`Companion.svelte`](../../../src/lib/components/ui/Companion.svelte) + `CompanionOverlay.svelte` + `companion.store`                                                                   | ✅ Done |
| Character idle animations                                 | Registered globally in [`src/app.css`](../../../src/app.css) (`char-bob`, `char-blink`, `char-pulse`, `char-twinkle`, `char-ear`, `char-tail`, `char-bolt`, `char-flicker`, `char-pop`) | ✅ Done |

---

## 4. Components

| Component          | App equivalent (search-first)                                                                             | Status  | Notes                                                                                                                                                                                                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bottom navigation  | [`src/lib/components/layout/MobileNav.svelte`](../../../src/lib/components/layout/MobileNav.svelte)       | ✅ Done | Translucent theme-aware shell, central Flow button emphasis, `t()` labels via `labelKey`, active cascade for `/markets/*`, `/wallet`, `/settings`, `/notifications`.                                                                                                                 |
| Flow card          | [`src/lib/components/market/FlowCard.svelte`](../../../src/lib/components/market/FlowCard.svelte)         | ✅ Done | Front/back flip, why-now chip, metadata resolution + sparkline events, user-context block, and card-stack rhythm wired. The top-accuracy (sharp-predictor) row of "Who's calling what" is not shown until a real reputation aggregate exists (§ 7.11).                               |
| Screen header      | [`src/lib/components/layout/ScreenHeader.svelte`](../../../src/lib/components/layout/ScreenHeader.svelte) | ✅ Done | The single compact 50px top chrome for **every** screen, at all widths (optional `title` in `section` / `editorial` variant, optional `back`, optional `right` snippet, optional `chips` metadata row). Omit `title` for back-only bars whose name lives in an editorial hero below. |
| UI primitives      | `#lib/components/ui/{Button,Card,Badge,Dialog,Modal,Tabs,Tooltip,…}.svelte`                               | ✅ Done | Button, Badge, Tabs, Card, Modal, StatCard, and settings primitives use tokenized variants; `Tabs.svelte` supports localized labels while preserving stable values. `AppearancePicker.svelte` remains the canonical theme picker.                                                    |
| Top header / frame | [`DesktopAppNav.svelte`](../../../src/lib/components/layout/DesktopAppNav.svelte) + `MobileNav`           | ✅ Done | Theme-aware translucent desktop nav, pill nav states, `t()` nav + sign-in, same active cascade as bottom nav.                                                                                                                                                                        |
| Characters         | _see §3_                                                                                                  | ✅ Done |                                                                                                                                                                                                                                                                                      |

### 4.1 Shared wording

The app and the landing use the same words, each from one catalog key and one helper:

- **Yes / No / Pass**, in sentence case, never shouted: `outcome.yes`, `outcome.no` and `flow.action.pass` are the only labels for the two sides and the swipe up, on Flow, the coach, the market detail, the trade sheet and the landing. Like every small label (§ 1) a side label carries no capitals; the side's colour carries it. A call's side reads through `callSideLabel` (never the raw `YES` / `NO`). The swipe up is the `PASS` value of `FlowAction`, which is also the `flow_swipe` analytics label.
- **24h** for a price move: `priceMove24h` (the current price against the last trade at least a day old) worded by `formatPriceMove24h` ("+4 in 24h"), from [`market-price-move.utils.ts`](../../../src/lib/utils/market-price-move.utils.ts). Never "today".
- **Settles** for when a market settles, never "Closes" or "{n}d": relative "Settles in 12 days" (`formatSettlesIn`: hours under a day, days up to two months, then months; "Settles within the hour", "Settling now" once the expiry has passed) and absolute "Settles on 31 Dec 2026" (`formatSettlesOn`, or `formatSettleDate` for the bare date beside a "Settles" label), always with the year, from [`market-settle.utils.ts`](../../../src/lib/utils/market-settle.utils.ts).

---

## 5. Screens

| Screen            | App equivalent                                                                                                                                                                  | Status  | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Flow Mode         | [`src/lib/components/market/FlowMode.svelte`](../../../src/lib/components/market/FlowMode.svelte) + [`FlowCard.svelte`](../../../src/lib/components/market/FlowCard.svelte)     | ✅ Done | Swipe deck with brand-aligned typography, generative artwork in-card, top session chrome, footer hint rail, 80 ms commit-feedback beat, named haptic patterns, daily-streak Flame chip, reward ladder, character bubbles (priority-resolved), a cold-load Oracle moment (`FlowEntry`, §7.10), and a brand-voice FlowEnd. Buttons + keyboard shortcuts kept as accessibility fallback. See §7 below for the rules.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Markets list      | [`MarketsPage.svelte`](../../../src/lib/components/pages/MarketsPage.svelte)                                                                                                    | ✅ Done | Compact editorial discovery list, tab labels, filter chrome, probability blocks, skeletons, and empty state wired through `t()` (EN · IT · ES · DE · FR · PT). WC-focus when `worldCupActive`; see §11.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Market detail     | [`/markets/[id]/+page.svelte`](<../../../src/routes/(app)/markets/[id]/+page.svelte>) + `MarketDetail*` modules                                                                 | ✅ Done | Prob hero, price chart (the shared `PriceChart`, see the price chart row), stats grid, resolution card, top-predictors, branded YES/NO signal icons, token colour classes, and decorative icon hiding while preserving trade handlers, order-book polling, and sizing math. Streaming load renders [`MarketDetailSkeleton`](../../../src/lib/components/market/MarketDetailSkeleton.svelte) (module-rhythm pulse blocks) so the layout doesn't reflow. The sticky CTA bar renders **only while `status === 'Open'`**: Expired/Resolved markets suppress the YES/NO actions entirely.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Dashboard         | [`DashPage.svelte`](../../../src/lib/components/pages/DashPage.svelte)                                                                                                          | ✅ Done | `/dash`; performance stats, daily streak, by-category accuracy, holdings, rank context.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Portfolio         | [`PortfolioPage.svelte`](../../../src/lib/components/pages/PortfolioPage.svelte)                                                                                                | ✅ Done | `/portfolio`; open and resolved positions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Onboarding        | [`Onboarding.svelte`](../../../src/lib/components/onboarding/Onboarding.svelte)                                                                                                 | ✅ Done | One-screen pre-sign-in flow on `/signup`: claim a handle, then sign up through the provider stack (passkey/OAuth). No team-pick, gestures or categories steps. See §8.3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Profile           | [`ProfilePage.svelte`](../../../src/lib/components/pages/ProfilePage.svelte) + `ProfileDashboard.svelte`                                                                        | ✅ Done | Performance identity surface with avatar/handle, archetype, level/XP progress, stats grid, recent activity blocks, achievements, and existing profile edit flow.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Arena (hub)       | [`ArenaPage.svelte`](../../../src/lib/components/pages/ArenaPage.svelte)                                                                                                        | ✅ Done | `/arena`; tabbed hub (Friends / Leagues / Battles); `ArenaPage` owns the tab layout. Above the tab strip sits the **standing hero** ([`ArenaStandingHero.svelte`](../../../src/lib/components/arena/ArenaStandingHero.svelte)): one swipe-only ~76px rank that pages across the viewer's scopes (Global → Friends → each League → Battle) with tappable scope dots and NO auto-advance (swipe / arrow-keys / dot to switch, tap opens the scope's surface: Global → leaderboard, Friends/Leagues → the matching tab, Battle → `/arena/worlds/school/[id]`). Global leads with a percentile bracket (`Top 1%` / `5%` / `10%` / `25%` / `50%`, rounded UP to the next worse tier; falls back to `#rank of total` below Top 50%); movement reads `▲ {n}` (a percentile-point delta with a `%` suffix for Global). Every scope is real (clearing `getStandings` / `getLeagueStandings` windows for global / friends / per-league rank + `rankDelta`; monthly affiliation-stats order for Battle) and is only added once its rank is known, so it never fabricates a position. Sub-surfaces below.                                                                                                                                                                                                                                      |
| ↳ Leaderboard     | [`LeaderboardPage.svelte`](../../../src/lib/components/pages/LeaderboardPage.svelte)                                                                                            | ✅ Done | `/arena/leaderboard`; Global / Week / Friends / Activity tabs, current-user highlight.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ↳ Leagues         | [`LeaguesPage.svelte`](../../../src/lib/components/pages/LeaguesPage.svelte) + [`LeagueDetailPage.svelte`](../../../src/lib/components/pages/LeagueDetailPage.svelte)           | ✅ Done | `/arena/leagues`, `/arena/leagues/[id]`; private cohorts. **League-vs-league battles live only here**: each league detail has its own battle section (active card with accept / kickoff / resolve / retract, or a Challenge-another-league CTA via [`CreateBoutModal`](../../../src/lib/components/leagues/CreateBoutModal.svelte), pinned to this league, on `?challenge=1`/`?propose=1`). League detail folds the roster into the leaderboard: each row is a ≥44px `<button>` (rank · `<Avatar>` · handle · streak · accuracy) that opens a member [`BottomSheet`](../../../src/lib/components/ui/BottomSheet.svelte) (`<Avatar>` + accuracy / streak stat grid). Sticky YOU row stays pinned below the top-6. Under four members the podium is swapped for a `recruit` prompt with an Invite CTA. No settings cog on this surface.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ↳ Battles         | [`BattlesInboxPage.svelte`](../../../src/lib/components/pages/BattlesInboxPage.svelte) + [`BattleDetailPage.svelte`](../../../src/lib/components/pages/BattleDetailPage.svelte) | ✅ Done | `/arena/battles`, `/arena/battles/[id]`; **institutional + tournament inbox only**: one [`WorldsBattleCard.svelte`](../../../src/lib/components/worlds/WorldsBattleCard.svelte) per roster (Worlds Universities + Worlds Countries), each a single card with a `World Cup ⇄ Season` scope toggle (top-3 podium + your-row + accuracy% re-rank per scope, `Live` badge + `{days}d left`, tap → `/arena/worlds/{schools,countries}?scope=…`), plus the monthly tournament card, the intro card, and a footer link to Leagues. League-vs-league battles are **not** listed here (they live under Leagues, per that row); de-duped so a league battle has one home. Battle is the name end to end: the `battles` collection, `BattleDoc`, and the user-facing copy all match.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ↳ Worlds          | [`WorldsPage.svelte`](../../../src/lib/components/pages/WorldsPage.svelte) + affiliation/battle detail                                                                          | ✅ Done | `/arena/worlds/*`; universities & countries, affiliation detail, world-cup battle detail. The Worlds battle surface is presentational framing over the `affiliations` / `affiliation_stats` collections; it does not use the `battles` collection. Affiliation choices live in [`worlds-affiliations.constants.ts`](../../../src/lib/constants/worlds-affiliations.constants.ts): `WORLDS_COUNTRIES` (ISO-2 + emoji flag) and `WORLDS_UNIVERSITIES`: the full ~278-school directory. University entries carry `short`/`glyph`, `country`, `region` (`NA`/`UK`/`EU`/`AS`/`AU`/`LATAM`/`MEA`), QS `rank`, brand `color`/`text`, and verified `domains` (the last reserved for a later membership-verification pass; unused today). The picker ([`AffiliationPickerModal.svelte`](../../../src/lib/components/leagues/AffiliationPickerModal.svelte)) keeps the fuzzy name/acronym search for both kinds; for the university kind it also shows a region-tab row (All · North America · UK · Europe · Asia · AU·NZ; `LATAM`/`MEA` surface only under All or via search) and pins home-country schools (`detectUserCountryCode()`) to the top under a "Near you · N schools" divider when idle. The country picker path is unchanged. Editing the roster drops no live data; the leaderboard reads `affiliation_stats`, not this list. |
| ↳ Tournament      | [`TournamentPage.svelte`](../../../src/lib/components/pages/TournamentPage.svelte)                                                                                              | ✅ Done | `/arena/tournament`; league-vs-league bracket.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Wallet            | [`WalletPage.svelte`](../../../src/lib/components/pages/WalletPage.svelte)                                                                                                      | ✅ Done | Treasury section header, wallet stats, collateral stats, send/receive/history tabs, and supporting surfaces use the shared card/chrome language while preserving wallet actions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Notifications     | [`NotificationsPage.svelte`](../../../src/lib/components/pages/NotificationsPage.svelte)                                                                                        | ✅ Done | `/notifications`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Settings          | [`SettingsPage.svelte`](../../../src/lib/components/pages/SettingsPage.svelte) + [`AccountSettingsPage.svelte`](../../../src/lib/components/pages/AccountSettingsPage.svelte)   | ✅ Done | `/settings`, `/settings/account`; appearance, flow-deck scope, account/delete.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Album             | [`AlbumPage.svelte`](../../../src/lib/components/pages/AlbumPage.svelte)                                                                                                        | ✅ Done | `/profile/album`; full past-calls history.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Market resolution | [`MarketResolutionInterface.svelte`](../../../src/lib/components/market/MarketResolutionInterface.svelte)                                                                       | ✅ Done | Admin settle form (binary YES / NO or categorical outcome, resolution text, source, confirm step); copy through `t()`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Admin             | [`AdminPage.svelte`](../../../src/lib/components/pages/AdminPage.svelte) + markets / resolutions / access                                                                       | ✅ Done | `/admin/*`; operator surfaces, English-only (the settle form above is the exception: its copy goes through `t()`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

---

## 6. Landing page

The signed-out landing page is `/`: a signed-in session is sent on to
Flow, `/about` and `/welcome` (earlier addresses of the marketing page)
redirect to it. It is dark under every theme. The deck is the first view;
Markets sits behind the top bar's switch; the claim capsule lives in the
bar. It places no order and has no sign-in entry of its own (`/signin`
stays the address for that).

| Surface                         | App equivalent                                                                                                                                                                                                                                                                                                                                                                 | Status  | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing page                    | [`LandingPage.svelte`](../../../src/lib/components/pages/LandingPage.svelte) at `/`                                                                                                                                                                                                                                                                                            | ✅ Done | Composes the pieces below. The first visit in a browser tab opens on a title cover: a black screen whose large words are see-through to the first card's film (a light wash keeps them readable), "Have an opinion?" for 2.4s, then "Call it." with the wordmark and tagline for 2.6s, then a 1.6s pass through the marked letter into the card, whose text rises in as the cover clears; the bar and the deck's controls fade in after, and stay inert until then. A tap or a key skips it (a 200ms fade); reduced motion fades it at 5.2s with no pass. It runs from the app shell, so it is on screen at the first paint, before the app's code loads: one runtime in [`landing-cover-shell.utils.ts`](../../../src/lib/utils/landing-cover-shell.utils.ts), put into `src/app.html` by `src/hooks.server.ts` with the copy of every live locale, the timings and the first card's still (which stands behind the words until the deck shows its own). It never plays for a link (`/c/`, `/m/`, `?m=`, `?view=`, `?claim=`) and `?intro` plays it again. The deck: on a first visit it introduces its gesture, 0.7s after the cover when there is one; a returning visitor (one who touched the deck before) gets no introduction. A `/?m=<param>` link (where `/m/` share links send a signed-out visitor) opens the deck on that market when the deck has a card for it, with no introduction; any other open market opens Markets with it as the lead and its detail open, and one that is closed or settled opens Markets as it is. Three cards dealt with, called or passed, lead into Markets; the bar counts them ("1 of 3") and then the calls ("2 calls made", "1 call made", "No calls yet"). A pass shows "Passed, no call" for a moment; a call shows no line (the next card is already up, so a line would read as if it were about that one). A called third card is not thrown: a copy of it shrinks onto the Markets lead (620ms, the card's text leaving first, a cross-fade into the lead's artwork at the end) while Markets fades in; a passed third card flies off and Markets rises in after it (240ms later, 56px over 480ms). The back of a card shows the question, the crowd's price and chart, a "Challenge a friend" row and the rule: a signed-out visitor has no call on the server to challenge from, so it opens the claim capsule with "Claim your @handle to send the challenge."; the switch to Markets does the same with a copy of the card on screen. On a phone the lead's picture is nearly screen-wide, so the flight takes 820ms, pulls back first and the picture settles as it lands, while Markets holds everything but the lead's picture back and brings it in under the card as it lands. Markets starts loading at the visitor's first move, so the first paint does not wait on it; a copy holds briefly if the lead is not there yet, then fades. Markets is look-only: a Yes / No there records nothing, shows its pressed state, and the capsule opens with the line "Calls open with the waitlist."; the tapped side stays pressed (the other dimmed) while the capsule is open. A shared market link turns the claim button into "Shared. Claim a handle" for a few seconds. Calls are kept in memory and in browser storage (the latest ten, a week at most) for the claim. A deck with no card to show (no curated series open and priced) goes straight to Markets, with no switch. Reduced motion: no card floats, the views cross-fade. The waitlist behind the capsule's email and code steps is a placeholder that refuses ([`landing-waitlist.services.ts`](../../../src/lib/services/landing-waitlist.services.ts)).                                                                                                                                                                                                                                                                                |
| Landing top bar + claim capsule | [`LandingNav.svelte`](../../../src/lib/components/landing/LandingNav.svelte) + `LandingClaim`                                                                                                                                                                                                                                                                                  | ✅ Done | Wordmark, a one-word Cards / Markets switch (only the view you can go to shows; on phones a small glass pill with its icon and name, the icon alone under 360px, opaque under reduced transparency) and the gold "Claim your @handle" button, which widens into a glass capsule with a tray under it: handle (live public check), email beside the Privacy Policy, six-digit code, then "Handle claimed. You're on the waitlist." and the button reads @handle. One field at a time; Enter advances, Escape or a tap outside closes, a refused step shakes the capsule. While it is open everything under the top bar dims and softens (`.ln-scrim`: the ground at 46% with a 6px blur, 66% and no blur under reduced transparency), so the field is the one bright thing on screen; a tap on it closes the capsule. On a phone the deck's clip rests while the scrim covers it and plays on when the capsule closes. The email and code steps call the page's `submit` adapter (the waitlist). Reduced motion swaps the widening for a fade; reduced transparency drops the blur.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Landing Markets view            | [`LandingMarkets.svelte`](../../../src/lib/components/landing/LandingMarkets.svelte)                                                                                                                                                                                                                                                                                           | ✅ Done | Signed-out Markets on real data. Table by default above 900px, front page on phones; a layout the visitor picks is saved and wins, the default is decided once when Markets opens, and under 900px the front page shows whatever was picked (the table needs the side panel's width). Both open on the same top sections: the most traded open market as the lead ("Trending": a wallpaper banner, its picture filling the block, about 200px tall on wide screens and 260px on phones and growing with the question, with the category and when it settles, the question, the price, the friends line and Yes / No over a dark fade; no chart, which is left to the detail; in the table on wide screens it has no Yes / No, since the panel beside it shows the same market with them) and "Moving now" (the biggest real moves in the last 24 hours as compact tiles: the row's picture at 56px, the question in up to four lines, the price and the move; a tile opens that market's detail; hidden when nothing moved). Front page: sections by when markets settle ("This year", "Early {year}", "Later in {year}", "{year} or later"), Table: one list soonest first. One detail container on every layout, never a row opening in place: on wide screens a glass panel beside the list with a share button, always there in the table (the lead's detail until a market is picked), opened by the lead, a tile or a row on the front page and closed by its ×, Escape or a second click on the same market; under 900px a bottom sheet of denser glass over a darker board, with a handle strip that drags down to close (past 80px), a filled × and a distinct call bar, also closed by a tap on the board. On windows under 700px high the panel scrolls as a whole, the call bar at its end. Under the detail's title, a market the deck has a card for gets a "Challenge a friend" row (the deck's chip; for a signed-out visitor it opens the claim capsule with "Claim your @handle to send the challenge."). A market with a picture of its own (its cover, or the still of its deck card; `hasLandingPicture`) shows it as a wallpaper behind the detail's header, from the panel's top edge and fading into the panel: a clear band above the question (56px on wide screens, 44px on phones, where the picture runs under the handle to the sheet's top edge and the question starts about 76px down) holds the share and close buttons on dark discs, so the question runs the full width; the header line reads "37% chance · settles in 12 days". The detail's "Full rule" holds the market's resolution, nothing else. Phone rows: the picture spans both lines, the question at 17px / 1.2 (still cut at two lines; wide screens keep their size), Yes / No under it. The category bar, when it overflows, fades each cut edge, scrolls sideways with the mouse wheel and, on wide screens, gets an arrow that scrolls it on. Yes / No open the claim (see the landing page row); a market called on the deck shows that call instead. Ink ground with the lead's art blurred behind glass; Yes / No are the only colour. The search, the lead and the rows (30ms apart, the first ten) come in each time Markets opens, on the landing's ease-out. A tapped Yes / No presses in for 520ms (`.landing-call-hit`); a row's price that moves flashes the side it moved to and fades back over 600ms; a move in "Moving now" leads with ▲ / ▼ and uses a true minus. Reduced motion drops the entrances, the press and the line draw; reduced transparency drops the blur. Traded volume is public, read server-side by the API; the detail shows the activity behind the price above the full rule (Volume and Predictions, both since the market opened, from the engine's traded totals; never the word liquidity), left out when the read fails or the market has never traded; a market with none sends the lead to the one settling soonest. |
| Price chart                     | [`PriceChart.svelte`](../../../src/lib/components/market/PriceChart.svelte) + [`PriceChartPlot.svelte`](../../../src/lib/components/market/PriceChartPlot.svelte)                                                                                                                                                                                                              | ✅ Done | One chart for the market detail page, the landing's Markets and the deck's card back: real market-wide history (1W / 1M / All), a flat line at the live price before the first trade, line coloured by the window's direction, guide lines in whole tens with the even-odds line dashed. Drag (mouse, touch) or arrow keys move a cursor that reads the price and how long ago; 44px targets on coarse pointers. On the detail page, 1W adds the market's events (a dot on the line and a dated row each under the axis, `PriceChartEvents`) when the window holds real trades. Colours are the theme tokens, and the landing pins them to its dark palette.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Sample friends                  | [`LandingFriendsLine.svelte`](../../../src/lib/components/landing/LandingFriendsLine.svelte) + [`LandingAvatar.svelte`](../../../src/lib/components/landing/LandingAvatar.svelte)                                                                                                                                                                                              | ✅ Done | "@gio and 120 others" under the question on the deck card's front (two faces) and back (one), under the lead's price, on each Markets row in the short form ("@gio +120 · Settles in 19 days"), and in the detail with three faces and the side they called. Sample data from `landing-sample-friends.constants` (seven generated 192px portraits, one film grade, one ring each); the same market always names the same people. Anyone else is a letter disc.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Live now                        | [`LandingLiveRail.svelte`](../../../src/lib/components/landing/LandingLiveRail.svelte), [`LandingLiveList.svelte`](../../../src/lib/components/landing/LandingLiveList.svelte), [`LandingLiveChip.svelte`](../../../src/lib/components/landing/LandingLiveChip.svelte)                                                                                                         | ✅ Done | Sample replays, labelled as such, not real fixtures: a "Live · N" chip after "All" switches Markets to the live events (rows with "Enter", then "Up next" with "Remind me", which opens the claim with "We'll tell you when … goes live."). "Live now" sits between Trending and Moving now for All and for the events' own category, hidden while searching: a tile per event (live dot, clock or the open Moment's countdown, score, chance, the squad's faces) and the next event to start. An event starts when its tile is first pressed and keeps running; the replays wait while Markets is not on screen or the tab is hidden. Engine and events: `landing-live.utils`, `landing-live.constants`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Live room                       | [`LandingLiveRoom.svelte`](../../../src/lib/components/landing/LandingLiveRoom.svelte) in [`LandingMarketsDetailPanel.svelte`](../../../src/lib/components/landing/LandingMarketsDetailPanel.svelte)                                                                                                                                                                           | ✅ Done | Opens where any market's detail opens (the right panel on desktop, the sheet on phones), labelled "Sample replay". The football replay is Barcelona v Real Madrid and the upcoming events Arsenal v Liverpool and Inter v Juventus; the esports map is Kestrel v Halden. The names live once in `landing-live.constants` and reach the catalog lines as `{team}`. State bar (score, clock, the pause named), the anchor question with its chance line drawing as the event runs: the even-odds line, a pin on each jump pulsing as it lands, the pause as a hatched strip, the viewer's entry line ("You · Yes at 38%") with the gap to the live line shaded green or red. Yes / No at the live price with what each earns at 50 VXP; frozen during the pause; at the end the result, "Watch again" and the claim. Invite shares the landing with a line saying it is the live preview (share sheet on phones, copied on desktop). The expand button fills the board in two columns (the match kept in view, the feed scrolling; Moment windows, friends' faces and a pointer readout on the chart; the latest match event pinned), remembered for the next room; in a window under 720px high the question and the price share a row and the chart drops its band labels, faces and entry price. Under 900px it fills the height under the bar and keeps its ×. The control bar (live marker, Invite, hide video, expand, ×) sits under any footage, never on it; "Sample replay" follows the kind on the line above the score ("Esports · Counter-Strike 2 · Sample replay"), in both rooms, each half kept whole so a narrow panel breaks only between them. The recap comes to the top of its scroller when it lands. Escape shrinks, then closes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Live room: Moments and squad    | [`LandingLiveMoment.svelte`](../../../src/lib/components/landing/LandingLiveMoment.svelte), [`LandingLiveSquad.svelte`](../../../src/lib/components/landing/LandingLiveSquad.svelte), [`LandingLiveReceipts.svelte`](../../../src/lib/components/landing/LandingLiveReceipts.svelte), [`LandingLiveRecap.svelte`](../../../src/lib/components/landing/LandingLiveRecap.svelte) | ✅ Done | Moments: short questions at a fixed 50 VXP, one open at a time, each opening for a few minutes of the event with a countdown bar, locking, then settling inside it; the squad's picks stay sealed until the lock, then show with "You vs @name" when a friend took the other side. Squad: the viewer and three sample friends ranked by VXP won or lost this event (Moments once settled, the main call at the live price until the end), rows sliding to their new place, "+ Invite a friend". "Called it": a card when the crowd moved 10 points or more towards the viewer's earlier call (price, how long before what proved it, where the crowd is now), or a Moment settled their way; a plain card when it did not. At the end the result card: a podium rising third to first, the winner's total counting up and one warm light sweeping across, fourth place as a line, "Best call" on the right call at the lowest price, a line for the viewer's own place, "Share result" and "Start a squad for the next match" (the claim). It plays once; reopened or with reduced motion the finished card shows.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Live room: esports and footage  | [`LandingLiveFootage.svelte`](../../../src/lib/components/landing/LandingLiveFootage.svelte), `static/landing/live/`                                                                                                                                                                                                                                                           | ✅ Done | The second sample replay: an esports map (Kestrel v Halden, rounds 16 to 24 in two minutes, settles Yes) from the same engine and one more config, its clock in rounds. Generated sample footage stands in for a stream. In the phone sheet and the side panel it is pinned first in the room, edge to edge and touching the top (the sheet's drag handle sits over it), capped at 32% of the screen height, and stays put while the room scrolls under it; in the expanded room it is inset at the top of the match column. Nothing sits on it (the video keeps its accessible label). A camera button in the control bar hides it, for someone following the match on another screen: it folds to a slim "Video hidden" bar with "Show video", the clip unloads, and the choice is remembered for every room (`rooms.videoHidden`). On a desktop window taller than 720px a click on the footage in the side panel expands the room, like the expand button; in shorter windows the expanded room has no footage, so the click does nothing and the camera button and the hidden bar go with it. The clip itself: 960x540, a VP9 WebM (356 KB) ahead of an H.264 MP4 (1.2 MB), poster painted first, nothing loaded until the room opens, playing only while the room is open, the event runs and the tab is visible, poster only with reduced motion or on Save-Data / 2G. Its tile shows a frame of it behind the text; the kind reads "Esports · Counter-Strike 2". Pins for an ace and a clutch, a technical pause, a Moment before every other round.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Create a market                 | [`LandingMarketsCreate.svelte`](../../../src/lib/components/landing/LandingMarketsCreate.svelte), opened from [`LandingMarketsSearch.svelte`](../../../src/lib/components/landing/LandingMarketsSearch.svelte)                                                                                                                                                                 | ✅ Done | A preview that sends nothing and says so ("Sample friends. Nothing is sent in this preview."). The + in the search field (tooltip "Create a market ( / )") or "/" outside a field opens a sheet over Markets and the top bar, carrying over what was typed; the close button is the same + in the same spot turned into a ×. On wide screens the sheet starts under the search row; on phones it sits under the bar. The sheet: the "Create a market" question field (one line that grows), Everyone / Your circle, labelled rows (Settles, Source, Category; in a circle, Settles and "Settled by: You, confirmed by your circle"), each opening its editor under them: a calendar (shortcuts, then a Monday-first month from today to the end of 2027; a circle defaults to a week or what the question says, a public one to three months or the end of 2027 when it names a year), the categories, or the source field. Category and source follow the question's words until picked; an unknown topic leaves them dashed. The sample friends: asked to back it ("It opens once 5 people back it and it passes review", a ring "1 of 5 backers · N asked") or the only ones who can call it. Naming a friend with @ picks them and makes it a circle prediction. A public draft that shares most of its words with an open market shows "Already predicted, at N%" with that market and "Join it instead", which opens it. Continue (also Enter) checks the question, a friend for a circle, a category and a source for a public one, then shows the ready card; "Claim your @handle" ends at the claim capsule with "Your prediction is drafted. Claim your @handle to propose it." (or "to start it"). Escape steps back one level. Real creation (proposals, backers, review, `add_series`; circles as groups with restricted series) is a separate, later task.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Sponsored market                | [`LandingMarketsRow.svelte`](../../../src/lib/components/landing/LandingMarketsRow.svelte), [`LandingMarketsLead.svelte`](../../../src/lib/components/landing/LandingMarketsLead.svelte), `landing-sponsored.constants`                                                                                                                                                        | ✅ Done | A sponsored market is labelled "Sponsored" at the start of its row's quiet line (the label in parchment, kept whole; the friends line after it shortens) and before the category on the lead block ("Sponsored · Culture · settles in 14 days"). One example today, the Dune: Part Three opening market with an invented sponsor, kept in one map so it is removed by emptying it. The detail panel carries no sponsor note: a real sponsor and the disclosure wording wait for legal review.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Landing footer                  | [`LandingFooter.svelte`](../../../src/lib/components/landing/LandingFooter.svelte)                                                                                                                                                                                                                                                                                             | ✅ Done | At the end of the Markets list: the wordmark, the tagline "Have an opinion? Call it." and "Join the waitlist" on the left, three link groups on the right (Product: How it works, back to the cards; Company: Contact, Investors; Legal: Terms, Privacy), each but the cards opening a sheet, one legal paragraph on a hairline beneath (copyright, trademark, "Preview with sample data" because the friends are sample people, VXP is play money, no financial advice). The three groups stay three across on phones, 44px targets.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Landing information sheets      | [`LandingSheet.svelte`](../../../src/lib/components/landing/LandingSheet.svelte)                                                                                                                                                                                                                                                                                               | ✅ Done | Dark glass sheets at most 600px wide, on the bottom edge on phones and floating 24px above it from 700px (rounded all round, no grip), with a title (`compact` for the information sheets) and a drawn ×. Each rises on a spring from its own height, falls away on one when it closes (`LANDING_SHEET_MOTION`), and drags down to close (past 40% of its height or a fast flick); the page dims at `--landing-scrim`; "How it works" is reached from the footer only. "How it works" ([`LandingHowSheet`](../../../src/lib/components/landing/LandingHowSheet.svelte)): Make a call, See how it settles, It is free, What a call earns (the default call size from `VXP_DEFAULT_CALL_SIZE`), a way into Markets, the copyright with Terms and Privacy (which open their sheets in its place). [`LandingInfoSheet`](../../../src/lib/components/landing/LandingInfoSheet.svelte) draws the other four from `LANDING_INFO_SHEETS`: Contact (a line and the info address with "Write an email" and "Copy address"), Investors (a button to the data room, which asks for its own access code, then "No code yet? Ask the founders" with the founders' address, a prefilled email and a copy button), Terms and Privacy (four points in short, a button to the full text on `/info`, and "A summary for convenience. The full text applies.").                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Link preview                    | `static/branding/landing-share.jpg` (1200×630)                                                                                                                                                                                                                                                                                                                                 | ✅ Done | The card chat apps show for a vici.app link, with the headline "VICI. Call it." Written into the shell at image build; see [`seo.md`](./seo.md#the-shell-head).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Fullscreen film-card deck       | [`LandingDeck.svelte`](../../../src/lib/components/landing/LandingDeck.svelte)                                                                                                                                                                                                                                                                                                 | ✅ Done | Three curated cards on real series ([`LANDING_DECK_SERIES`](../../../src/lib/constants/landing.constants.ts), real registry ids of markets that close by 31 December 2026); a card whose series is not loaded, Yes/No, open, released and priced is left out, never filled with sample numbers; a card that drops out mid-deck is reconciled away and an emptied deck fires `onempty`. The card's back closes with one band between two hairlines, as in the Markets detail: who called it on the left (shown on phones from 700px of height), "Challenge" and the share button on the right, one 40px height with a 48px press area; under about 350px of column width the challenge shows its icon only, and "Link copied" opens above the share button, inside the column.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Deck motion                     | [`spring.utils.ts`](../../../src/lib/utils/spring.utils.ts), [`landing-deck.utils.ts`](../../../src/lib/utils/landing-deck.utils.ts), [`landing-deck-motion.utils.ts`](../../../src/lib/utils/landing-deck-motion.utils.ts)                                                                                                                                                    | ✅ Done | Per-card springs with no input lock; 1:1 drag with grab offset; momentum projection decides the commit; a bounce only on a flicked snap-back. Phones (≤ 760px) turn the card in 3D, wider screens reveal the back in place. Reduced motion: no introduction, no 3D turn, no clip, a called card fades in place.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Deck footage                    | `static/landing/deck/` via [`LANDING_DECK_MEDIA`](../../../src/lib/constants/landing.constants.ts)                                                                                                                                                                                                                                                                             | ✅ Done | Per card an upright and a wide cut, each a still (WebP + JPEG) and a silent loop (AV1 WebM + H.264 MP4). The first card's still is fetched first, at high priority, and its clip plays under the title cover while the deck's prices load; when the priced card takes over it carries on from the same frame. Every other clip loads when its card reaches the top. Filenames are stable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

---

## 7. Flow Mode: rules

The swipe deck is the primary surface and carries the brand's heaviest
behavioral contract. The rules below are the source of truth: code
comments reference these rules, not vice versa.

### 7.1 Motion principles

- **Affirm, don't narrate.** A motion has to earn its place by adding
  something a number can't ("Locked in." not "Great job!").
- **Scarcity protects meaning.** Routine swipes are silent on the
  character layer: XP pop + edge tint + haptic only. Characters
  appear at milestones, state changes, and resolution events.
- **Speed is a feeling.** Reactive motion fires within 80–150 ms of an
  action. Past 200 ms the swipe rhythm breaks and the user notices the
  lag instead of the result. The commit-feedback beat in
  `FlowMode.svelte` is fixed at `COMMIT_FEEDBACK_MS = 80`.
- **Defended territory.** Each character owns one moment:
  VICI = protagonist + ambient · Flame = streak only ·
  Oracle = truth (resolution / threshold) · Trickster = contrarian
  predictions (low-consensus cards). They never cross territory.
- **Negative states deserve motion.** A wrong call, a broken streak,
  a skip, an empty deck: each has its own choreography. None borrow
  celebratory vocabulary; none go silent.
- **The ladder stretches.** First predictions feel like fireworks;
  later rewards are rare and feel earned. Bonus XP scales with
  rarity, not consistency (see §7.3).

### 7.2 Swipe commit choreography

| Phase                  | Duration                     | What happens                                                                   |
| ---------------------- | ---------------------------- | ------------------------------------------------------------------------------ |
| Release past threshold | ---                          | Card locks, edge tint at full opacity, directional label visible, haptic fires |
| Commit feedback beat   | 80 ms (`COMMIT_FEEDBACK_MS`) | Card frozen in committed state; drag disabled                                  |
| Exit                   | ~450 ms `out:fly`            | `flying-yes` / `flying-no` / `flying-up` translates the card off-screen        |
| Reset                  | 600 ms (`COMMIT_RESET_MS`)   | Parent clears `committedAction` so the next card mounts neutral                |

Double-commits during the 80 ms window are ignored.

### 7.3 Motion engine: economy + beats

The Flow reward engine lives in
[`src/lib/utils/motion-engine.utils.ts`](../../../src/lib/utils/motion-engine.utils.ts)
(`recordMotionSwipe`). A swipe **places** a call; it never resolves one,
so the engine has no "correct" signal and never moves accuracy. It
rewards the act of calling and the discipline of showing up.

**A committed swipe mints no VXP.** There is no per-swipe / per-combo
award: `FlowMode` does not grant or display VXP on a swipe, and the
streak combo drives haptics and the streak banner only. The session VXP
counter (`+{xp} VXP this session`) reflects **only** the engine's genuine
grants below, so a routine daily-ten session shows `+0`.

**Deflation-safe VXP economy**: dopamine is not currency. Routine
swipes, the daily ten, and the moment-only lifetime marks (1 / 25)
mint **nothing**. Real VXP is minted only at:

- the **overtime finish** (`+25`, repeatable, the only repeatable mint), and
- rare **lifetime-volume milestones** at the 10 / 100 / 500 / 1000-call
  marks, each firing once ever:

| Lifetime call | Bonus VXP | Character | Extra        |
| ------------- | --------- | --------- | ------------ |
| 1             | 0         | Vici      | FIRST CALL   |
| 10            | +50       | Oracle    |              |
| 25            | 0         | Oracle    | moment only  |
| 100           | +100      | Oracle    | CENTURION    |
| 500           | +250      | Oracle    |              |
| 1000          | +500      | Oracle    | custom title |

Volume milestones seed off the **real lifetime call count**
(`lifetimeCalls`, passed by the caller); when the caller cannot supply
it the engine falls back to its own persisted tally. **Credit stacks**:
if a volume milestone coincides with the daily-complete beat, both
bonuses are credited even though only one beat animates.

**Copy is a rotating pool per slot** (`POOLS`): never the same line
twice running, persisted across sessions under `vici.motion.state.v3`.
Pools hold **i18n keys** (`motion.pool.*`), so the engine only chooses
which key and every line still resolves through `t()`. Beats also carry
`subKey` / `treatKey` / `badgeKey` chips.

**Within-day rhythm** beats (`r3` / `r5` / `r8`) fire on **jittered**
positions inside a window (2–4, 4–6, 7–9), re-rolled each local day so
the cadence is never memorised; they carry no VXP. **Overtime rhythm**
adds a Trickster beat at call 11 and a Trickster beat at call 13. The
daily session is hard-capped at `DAILY_HARD_CAP = 15`.

The engine's beat cadence runs off a **per-session counter**, not the
cross-session daily-goal total: `FlowMode` passes `sessionBaseline + callsCount` (the
calls already made today when the session opened, plus this session's) as
`dailyDone` and the live **session cap** as `dailyTarget`. The session
opens at the daily ten; the **"Push to 15 →"** opt-in on FlowEnd raises
that cap to `DAILY_HARD_CAP`, so `dailyTarget >= DAILY_HARD_CAP` flips
the engine into overtime: the calls-11 / 13 rhythm beats and the
overtime-complete `+25` fire as the counter climbs past ten. The
cross-session daily-goal count (still capped at `DAILY_HARD_CAP`) is the
streak source and the trigger for the **"come back tomorrow"** hard-cap
gate (`FlowDailyCap`): once a full day's calls are placed, re-entering
Flow shows that takeover instead of a fresh deck.

**Wildcard**: a rare (~1-in-6) variable-ratio surprise carrying a
non-currency `treat` (sticker / shield / flair), never VXP.
**Comeback**: a distinct, no-shame opener (`isComeback`) for a user
returning after a broken streak, separate from the daily welcome-back.

Haptics map each beat `kind` to a named pattern via `hapticForBeat`
([`haptics.utils.ts`](../../../src/lib/utils/haptics.utils.ts)); the
engine also emits raw `haptic` envelopes, but `FlowMode` drives feedback
through the named vocabulary (§7.9).

Sound is the audio sibling of haptics and matters more on iOS Safari,
which has no Vibration API. `FlowMode` fires the named cues from
[`flow-sound.utils.ts`](../../../src/lib/utils/flow-sound.utils.ts):
`flowTick()` on every committed Yes / No swipe (Pass is silent),
`flowBeat(hard)` paired with the beat haptic (`hard` for any deck-gating
beat), `flowWild()` on a wildcard treat in place of the beat cue, and
`flowSummary()` as FlowEnd takes over. Cues lazy-init the `AudioContext`
on first use, no-op where Web Audio is unavailable, and honor the
`soundEnabled` preference. The visible Settings sound toggle is a
separate follow-up.

### 7.4 Daily streak: Flame stages

Defined in [`src/lib/utils/streak.utils.ts`](../../../src/lib/utils/streak.utils.ts)
(`stageForStreak`, `applyDailyStreakBump`, `todayKey`, `dayDelta`).
Five stages on a day count:

| Stage   | Days  | Notes                                                                        |
| ------- | ----- | ---------------------------------------------------------------------------- |
| SPARK   | 1–2   | Streak just starting (also: the visual after a break; Flame never goes dark) |
| EMBER   | 3–6   |                                                                              |
| FLAME   | 7–14  | Top-bar Flame chip activates `is-hot` from here                              |
| BLAZE   | 15–29 |                                                                              |
| INFERNO | 30+   |                                                                              |

Rules:

- Streak progresses on **any swipe** (Yes, No, Pass all count) once per
  local day.
- **One missed day is forgiven.** The streak continues (and
  increments) as long as the gap since the last active day is within
  the forgiveness window: `dayDelta <= 2`, i.e. at most one fully-missed
  day. A gap of two or more fully-missed days (`dayDelta >= 3`) resets to
  SPARK 1 on the next swipe. No freezes beyond this single grace day.
- Break choreography: `low-thud` haptic + single banner naming the
  stage that ended ("Blaze ended. Your streak starts again today."). No celebration, no
  consolation.
- Flame appears in the Flow header + home screen only; never on
  every screen.

### 7.5 Accuracy gate

Below `ACCURACY_GATE_CALLS = 30` lifetime calls, accuracy is hidden:
calls + streak are the visible stats. The percentage unlocks at 30,
which is the smallest sample where it starts to be meaningful (and
not noisy). The FlowEnd celebration deliberately never surfaces
accuracy (a swipe places a call, it doesn't win one; see §7.3); the
gate applies to Profile + leaderboard previews on their next pass.

The **call-size slider** is available to every predictor: the Flow-card back
shows it ([`FlowCallSize.svelte`](../../../src/lib/components/market/FlowCallSize.svelte))
whenever call-size controls are wired on the ViciXP domain, starting from the
stored size or `VXP_DEFAULT_CALL_SIZE`. It is the shared
[`CallSizeSlider`](../../../src/lib/components/market/CallSizeSlider.svelte),
the same control the market detail sheet uses: one range over the call-size
constants in steps of `VXP_CALL_SIZE_STEP`, no preset or peg buttons, and a cap
state (label, value, fill and handle in `--no`) at `VXP_MAX_CALL_SIZE`. There
is no lifetime-call gate; sizing is offered from the first call.

### 7.6 Negative-state choreography

| State                                    | Haptic           | Visual                                                         |
| ---------------------------------------- | ---------------- | -------------------------------------------------------------- |
| Wrong call (resolution event, Portfolio) | `low-thud` (TBD) | Dim, no character                                              |
| Streak break                             | `low-thud`       | "X ended. Your streak starts again today." banner, fresh SPARK |
| Pass                                     | `soft-tick`      | Card flies up; session combo unchanged (pass is neutral)       |
| Empty deck                               | none             | VICI in `thinking` mood + "No cards right now."                |

### 7.7 Character beats: priority resolver

`recordMotionSwipe` in
[`src/lib/utils/motion-engine.utils.ts`](../../../src/lib/utils/motion-engine.utils.ts)
runs a **single pass**: many beats can be eligible on one swipe, but only
the highest-priority one animates: **never two back to back**. The
comeback opener owns the first call of a returning day; otherwise:

```
Daily/overtime complete > Volume milestone > Overtime rhythm (11/13) >
First-time (yes/no/contrarian/leaderboard) > Within-day rhythm (jittered) >
Wildcard > Ambient (every 10th)
```

Bonus VXP still **stacks** across all eligible sources even when a
lower-priority beat is suppressed (see §7.3 credit-stacking). Lower-
priority beats are dropped, not queued; by the next swipe they're
stale. A real beat hard-pauses the deck (`FlowMode` sets `flowPaused`
until `onMotionBeatDone`); the ambient every-10th pop never gates.

### 7.8 Generative artwork: per-category

Defined in [`src/lib/utils/flow-art.utils.ts`](../../../src/lib/utils/flow-art.utils.ts)
and rendered by
[`src/lib/components/artwork/FlowArtFrame.svelte`](../../../src/lib/components/artwork/FlowArtFrame.svelte).
Six categories, six visual languages: same formal vocabulary per
category, different specifics per market:

| Category    | Visual language                                                                           |
| ----------- | ----------------------------------------------------------------------------------------- |
| `economics` | Concentric rings + horizontal atmospheric planes; one bright core anchors the eye         |
| `crypto`    | Angular polygon shards + neon seam piercing the focal shard; small floating fragment      |
| `sport`     | Heavy chevron stroke + trailing chevrons + diagonal speed strokes                         |
| `politics`  | Colonnade: 5 to 9 columns, lintel, base; focal column wider + accent-gilded               |
| `tech`      | Isometric block stack on a faint dot grid; one focal block accent-blue                    |
| `culture`   | 1 or 2 organic ink blobs on warm paper wash; single calligraphic stroke + scattered marks |

Three states per category: neutral (Flow Mode default), won
(saturate + gild), lost (fracture + desaturate). Resolution-state
crossfade is for Portfolio only; Flow Mode renders neutral only.
Artwork is theme-aware: `dark` defines neutral / won / lost palettes;
`light` and `peach` define neutral palettes and reuse neutral for
resolved states. `FlowArtFrame` passes the active theme from
`theme.store.ts` into `renderFlowArt`, so previews react immediately
when the user switches appearance.

Compositional rules every piece must satisfy:

- One clear focal element (rule-of-thirds intersection).
- Readable at 80 × 80 (deck thumb). If it becomes mud at thumb size,
  redesign.
- One strong idea per piece: restraint over density.
- Designed mark, not banner: square viewBox, intentional inner
  padding, never edge-bleeding.
- No suggestion of data: no axis lines, gridlines, percentage
  labels, multi-line waveforms. The card already has the numbers.

Deterministic seeding: same `${category}::${marketId}::${state}`
triplet always renders the identical composition (FNV-1a hash +
mulberry32 PRNG).

### 7.9 Haptic vocabulary

[`src/lib/utils/haptics.utils.ts`](../../../src/lib/utils/haptics.utils.ts):
nine named patterns. Call sites use the name, never raw ms numbers.

| Pattern        | When                                         |
| -------------- | -------------------------------------------- |
| `light-tap`    | Ambient / background                         |
| `soft-tick`    | Pass, softer than commit, reads "passed"     |
| `firm-tap`     | Yes / No commit on a routine swipe           |
| `double-pulse` | Swipe-count milestone (10 / 50 / 250 / 1000) |
| `triple-tap`   | First call + streak tier-up                  |
| `mischief`     | Trickster signature (staccato)               |
| `soft-hum`     | Idle / Companion arrival                     |
| `low-thud`     | Streak break (honest, no warmth)             |
| `celebration`  | Session complete                             |

The wrapper is best-effort: no-ops on iOS Safari and any UA without
`navigator.vibrate`, never throws.

### 7.10 Cold-load Oracle moment

While the first Flow card is still fetching, the deck shows a brand-on
loading state instead of a bare spinner:
[`FlowEntry.svelte`](../../../src/lib/components/market/FlowEntry.svelte),
the full-bleed frosted entry `FlowMode` renders over the deck until the
session begins. Its `ready` prop is the **real first-card fetch state**
(`ready={!loading}`): no auto-enter and no tap reveals a deck that has
not arrived.

Everything sits under one `role="status"` region. In deck mode:

- **Deck riffle.** Three placeholder cards fan and snap, decorative
  (`aria-hidden`).
- **Oracle orb.** `OracleChar` floats above the cards.
- **Rotating oracle copy.** Terse oracular lines (`flow.entry.line.*`)
  cycle while the fetch is in flight.

The surface auto-enters once the deck is ready and a short dwell has
elapsed (`DECK_DWELL_MS`); the "Start" CTA is an optional
tap-to-skip. When calls settled since the last visit, the "while you
were away" digest takes over instead and waits for the user, with a
safety-net auto-enter (`SAFETY_AUTO_ENTER_MS`).

**Reduced-motion:** under `prefers-reduced-motion: reduce` the riffle,
float and CTA fill stop (the cards rest in their fanned pose), the copy
line stays fully visible and advances on a plain timer instead of a
fade, and the dwell shortens (`DECK_DWELL_REDUCED_MS`).

### 7.11 Card numbers: real or hidden

Every number on a Flow card and on the market-detail chart is read from
real data. A value that is missing is hidden, never filled with a sample,
a hash of the market id or a guess, the same rule as the public landing.

- **Social line.** `N friends Yes · M No` needs both counts from
  `followedLean`; without them it falls back to `K predicting`. The
  `+N today` part is a real trade count over the hourly candles that
  opened in the last 24 hours (so the last 23 to 24 hours, never more than
  the true total), the same candles as the back-face sparkline
  (`MarketPriceSeries.tradesLastDay`), so it appears only on the focused
  card once its history loads, and never at zero.
- **Back-face headcount.** `K predicting` next to the countdown is the
  sum of the market's outcome `totalPredictions`, a real 0 included, and
  shows only when an outcome carries that figure. No data path fills it
  today, so the segment is hidden for now.
- **Who's calling what.** Only the live price ("All callers") and, when
  it exists, the followed-predictors split. A top-accuracy row comes back
  only with a real reputation aggregate behind it.
- **Weekly move.** The back face's `▲/▼ N% this week` is last close minus
  first close of the real 7d history. With fewer than two closes it is
  hidden.
- **Sparkline and detail chart.**
  [`FlowCardSparkline`](../../../src/lib/components/market/FlowCardSparkline.svelte)
  and the detail page's
  [`PriceChart`](../../../src/lib/components/market/PriceChart.svelte)
  plot real candles only. With no history (not loaded yet, or no trades)
  they draw a flat line at the live price, and the detail chart reads "No
  change" over its window; with no live price either, it says "No trades
  yet" instead of drawing a line. A line that moves is always one that traded.
  The detail chart draws the market's events on 1W only, and only over
  real trades: an event's day counts back from today, so it has a real
  date on a window that ends now and on no other.

---

## 8. Routing & sign-in shell

The product splits into two layers: a public layer (sign-in,
sign-up, OAuth callbacks) and the gated `(app)` group. SvelteKit
file-based routes; there is no central nav store.

### 8.1 Auth gate

`src/routes/(app)/+layout.svelte` gates every route in the group.
It reacts to `userSignedOutResolved` from
[`src/lib/derived/user.derived.ts`](../../../src/lib/derived/user.derived.ts),
the `authBusy`-aware derived store that's only `true` after the
initial auth handshake has resolved to "definitely signed out".
Reacting to `authBusy` directly would bounce users to `/signin`
during a normal page load.

When the gate triggers, redirect via `goto(PublicPath.SignIn,
{ replace: true })` so the back-button doesn't loop the user
back into the gated route.

### 8.2 Public surfaces

| Path                 | Purpose                                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                  | The signed-out landing page (§6). A signed-in session is sent on to `/flow`; a device resuming a session sees a spinner, never the landing. Any other visitor gets the landing at once, before the session read answers. |
| `/about`, `/welcome` | Earlier addresses of the marketing page, still linked from outside: both redirect to `/`.                                                                                                                                |
| `/signin`            | Returning-user sign-in surface (`SignInScreen` mode `"signin"`). Welcome-back framing. Routes signed-in users straight to home.                                                                                          |
| `/signup`            | Pre-sign-in onboarding (see §8.3): one screen to claim a handle and sign up (passkey/OAuth). No team-pick, gesture-practice or category-picker steps.                                                                    |
| `/auth/callback/*`   | OAuth callback handlers (Google today). Public: `signInWithGoogle` redirects through these.                                                                                                                              |

The `PublicPath` enum lives in
[`src/lib/constants/routes.constants.ts`](../../../src/lib/constants/routes.constants.ts).

### 8.3 Onboarding

[`src/lib/components/onboarding/Onboarding.svelte`](../../../src/lib/components/onboarding/Onboarding.svelte)
is the canonical create-account prelude: one screen that claims a handle
and signs up. Top to bottom: brand wordmark, hero, handle field, reward
chip, auth provider stack, escapes, legal fine print.

- **Handle field.** Live availability probe with a monotonic cancel
  token, a session cache of taken handles, an offline-tolerant `failed`
  state and a claim-time TOCTOU re-check. An empty field falls back to a
  typewriter placeholder cycling through `HANDLE_POOL` picks; every pick
  already passes the handle validator, so the settled one is directly
  claimable.
- **Reward chip.** The starter-pack VXP and the event title are derived
  (`NEW_USER_VXP_TOTAL_BASE_UNITS` and the `featuredEvent` store),
  never hardcoded.
- **Auth.** `SignInProviderStack` locks the record (passkey / OAuth);
  "Already have an account? Sign in" routes to sign-in. A signed-in new user can
  "Skip for now" into Flow, keeping the chosen handle.

Team selection happens in the post-signup Profile, so the emitted
handoff always carries `participantId` and `side` as `null`.

There is **no gestures step and no category-picker step** in the current
flow. The archetype step is not part of onboarding either. Post-auth
layouts must not gate on `profile.archetype`; if pre-sign-in onboarding
data is available, apply the handle (and team / side) to the profile
after authentication and clear the pending handoff.

### 8.4 SignInScreen: visual shell

[`src/lib/components/authn/SignInScreen.svelte`](../../../src/lib/components/authn/SignInScreen.svelte)
is the canonical sign-in / sign-up visual:

- Sentence-case `Welcome` / `Starter pack ready` eyebrow (`.signin-eyebrow`).
- Display sans + serif italic title: `Sign in to *VICI.*` /
  `Start predicting on *VICI.*`. Wordmark italicised in `.serif-italic`,
  in `--laurel`.
- Sub copy in `--text-muted`.
- Provider stack rendered through
  [`SignInProviderStack.svelte`](../../../src/lib/components/authn/SignInProviderStack.svelte):
  email one-time code and Google, with Apple and Passkey shown as disabled
  coming-soon buttons.
- Footer switcher between sign-in and sign-up modes.
- Legal fineprint at the bottom of the page (terms, privacy,
  play-money preview disclaimer).

### 8.5 Bottom-nav active state

The mobile tab bar
([`MobileNav.svelte`](../../../src/lib/components/layout/MobileNav.svelte))
exact-matches `page.url.pathname` to the nav button's path, and its
`isActive` aliases the routes without a slot of their own to a parent
tab (for example Markets, `AppPath.Home` at `/app`, for `/markets/[id]`;
Profile for `/wallet`, `/settings` and `/notifications`). A new route
without a slot gets its line there.

### 8.6 Dev-only Tweaks panel

[`src/lib/components/dev/TweaksPanel.svelte`](../../../src/lib/components/dev/TweaksPanel.svelte)
is a floating wrench-icon FAB, gated by `isDev()` from
[`src/lib/env/app.env.ts`](../../../src/lib/env/app.env.ts).
Currently provides an appearance picker, quick-jumps to every
nav-relevant route, a sign-out trigger, and a **World-Cup mode**
toggle that flips the persisted `worldCupMode` preference for QA
(see §11). The panel renders the live archive-gate state next to the
toggle so QA can confirm the gate independently of the opt-in.

It mounts in the **root** layout
([`src/routes/+layout.svelte`](../../../src/routes/+layout.svelte))
so it's available on the public surfaces too: a QA flow that
needs to bounce between `/signin` and the gated app benefits from
having it everywhere.

---

## 9. Market metadata

The API stores VICI-side market context in its public-read
`market_metadata` table. This is a layer above the market engine:
it does not change clearing, settlement, payouts, or registry state.
It gives creators/admins a place to attach editorial and UX context used
by Flow cards and market detail.

### 9.1 Data shape

[`src/lib/schema/market-metadata.schema.ts`](../../../src/lib/schema/market-metadata.schema.ts)
defines:

| Field                     | Purpose                                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `whyNow`                  | Front-card curation chip (`closing`, `trending`, `new`, `topical`, `social` + text).                                                |
| `events`                  | Up to two timeline annotations for compact sparklines / detail surfaces. Wire direction is `up` / `down`; UI may render +/- glyphs. |
| `resolution`              | Human-readable resolution criteria, source, and optional settle timestamp.                                                          |
| `updatedAt` / `updatedBy` | Audit fields the API sets on every write.                                                                                           |

The row key is the market/series id.

### 9.2 Authorization

Writes go through `PUT /api/v1/markets/:seriesId/metadata`
(`upsertMarketMetadata` in `market-metadata.services.ts`). The API
authorizes a write if:

- the caller has the app admin role, or
- the caller is the market creator according to the registry canister.

### 9.3 Frontend usage

- Read/write helpers live in
  [`src/lib/services/market-metadata.services.ts`](../../../src/lib/services/market-metadata.services.ts).
- The creator/admin editor lives in
  [`MarketMetadataForm.svelte`](../../../src/lib/components/market/MarketMetadataForm.svelte)
  and is mounted on market detail when the viewer is authorized.
- Flow-card front/back consumers read from this service in
  [`FlowMode.svelte`](../../../src/lib/components/market/FlowMode.svelte)
  (batch load per deck) and pass metadata into
  [`FlowCard.svelte`](../../../src/lib/components/market/FlowCard.svelte).

---

## 10. User market signals

The Flow-card back face needs user-specific context. The derived signal
layer lives in
[`src/lib/utils/market-signals.utils.ts`](../../../src/lib/utils/market-signals.utils.ts)
and
[`src/lib/services/market-signals.services.ts`](../../../src/lib/services/market-signals.services.ts).

| Signal         | Source                                          | Behaviour                                                                                                              |
| -------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `categoryAcc`  | User clearing history + series category mapping | Settled events are grouped by FlowArt category. Positive settled quantity counts as a win. Accuracy is `wins / calls`. |
| `priorCalls`   | User executed clearing events                   | Latest executed event per market. Stores side, display date, and event-time consensus proxy when available.            |
| `followedLean` | Followed users' public trade activity           | Sparse map of followed-user YES/NO activity per market. If there is no usable followed activity, omit the row.         |

These signals are client-derived. They are not persisted in the
metadata collection and do not affect clearing, settlement, or profile
statistics.

`priorCalls` also gates the Flow deck: `prepareFlow`
([`flow-prep.services.ts`](../../../src/lib/services/flow-prep.services.ts))
drops every market the viewer has already called from the swipe queue:
a card you predicted on never re-enters Flow. This is a **hard** filter
(no recycle): if you've called every open market the deck legitimately
empties to the caught-up state, unlike the per-deck `exclude` set (which
only spans the immediately-previous deck and recycles when it would
otherwise empty a small inventory). The exclusion is keyed off the full
trade history, so a call from any earlier day or session counts; the
history fetch is shared with `getUserMarketSignals` via its optional
`tradeHistory` input so it is issued once per deck build.

---

## 11. Featured event & World-Cup mode

The app builds a temporary, curated experience around a single
tentpole "featured event" (the 2026 World Cup today). Everything
event-specific reads from one `FeaturedEvent` instance so the next
tentpole plugs in by swapping a constant.

- The event data + its lifecycle dates live in
  [`featured-event.constants.ts`](../../../src/lib/constants/featured-event.constants.ts).
  `archiveAfter_ms` is the **product-set archive cut-over date**
  (currently `2026-08-01`, a buffer past the final), adjustable in
  that one constant.
- Lifecycle status (`upcoming` / `live` / `wrap-up` / `archived`) and
  the convenience gate `featuredEventActive` derive off a 1-minute
  heartbeat in
  [`featured-event.derived.ts`](../../../src/lib/derived/featured-event.derived.ts).

World-Cup mode layers two orthogonal signals, surfaced together from
[`world-cup.derived.ts`](../../../src/lib/derived/world-cup.derived.ts):

| Signal                | Source                                 | Meaning                                                          |
| --------------------- | -------------------------------------- | ---------------------------------------------------------------- |
| `worldCupMode`        | `preferencesStore` (cross-device pref) | User's persisted opt-in. Pure preference; survives archival.     |
| `worldCupNotArchived` | `featuredEventActive` (archive gate)   | Product gate: `false` once `now > archiveAfter_ms`. Time-driven. |
| `worldCupActive`      | `worldCupMode && worldCupNotArchived`  | "Render World-Cup content now": the boolean most surfaces want.  |

The persisted flag default is `false` (off): the featured event is
still `upcoming` at time of writing, so the deck stays in its
all-categories shape until a user opts in. Consumers read the derived
stores in `world-cup.derived.ts` (`worldCupActive`, or `worldCupPhase`
for the Markets focus, § 11.1) rather than re-deriving the gate or
destructuring the preferences object.

### 11.1 Markets WC-focus

When `worldCupActive` is `true`, the Markets list
([`MarketsPage.svelte`](../../../src/lib/components/pages/MarketsPage.svelte))
opens **laser-focused on the World Cup** rather than its evergreen
all-categories shape:

- **Default filter** is the `wc` tag (not `all`). Read once at init via
  `get(worldCupActive)`: tying it to a live `$derived` would fight the
  user once they pick another chip.
- **Collapsed chip rail**: `MarketsCategoryChips` takes a `wcFocus` prop.
  In focus mode it leads with the World Cup chip and hides Saved · All ·
  the other categories behind a single **"More markets →"** control
  (`markets.more`) that expands them in place. No separate toggle, banner,
  or phase scrubber.
- **Two-tier header**: `MarketsPage` renders the featured event as a small
  eyebrow row (`.markets-eyebrow`) above the board, with the copy
  from the `markets.wc_eyebrow` key (never hardcoded).

Outside focus mode every one of these falls back to today's behavior, and
the sort rail / carousels / skeletons / empty states are unchanged in both
modes.

### 11.2 Markets retention arc (`worldCupPhase`)

The WC-focus above is one beat of a four-phase **retention arc** that
gradually widens the deck back to all categories as the event winds down,
pre-empting the post-Cup engagement cliff. The phase is a single derived,
[`worldCupPhase`](../../../src/lib/derived/world-cup.derived.ts), layered on
the existing signals; it does **not** introduce a parallel source of
truth. It updates live off a 1-minute heartbeat (same cadence as
`featured-event.derived`) so the phase advances mid-session as the date
thresholds pass.

| Phase      | When                                               | Markets behavior                                                                                                                                             |
| ---------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `off`      | `!worldCupMode`                                    | All-categories, unchanged.                                                                                                                                   |
| `wc-focus` | opted in, `now < finalAt_ms − 14d`                 | WC-focus as in §11.1, unchanged.                                                                                                                             |
| `bridge`   | opted in, `finalAt_ms − 14d ≤ now < finalAt_ms`    | Still WC-focused, **plus** a "Beyond the Cup" rail (top non-WC open markets by volume) + a continuity line, seeded on the `wc` view before the Cup resolves. |
| `open`     | opted in, `now ≥ finalAt_ms` **or** event archived | Reverts to all-categories (default chip is `all`, not `wc`); a `WorldCupRecapCard` sits at the top.                                                          |

- **Threshold source:** `finalAt_ms` from `featured-event.constants.ts`
  (the 14-day bridge window is a single const in the derived). Once the
  product archive gate (`worldCupNotArchived`) flips, the arc settles on
  `open` regardless of the clock.
- **`MarketsPage` wiring:** the init default chip reads `get(worldCupPhase)`
  once (WC only in `wc-focus`/`bridge`); `wcFocus` is `$derived` off the
  live phase so the chrome drops the moment the phase advances. The bridge
  rail reuses `MarketsCarousel`; the recap card mounts above the list in
  `open` and never fights the user's chip selection.
- **`WorldCupRecapCard`** reads the user's `wc` category bucket from the
  Dash stats (`myUserStats`, same source as the Dash rank tile): accuracy `= wins / calls`, plus the raw call count. Both fall
  back to `EMPTY_VALUE` when there are no WC calls or the snapshot hasn't
  loaded, never a fabricated figure. Its "See all markets" CTA clears
  the focus by setting the list to `all`.

---

## Style direction

- Tokens flow through [`src/app.css`](../../../src/app.css) `@theme`;
  per-component styling goes in the component's `<style>` block per the
  [stack-and-patterns rules](./stack-and-patterns.md#tailwind-v4--design-tokens).
- For spacing, sizing, radii, and most typography use Tailwind v4
  utilities. Only add a token to `src/app.css` when a real consumer
  needs a value Tailwind can't express.
