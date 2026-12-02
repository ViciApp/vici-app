import { PublicPath } from '#lib/constants/routes.constants.ts';
import { DAY_IN_MS } from '#lib/constants/time.constants.ts';

/**
 * The landing's one ease-out, for every transition and animation it runs.
 * Set on the landing's root as `--lp-out`, which the components' styles read.
 */
export const LANDING_EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** The calls a signed-out visitor made on the landing, kept for the claim that follows. */
export const LANDING_CALLS_STORAGE_KEY = 'vici.landing.calls.v1';

/** Only the latest calls are kept: the claim carries a handful, not a history. */
export const LANDING_CALLS_MAX = 10;

/** A call older than this is forgotten: its price no longer says anything. */
export const LANDING_CALLS_TTL_MS = 7 * DAY_IN_MS;

/** Set once a visitor has touched the deck, so a later visit skips its introduction. */
export const LANDING_DECK_SEEN_STORAGE_KEY = 'vici.landing.deck-seen.v1';

/**
 * The title cover plays once per browser tab: this session flag says it has.
 * `?intro` on the landing's URL plays it again.
 */
export const LANDING_COVER_PLAYED_SESSION_KEY = 'vici.landing.cover-played.v1';
export const LANDING_COVER_REPLAY_PARAM = 'intro';

/**
 * The title cover's timeline, from its first frame: the question, then the
 * answer at `CALL_AT`, the pass through its marked letter at `THROUGH_AT`, the
 * card's text back at `REVEAL_AT`, the cover gone at `END_AT`. With reduced
 * motion there is no pass: the cover fades at `REDUCED_FADE_AT`. A tap or a
 * key fades it in `SKIP_FADE`. The page's own pieces settle in `SETTLE` after.
 */
export const LANDING_COVER_CALL_AT_MS = 2400;
export const LANDING_COVER_THROUGH_AT_MS = 5000;
export const LANDING_COVER_REVEAL_AT_MS = 6100;
export const LANDING_COVER_END_AT_MS = 6600;
/** The cover passes into the first card once the deck has answered (its first
 * card up, or no card to show). On a slow connection it holds on its call, with
 * its loading line, as long as that takes: this mark is only the safety net
 * for a connection that never answers. */
export const LANDING_COVER_GATE_CAP_AT_MS = 30_000;
export const LANDING_COVER_REDUCED_FADE_AT_MS = 5200;
export const LANDING_COVER_SKIP_FADE_MS = 210;
export const LANDING_COVER_SETTLE_MS = 560;

/** The pass goes through this height of the marked letter, from its top. */
export const LANDING_COVER_THROUGH_ORIGIN_Y = 0.55;

/** How long the top-bar button reads "Shared" after a market's link was shared. */
export const LANDING_SHARE_NUDGE_MS = 4200;

/** A Markets Yes / No shows its pressed state before the claim capsule opens over it. */
export const LANDING_MARKETS_ACK_DELAY_MS = 170;

/**
 * The deck card that floats into the Markets lead: the whole flight, the
 * card's own text leaving first, the footage veil lifting, and the final
 * cross-fade into the lead's artwork.
 */
export const LANDING_FLOAT_MS = 620;
export const LANDING_FLOAT_TEXT_FADE_MS = 150;
export const LANDING_FLOAT_VEIL_FADE_MS = 380;
export const LANDING_FLOAT_LAND_FADE_MS = 120;
export const LANDING_FLOAT_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';

/**
 * On a phone the lead's picture is nearly screen-wide, so the flight is
 * mostly a crop: it takes longer, pulls back first (to `scale` with rounded
 * corners, by `offset` of the flight), and the picture settles from
 * `scale` as the card lands.
 */
export const LANDING_FLOAT_PHONE_MS = 820;
export const LANDING_FLOAT_PULL = {
	offset: 0.18,
	scale: 0.94,
	radiusPx: 28,
	easing: 'cubic-bezier(0.3, 0, 0.2, 1)'
} as const;
export const LANDING_FLOAT_SETTLE = {
	scale: 1.03,
	durationMs: 320,
	easing: LANDING_EASE_OUT
} as const;

/**
 * Meanwhile Markets holds its content back: it starts rising in this long
 * before the card lands, and the rise is over this long after it starts.
 */
export const LANDING_MARKETS_REVEAL_LEAD_MS = 140;
export const LANDING_MARKETS_REVEAL_MS = 1100;

/**
 * The last card passed, not called: no card floats. Markets rises in from
 * `LANDING_MARKETS_RISE_PX` below, following the swipe, `RISE_DELAY` after
 * the pass.
 */
export const LANDING_MARKETS_RISE_DELAY_MS = 240;
export const LANDING_MARKETS_RISE_MS = 480;
export const LANDING_MARKETS_RISE_PX = 56;

/** How long a lifted card waits for Markets to show its lead before it gives up and fades. */
export const LANDING_FLOAT_WAIT_MS = 1500;
export const LANDING_FLOAT_MISS_FADE_MS = 200;

/** Markets mounts in the background once the page is idle after the cover, at the latest this long after. */
export const LANDING_MARKETS_WARM_TIMEOUT_MS = 2000;

/** Corner radius of the Markets lead artwork the card lands on. */
export const LANDING_FLOAT_LAND_RADIUS_PX = 14;

/** The deck card scales around this point (`transform-origin: 50% 60%`). */
export const LANDING_FLOAT_ORIGIN_Y = 0.6;

/** Literal paths, so the landing does not bundle the legal texts. */
export const LANDING_TERMS_PATH = `${PublicPath.Info}/terms` as const;

/**
 * The landing's link preview: the card under `static/` and its headline. A
 * link preview is read from the built shell, before the app or a locale
 * exists, so the headline is English and lives here, not in the catalogs.
 * Written into the shell by `scripts/build/generate-shell-head.ts`.
 */
export const LANDING_SHARE_IMAGE_PATH = '/branding/landing-share.jpg';
export const LANDING_SHARE_IMAGE_TYPE = 'image/jpeg';
export const LANDING_SHARE_IMAGE_WIDTH = 1200;
export const LANDING_SHARE_IMAGE_HEIGHT = 630;
export const LANDING_SHARE_TITLE = 'VICI. Call it.';

/** How long a copy button reads "Copied" before it reads its label again. */
export const LANDING_COPIED_MS = 1600;

/** The investor data room; it asks for its access code itself. */
export const LANDING_DATA_ROOM_URL = 'https://deck.vici.app';

/**
 * A landing sheet's springs and gesture: it rises from its own height, falls
 * to its height plus `closeOvershootPx` and unmounts after `closeMs`; a drag
 * down past `dismissFraction` of its height, or flung faster than
 * `dismissVelocity` px/s, closes it, and a pull up rubber-bands over
 * `rubberPx`.
 */
export const LANDING_SHEET_MOTION = {
	open: { response: 0.36, damping: 1 },
	close: { response: 0.3, damping: 1 },
	closeMs: 240,
	closeOvershootPx: 40,
	closeMinVelocity: 600,
	dismissVelocity: 500,
	dismissFraction: 0.4,
	keepVelocity: -200,
	flickBackVelocity: -600,
	flickBackDamping: 0.8,
	rubberPx: 400
} as const;
