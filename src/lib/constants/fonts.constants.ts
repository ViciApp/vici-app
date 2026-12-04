import bricolageGrotesque from '#lib/assets/fonts/bricolage-grotesque-variable-latin.woff2?url';
import hankenGrotesk from '#lib/assets/fonts/hanken-grotesk-variable-latin.woff2?url';

/**
 * The fonts the app shell preloads: the headline face and the body face,
 * which every first screen sets. JetBrains Mono and Instrument Serif load
 * when a screen first uses them.
 */
export const PRELOADED_FONTS: readonly string[] = [bricolageGrotesque, hankenGrotesk];
