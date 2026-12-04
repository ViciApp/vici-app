/**
 * The `<link rel="preload">` tags of the given woff2 files. A font is always
 * fetched in CORS mode, so the preload is `crossorigin` too, or the browser
 * would fetch the file a second time.
 */
export const fontPreloadLinks = (urls: readonly string[]): string =>
	urls
		.map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`)
		.join('\n');
