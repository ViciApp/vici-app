/**
 * Where market cover pictures are served from (`static/markets/covers/`).
 * A series' registry `banner_url` names one of these files; the app shows a
 * banner only from this folder, so a series can never make the browser load
 * a picture from another host.
 */
export const MARKET_COVER_DIR = '/markets/covers/';

/** A cover file name: lowercase words joined by hyphens, as a WebP or JPEG. */
export const MARKET_COVER_FILE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|jpg)$/;
