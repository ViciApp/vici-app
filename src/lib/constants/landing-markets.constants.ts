/**
 * The two ways the landing Markets view lays out: the front page or the
 * table. A wide screen opens on the table, a phone on the front page; a
 * layout the visitor picked wins. The default is decided once, when Markets
 * opens; under 900px the front page shows whatever was picked, since the
 * table needs the width of its side panel.
 */
export const LANDING_MARKETS_LAYOUTS = ['front', 'table'] as const;

export type LandingMarketsLayout = (typeof LANDING_MARKETS_LAYOUTS)[number];

/** Narrower than this, Markets is the phone layout: one column, the front page, the detail as a sheet. */
export const LANDING_MARKETS_PHONE_QUERY = '(max-width: 900px)';

/** Per-viewer convenience: the layout last picked on a wide screen. Device-level, not identity-scoped. */
export const LANDING_MARKETS_LAYOUT_STORAGE_KEY = 'vici.landing.markets.layout';

/**
 * A tapped Yes / No stays held while the claim it opens is up; if the claim
 * has not opened by then, it lets go.
 */
export const LANDING_MARKETS_HOLD_MS = 1500;

/**
 * A row's price that moves flashes the side it moved to for this long, then
 * fades back to its own colour.
 */
export const LANDING_MARKETS_PRICE_FLASH_MS = 80;

/** Tiles in "Moving now". */
export const LANDING_MOVERS_LIMIT = 4;

/**
 * How many of the most traded markets have their day read for "Moving now":
 * one history read each, so the set stays bounded however large the catalog.
 */
export const LANDING_MOVERS_CANDIDATES = 12;

/**
 * Query parameter naming the market a landing link opens (`/?m=<slug~id8>`):
 * the lead card of the deck. The share link itself is `/m/<slug~id8>`
 * (`marketShareUrl`), which sends a signed-out visitor here; `/?m=` stays
 * an alias of it.
 */
export const LANDING_MARKET_PARAM = 'm';

/** Query parameter opening the landing on one of its views (`/?view=markets`). */
export const LANDING_VIEW_PARAM = 'view';

/** The landing's two views, switched from the top bar. */
export const LANDING_VIEWS = ['cards', 'markets'] as const;

/**
 * Query parameter opening the claim capsule (`/?claim=1`): where every
 * signed-out call and every invite or league link outside the landing leads.
 */
export const LANDING_CLAIM_PARAM = 'claim';

/** How long the share button's status label stays up: the confirmation, and the link to copy by hand. */
export const LANDING_SHARE_COPIED_MS = 2_000;
export const LANDING_SHARE_MANUAL_MS = 6_000;

/**
 * Phones: the search bar hides while the list scrolls down and comes back on
 * a scroll up. It always shows while the list is less than this far from its
 * top.
 */
export const LANDING_SEARCH_SHOWN_NEAR_TOP_PX = 40;

/** The search bar hides once the list has scrolled down more than this in one go. */
export const LANDING_SEARCH_HIDE_AFTER_PX = 24;

/** The search bar returns once the list has scrolled up more than this in one go. */
export const LANDING_SEARCH_SHOW_AFTER_PX = 8;

/** The search hint alternates its word ("markets", "@friends") this often. */
export const LANDING_SEARCH_HINT_EVERY_MS = 3000;
