# Brand

Canonical Claude/agent reference for the VICI visual identity: palette,
typography, voice & tone, iconography, character cast, and copy patterns.
Distilled from the off-repo brand book.

> **Per the off-repo brand book:** when an in-repo rule disagrees with
> this document, **this document wins** (and the divergence is a bug to
> reconcile). When this document disagrees with what the implementation
> ships, treat the implementation as the deviation, not the spec.
>
> **Companion docs:**
>
> - [`design.md`](./design.md): surface roster, component / screen
>   status, Flow Mode rules, market metadata.
> - [`stack-and-patterns.md`](./stack-and-patterns.md): Tailwind v4
>   token usage; no `[var(--token)]` arbitraries.
> - [`reusability.md`](./reusability.md): shared component catalog.

---

## 1. Brand position

VICI is a consumer prediction platform. Three layers in one product:
prediction markets, gamified UX, a reputation system where accuracy is
status. The wedge is **entertainment-first onboarding**: Flow Mode,
swipe-based, free. Real-money markets and deep liquidity come later.

**Four layers, deliberately separated.** They are named in code, in copy,
and on marketing surfaces with these exact words:

1. **Trading.** Stablecoins. Regulation-friendly.
2. **Protocol.** Open prediction markets.
3. **Reputation.** Accuracy. VXP. The silent competition.
4. **Coordination.** The VICI token. Governance, not payment.

**The collision that makes the brand:** classical editorial typography
(Instrument Serif) meets a warm grotesk (Hanken Grotesk) that carries
both the interface and the figures. Restraint in everything else.

---

## 2. Voice & tone

> Plain, calm and sure. Every line says what happens, in a short full
> sentence, to someone who plays. The landing (`landing.*` in the catalogs)
> is the reference: every other surface reads like it.

### 2.1 Rules

1. **Say what happens.** A line names the thing and its effect, in the
   present tense, second person. _"A wrong call loses what you put in."_
   _"Calls are closed. Waiting for the result."_
2. **Full, short sentences.** Anything that explains is one or two short
   sentences with a full stop. One idea each. No fragments glued with `·`
   or `:` ("Calibrating · your score…", "Your first call: Fri."). `·`
   only separates data in a row: _"Settles 31 Dec · 12 calls"_,
   _"Goal · Barcelona 2–1"_.
3. **Labels and buttons are plain words.** Sentence case, no full stop.
   A button starts with its verb: _"Make a call"_, _"Copy link"_,
   _"Share result"_, _"Remind me"_, _"Back to Markets"_, _"Not now"_. A
   heading or label names the thing: _"How it works"_, _"Best call"_,
   _"Up next"_.
4. **Everyday words.** Call, pick, price, the crowd, settles, VXP. No
   inside words (calibrating, in flight, oracle, P&L, deck, stake ladder),
   no hype, no exclamation marks, no capitals for emphasis, no emoji.
   "Prediction", never "bet" ([AGENTS.md](../../../AGENTS.md) rule 5).
5. **Numbers read as speech.** _"Settles 31 Dec"_, _"Starts in 40 min"_,
   _"Closes in 2 h"_, _"The crowd says 38% Yes"_, _"Earns 90 VXP"_.
6. **States say what is happening and what comes next.** An empty state
   says what is missing and the one thing to do: _"You watched this one.
   Call the next."_ A pause or error says the fact, then the way out:
   _"Couldn’t check that. Try again."_ Never apologise, never blame.
7. **Say it once.** A label does not repeat its heading, a sentence does
   not repeat its number. Cut a line that adds nothing the screen does
   not already show.
8. **Every locale in its own words.** Translations keep the meaning and
   the register (plain, short, tu-form where the language has one), not
   the English word order. The core words have one translation each,
   the one the landing uses; never a second word for the same thing:

   | en          | it         | es          | fr         | de               | pt / pt-BR | zh-Hans |
   | ----------- | ---------- | ----------- | ---------- | ---------------- | ---------- | ------- |
   | call (noun) | previsione | predicción  | prédiction | Call             | previsão   | 预测    |
   | settles     | si chiude  | se resuelve | se règle   | wird abgerechnet | se resolve | 结算    |
   | accuracy    | precisione | precisión   | précision  | Genauigkeit      | precisão   | 准确率  |
   | balance     | saldo      | saldo       | solde      | Guthaben         | saldo      | 余额    |

### 2.2 Calibration table

| ✘ Don't                                                          | ✓ Say                                     |
| ---------------------------------------------------------------- | ----------------------------------------- |
| Calibrating · your score appears after your first calls resolve. | Your accuracy shows once a call settles.  |
| Your call · in flight                                            | Waiting for the result                    |
| Click here to make your first prediction                         | Make a call                               |
| Oops, looks like the market closed.                              | Calls are closed. Waiting for the result. |
| Congratulations on your win!                                     | Called it. +240 VXP.                      |
| Your prediction has been submitted.                              | Locked in.                                |
| CBF squad announcement (Source)                                  | Source: CBF, squad announcement           |

### 2.3 Canonical strings

Kept word for word (older lines such as "Nothing here. Yet.", "Fresh
start." and "Bold." are not canon: each screen that still shows one gets it
rewritten in its area's pass):

- `Call it.` and `Have an opinion? Call it.`: the brand line and the
  footer tagline.
- `VICI, the social prediction market.`: the one-line description.
- `Veni · Vidi · Vici`: colophon and share-card footer.
- `Called it`: a call that settled on your side.
- `Locked in.`: a call just placed.
- `Calls paused.` and `Calls are closed. Waiting for the result.`: a
  market that takes no calls.

**Affiliation slot labels** (`profile.dashboard.affiliations.*`): personal,
possessive framing rather than dry category nouns: **Alma Mater** (university,
kept in every locale), **Citizen** (country), **Residence** (city),
**Workplace** (company). The picker still uses the plain category nouns
(`worlds.picker.*`: "University", "Country").

### 2.4 No emoji, ever

Quoting the source: _"No emoji, ever. Use a glyph (·, →, ↑, ↓) or a
small icon. The brand carries weight by what it omits."_

**Approved typographic glyphs** (use these in copy and in compact UI):

```
·   →   ↑   ↓   ∞   ◎   ★   ⚡   ⌬   ⊿   ✦   ◐   ⧖   ⌘   ✓   –
```

**Forbidden in user-facing surfaces:**

- 🔥 → use [`StreakFlame`](../../../src/lib/components/characters/StreakFlame.svelte)
  or `FlameChar.svelte` (the animated character).
- 🥇🥈🥉 → use a tabular rank numeral (`1` / `2` / `3`) on a tinted chip.
- 📈 → use `↑` glyph or an icon component.
- 👤 → use the user's initials in an avatar tile, or
  [`IconRobot`](../../../src/lib/components/icons/IconRobot.svelte) for
  anonymous principals.
- 🎉 ✨ 🏆 etc. → no celebratory pictographs. Let XP, copy, and motion
  carry the moment.

Country flags **now render via
[`CountryFlag.svelte`](../../../src/lib/components/ui/CountryFlag.svelte)**,
a `<img>` backed by the lipis/flag-icons 4x3 SVG set shipped under
[`#lib/assets/flags/`](../../../src/lib/assets/flags/) and indexed
through [`COUNTRY_FLAGS`](../../../src/lib/constants/country-flags.constants.ts).
Same pattern as the `control-panel` repo. Pass the ISO-3166 alpha-2
code (e.g. `<CountryFlag countryCode={team.id} />`). The emoji `glyph`
strings still on country records in
[`worlds-affiliations.constants.ts`](../../../src/lib/constants/worlds-affiliations.constants.ts)
and
[`featured-event.constants.ts`](../../../src/lib/constants/featured-event.constants.ts)
are now unused at render time and can be stripped on the next data
migration. **Never set a coloured background box behind a flag**: flags
are already colourful and a tinted tile muddies them. Render the flag on
the surface itself (a transparent layout container is fine); the country
slot, picker, battle rows, and onboarding previews all follow this.
Achievement emblems (`◎ ★ ⚡ ⌬ ⊿ ✦ ◐ ⧖ ⌘` in
[`achievements.constants.ts`](../../../src/lib/constants/achievements.constants.ts))
are part of the approved glyph set and stay.

---

## 3. Logo

The wordmark is **type-set**, not custom letterforms. It travels as
text. In product, it ships as a `<span>`
([`Logo.svelte`](../../../src/lib/components/layout/Logo.svelte)), not
as artwork.

- **Every wordmark in the DOM renders `<Logo>`**: the desktop nav, the
  Flow top bar, sign-in, onboarding, the landing top bar and footer. A
  surface that needs another size or the fixed reversed colour passes
  `size` / `tone`; it never draws a second mark.
- **The PNGs** (`static/branding/vici-wordmark-{black,parchment}.png`)
  are for surfaces with no DOM font: share cards, OG images, email.
- **The SVGs** next to them set the mark as a `<text>` element, so as an
  `<img>` they render in a fallback face. Never use them that way.

### 3.1 Type-set spec

| Property         | Value                                         |
| ---------------- | --------------------------------------------- |
| Family           | `Hanken Grotesk`                              |
| Weight           | `700`                                         |
| Case             | `ALL CAPS`                                    |
| `letter-spacing` | `0.18em`                                      |
| Italic / skew    | **Never.**                                    |
| Effects          | No gradient, glow, drop shadow, or bevel.     |
| Lockups          | No tagline lockup. Mark stands alone.         |
| Tracking variant | Tracking is locked at 0.18em; do not deviate. |

### 3.2 Two colour variants, only

| Variant  | Use on         | Token         | Hex       |
| -------- | -------------- | ------------- | --------- |
| Primary  | Light surfaces | `--ink`       | `#0E0D0B` |
| Reversed | Dark surfaces  | `--parchment` | `#F2ECDC` |

Pure `#FFFFFF` and pure `#000000` are **not** used. **Laurel gold
(`#E2B842`) is reserved for the app-icon tile only**; never tint the
wordmark or monogram with it. Italic-laurel _"VICI."_ in the sign-in
title is an editorial moment in serif, not a recolouring of the mark.

### 3.3 Six application surfaces

The wordmark + V monogram cover every surface VICI wears:

1. **Favicon · browser**: ink tile, gold V, 14 px radius.
2. **Web push / notification**: favicon + in-the-moment voice.
3. **Social avatar**: round + square / profile + OG.
4. **Product & landing · dark**: reversed wordmark on ink.
5. **Product & landing · light**: primary wordmark on parchment.
6. **Share / OG card**: 1.91:1, dark, with ticker.

On screen the wordmark comes only in the size steps of
[`Logo.svelte`](../../../src/lib/components/layout/Logo.svelte)
(`xs` to `lg`), never below `xs`: the compact bars (Flow, onboarding)
and the landing footer set it small, as the landing design does. Where
even `xs` does not fit, use the V monogram (min 16 px). Min print:
12 mm (wordmark) · 8 mm (monogram). Clear space = the height of the
**I** stem on all four sides.

> The wordmark is `BETA` in the source book; final letterforms TBD
> before public launch. Everything else (palette, type, characters,
> motion) is locked.

---

## 4. Palette

### 4.1 Foundation: warm-not-cool, marble at dusk

Backgrounds carry a slight brown/bronze undertone. Foreground is
parchment cream, never paper-white. **One gold for the brand. One red
for editorial. Nothing else.**

| Role               | Name         | Hex       | Token            |
| ------------------ | ------------ | --------- | ---------------- |
| Primary canvas     | Ink          | `#0E0D0B` | `--ink`          |
| Hero wash          | Ink Deep     | `#080705` | `--ink-deep`     |
| Cards              | Ink Raised   | `#16140F` | `--ink-raised`   |
| Sheets / elevated  | Ink Elevated | `#1E1B14` | `--ink-elevated` |
| Primary foreground | Parchment    | `#F2ECDC` | `--parchment`    |
| Singular accent    | Laurel       | `#E2B842` | `--laurel`       |
| Editorial          | Terracotta   | `#B5462C` | `--terracotta`   |

`--laurel-deep` (`#B68B1F`) is the deeper-laurel sibling used in light /
peach themes where pure laurel reads thin.

### 4.2 Signals: three states, nothing between

Every prediction surface resolves to one of three. **Never invent a
fourth signal**: use weight, opacity, or border treatment for other
states. Each signal ships with a 12%-opacity wash for chips and pills.

| State                  | Name | Hex       | Token    | Wash token    |
| ---------------------- | ---- | --------- | -------- | ------------- |
| UP · CORRECT · CONFIRM | Yes  | `#4FD3A1` | `--yes`  | `--yes-wash`  |
| DOWN · WRONG · DENY    | No   | `#FF6B6B` | `--no`   | `--no-wash`   |
| PAUSE · DATA · NEUTRAL | Hold | `#6B9FFF` | `--hold` | `--hold-wash` |

In Tailwind, write `text-yes`, `bg-no-wash`, `border-hold`. Never reach
for `text-[var(--yes)]` or arbitrary hexes; see
[stack-and-patterns rules](./stack-and-patterns.md#tailwind-v4--design-tokens).

### 4.3 Appearance modes

Three modes via `data-theme` on `<html>`. Theme state lives in
[`src/lib/stores/theme.store.ts`](../../../src/lib/stores/theme.store.ts);
the canonical picker is
[`AppearancePicker.svelte`](../../../src/lib/components/ui/AppearancePicker.svelte).

| Mode    | Register                              | Accent rule                                                        |
| ------- | ------------------------------------- | ------------------------------------------------------------------ |
| `dark`  | The default. Marble at 2 a.m.         | `--laurel` pure.                                                   |
| `light` | Editorial alternate. Parchment / ink. | `--laurel` pure. Soft drop-shadow elevation; "The Economist".      |
| `peach` | Warm coral blush.                     | `--laurel-deep` (`#B68B1F`) so gold holds contrast on warm canvas. |

### 4.4 Extended palettes (in product, off-book)

These extend the brand for surfaces the source book doesn't cover.
Live in [`src/app.css`](../../../src/app.css) unless noted:

- **Category accents**: one color per taxonomy macro, in `MACRO_COLORS`
  in [`market-taxonomy.constants.ts`](../../../src/lib/constants/market-taxonomy.constants.ts),
  read through `macroColor` / `microColor` to tint market category chips
  and the Flow card. Not foundation; can be retuned per category without
  touching brand.
- **Character accents** (`--char-vici`, `--char-oracle`, …): see §6.
- **Generative artwork palettes** in
  [`flow-art.utils.ts`](../../../src/lib/utils/flow-art.utils.ts):
  per-category, per-theme, per-state (neutral / won / lost). The brand
  accent in those palettes always resolves from `--laurel` /
  `--laurel-deep`.

Third-party marks (Internet Computer, Google, Apple, sports
team colours) **keep their own brand colours** in every theme. Don't
recolour them with VICI tokens.

---

## 5. Typography: Serif. Sans. Data.

A strict triad. Editorial italic for big moments, warm grotesk for UI,
and the same grotesk with tabular figures for every probability,
timestamp, and VXP value. Mixing within a line is on-brand: _"You were"_
early. _"By"_ 4 hours.

### 5.1 Families and roles

| Role      | Family             | Where it lives in CSS |
| --------- | ------------------ | --------------------- |
| Editorial | `Instrument Serif` | `var(--font-serif)`   |
| UI        | `Hanken Grotesk`   | `var(--font-display)` |
| Data      | `Hanken Grotesk`   | `var(--font-data)`    |
| Code      | `JetBrains Mono`   | `var(--font-mono)`    |

The data role reads the text face through its own token, so the figures
can move to another face in one edit. All three families are self-hosted
under `static/fonts/`; see the `@font-face`
block at the top of [`src/app.css`](../../../src/app.css).

### 5.2 Headline face

The triad sets everything people read in a line; headings get one
display face on top of it, in the app and on the signed-out landing
alike.

| Role     | Family                | Weights                      | Where it lives in CSS  |
| -------- | --------------------- | ---------------------------- | ---------------------- |
| Headline | `Bricolage Grotesque` | 500 / 700 / 800, opsz 12..96 | `var(--font-headline)` |

**Where it applies.** Every element that names a screen, a section, a
sheet or a market:

| Headline role             | Examples                                                       | How it gets the face                                 |
| ------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| Screen title              | the `ScreenHeader` section title, page `<h1>`s                 | `h1`..`h6` base rule in `src/app.css`                |
| Section and sheet heading | modal and sheet `<h2>`s, empty-state titles, editor titles     | the base rule, or `var(--font-headline)` when scoped |
| Market title              | the Flow card question, the market detail title, a markets row | `var(--font-headline)` / the `font-headline` utility |
| Landing headline          | landing cards, stamps and board titles                         | `var(--font-headline)`                               |

What stays out: eyebrows and small labels (UI), the serif roles of § 5.3
(an `<h1>` that carries `.serif-italic` or `.display` keeps the serif),
body copy, people's names and figures (§ 5.1 data role). A heading
element styled as an eyebrow keeps its class's face, because the base
rule sits in `@layer base` and any class that names a face wins.

- The file is variable on weight (200..800) and optical size; browsers
  pick the optical cut from the rendered size, so a 96px heading and a
  14px supporting line both read as drawn for their size. Use 500 for
  supporting lines, 600 for in-app titles, 700 / 800 for landing
  headlines.
- Its default figures are proportional: a numeral set in the headline
  face takes `font-variant-numeric: tabular-nums`.
- The token lives in `@theme` in [`src/app.css`](../../../src/app.css),
  so Tailwind also generates a `font-headline` utility. The fallback
  keeps the layout close while the file swaps in: `--font-headline`
  falls back to Hanken Grotesk.
- It is a self-hosted Latin-subset woff2 under `static/fonts/`, SIL
  Open Font License 1.1 like the triad, preloaded in `src/app.html`
  next to Hanken Grotesk because the first signed-in screen shows a
  heading.

### 5.3 Type roles

| Role           | Family | Spec              | Helper class               |
| -------------- | ------ | ----------------- | -------------------------- |
| Hero (display) | Serif  | 88 / 128 italic   | `.display`                 |
| Section        | Serif  | 64 / 44           | `.display` (size override) |
| Pull-quote     | Serif  | 32 / 24           | `.serif-italic`            |
| Body           | UI     | 16 / 12           | _Tailwind default_         |
| Eyebrow        | UI     | 11 / 12, sentence | `.eyebrow`                 |
| Small label    | UI     | 12, sentence      | `.small-label`             |
| Body weights   | UI     | 400 → 700         | -                          |
| Probability    | Data   | tabular           | `.num`                     |
| Hero numeric   | Data   | 128 / 1           | `.display-num`             |
| VXP delta      | Data   | `+240 VXP`        | `.num`                     |
| Volume         | Data   | `2.4M vol`        | `.num`                     |

Every probability, timestamp, and VXP value uses the `.num` class (or
one of its display siblings) so digits stay tabular: columns of figures
line up and a ticking value does not shift its neighbours. In CSS that
is `font-family: var(--font-data)` with `font-variant-numeric:
tabular-nums`; in Tailwind, `font-data tabular-nums`. Hanken Grotesk's
default digits are already one width; the declaration keeps that true
when a face with proportional figures (Bricolage Grotesque on a
headline numeral) sets the number.

**Code** is the one place mono stays: principals, wallet and email
addresses (shown or typed), links meant to be copied, invite and
one-time codes, and admin code views use the `.code` class
(`var(--font-mono)` with a slashed zero). They are read, compared or
typed one character at a time, where `0` / `O` and `1` / `l` must
never blur, and nobody adds them up, so they do not follow the figures.
An input whose own rule sets `font: inherit` outranks the global class,
so it names `var(--font-mono)` in that rule instead. Never use
`--font-mono` for a number a person reads as a quantity.

---

## 6. Iconography

### 6.1 System

> **One style. Stroke 1.6. No emoji.**

A single Lucide-style family, custom-drawn for consistency at 1.6
stroke. Brand-specific glyphs (laurel, signals, flame, VXP-chevron)
sit alongside. Unicode (`· → ↑ ↓ ∞`) is typographic and is encouraged
in copy.

Canonical icon vocabulary (per the source book's icon grid):

```
laurel · signal-yes · signal-no · signal-hold · flame · vxp-chev ·
flow · market · profile · ranks · wallet · search · clock · bell ·
target · lock
```

In the repo, branded glyphs live in
[`src/lib/components/icons/`](../../../src/lib/components/icons/):

- [`IconIC`](../../../src/lib/components/icons/IconIC.svelte) /
  `IconGoogle` / `IconPasskey` / `IconRobot`

The streak flame is
[`StreakFlame`](../../../src/lib/components/characters/StreakFlame.svelte),
in `characters/` next to `FlameChar.svelte`.

For everything else, reach for `@lucide/svelte`, the project standard.
When you add a bespoke brand glyph, register it in
[`reusability.md`](./reusability.md).

### 6.2 The menu toggle (2-stroke)

The hamburger / close menu is the one motion icon called out by the
source book:

| Property              | Value                                                         |
| --------------------- | ------------------------------------------------------------- |
| Resting state         | Two horizontal strokes at `y=12`, offset `±3 px`              |
| Press behaviour       | Each line translates back to centre, rotates `±45°` into an X |
| `stroke-width`        | `1.8`                                                         |
| `linecap`             | `round`                                                       |
| `transition` duration | `240ms`                                                       |
| Easing                | `cubic-bezier(0.2, 0.7, 0.2, 1)` (matches `--ease-vici`)      |

---

## 7. Characters

The cast lives in the gamification layer. **Roles, not personalities.**
They never appear together as a team; each owns a single moment in the
loop and the rest stay off-stage. Archivist is held in v2 reserve.

| Character                | Role                                                                                                                 | Accent                          | Lives in                                                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **VICI**                 | Your guide. First launch, daily check-in, level-ups. _"Welcome back. 12 markets close today."_                       | `--char-vici` (#B7B0E8)         | [`ViciChar.svelte`](../../../src/lib/components/characters/ViciChar.svelte)                                                                 |
| **Oracle**               | Seer of outcomes. Resolution, weekly review, accuracy reports. _"You called it. The crowd was 18 h late."_           | `--char-oracle` (laurel)        | [`OracleChar.svelte`](../../../src/lib/components/characters/OracleChar.svelte)                                                             |
| **Trickster**            | Loves the contrarian. Appears only when you predict against the crowd. _"Only 18% agree. Bold."_                     | `--char-trickster` (warm coral) | [`TricksterChar.svelte`](../../../src/lib/components/characters/TricksterChar.svelte)                                                       |
| **Flame**                | Fuel of streaks. _"Twelve days. Don't break."_ Five stages: spark · ember · flame · blaze · inferno. **Never dark.** | `--char-flame`                  | [`FlameChar.svelte`](../../../src/lib/components/characters/FlameChar.svelte) + [`streak.utils.ts`](../../../src/lib/utils/streak.utils.ts) |
| Archivist _(v2 reserve)_ | -                                                                                                                    | `--char-archivist`              | -                                                                                                                                           |

Priority resolver, beat ordering, and motion choreography live in
[`design.md §7`](./design.md#7-flow-mode-rules). Don't restate it here.

---

## 8. Motion: restraint as a feature

The brand book's motion principles are mirrored in product as the
Flow-Mode rules. The headlines, repeated so they live near the brand:

- **Affirm, don't narrate.** A motion earns its place by adding
  something a number can't.
- **Scarcity protects meaning.** Routine swipes are silent on the
  character layer. Characters appear at milestones, state changes,
  and resolution events.
- **Speed is a feeling.** Reactive motion fires within 80–150 ms.
- **Defended territory.** Each character owns one moment. They never
  cross.
- **Negative states deserve motion.** None borrow celebratory
  vocabulary; none go silent.

**Overshoot is a budget, spent by frequency.** How a moment is allowed
to move depends on how often it happens:

- **Rare peaks**: an achievement unlock, an end-of-session celebration
  _may_ spring / overshoot. They fire seldom enough to earn the
  flourish.
- **Frequent rewards** (a call settling, a routine grant) settle
  **without** overshoot. Repetition turns a bounce into noise.
- **Direct-action confirmations** (a button press, a swipe commit)
  keep a **small tactile pop**: enough to read as "registered", never a
  full bounce.

**Reduced motion is non-negotiable.** Every animation and transition
must disable under reduced motion, idle loops, celebration beats, and
incidental transitions alike. Gate CSS with `@media
(prefers-reduced-motion: reduce)`; gate JS-driven Svelte transitions
with `prefersReducedMotion()` from
[`reduced-motion.utils.ts`](../../../src/lib/utils/reduced-motion.utils.ts).

Curves and durations live in [`src/app.css`](../../../src/app.css):
`--ease-vici`, `--ease-quick`, `--ease-stage`, and the `--d-*` /
`--dur-*` duration scale (the `MOTION PRINCIPLE` comment block sits
beside them). Named haptic patterns live in
[`haptics.utils.ts`](../../../src/lib/utils/haptics.utils.ts): call
them by name, never by raw ms.

---

## 9. Source-of-truth map

| Concern               | File                                                                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palette + type tokens | [`src/app.css`](../../../src/app.css)                                                                                                              |
| Wordmark              | [`Logo.svelte`](../../../src/lib/components/layout/Logo.svelte)                                                                                    |
| Logo & icon assets    | `static/branding/*`                                                                                                                                |
| Theme store + picker  | [`theme.store.ts`](../../../src/lib/stores/theme.store.ts) · [`AppearancePicker.svelte`](../../../src/lib/components/ui/AppearancePicker.svelte)   |
| Characters            | [`src/lib/components/characters/`](../../../src/lib/components/characters/)                                                                        |
| Branded icons         | [`src/lib/components/icons/`](../../../src/lib/components/icons/)                                                                                  |
| Generative artwork    | [`flow-art.utils.ts`](../../../src/lib/utils/flow-art.utils.ts) · [`FlowArtFrame.svelte`](../../../src/lib/components/artwork/FlowArtFrame.svelte) |
| Haptics               | [`haptics.utils.ts`](../../../src/lib/utils/haptics.utils.ts)                                                                                      |
| Sound                 | [`flow-sound.utils.ts`](../../../src/lib/utils/flow-sound.utils.ts)                                                                                |
| Flow Mode rules       | [`design.md §7`](./design.md#7-flow-mode-rules)                                                                                                    |
| Brand book (source)   | off-repo · request from the brand owner                                                                                                            |

---

## 10. Known surfaces that still drift

Treat this list as the brand-alignment backlog. When a row is closed,
delete it here; the commit that closed it is the record.

| Surface                                                                                 | Drift                                                                         | Suggested fix                                                                                                                                     |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`social-premium.constants.ts`](../../../src/lib/constants/social-premium.constants.ts) | Food/drink emoji presets (`🍕 🍺 ☕ 🥂 🍝`) used as the gift visual identity. | Replace with line-art glyphs from the icon family (coffee, beer, pizza, glass, pasta) or render the label only. Coordinate with the gifting flow. |
| Light/dark icon parity                                                                  | When new bespoke icons are added, confirm strokes hold at 1.6 in both themes. | Add a visual test once the test runner lands ([`testing.md`](./testing.md)).                                                                      |

---

## Meta

When the brand book is updated, refresh this file in the same PR and
note the new edition in the header. When the implementation diverges
from this file, the implementation is the bug; open an alignment PR
that updates the surface, not this doc.
