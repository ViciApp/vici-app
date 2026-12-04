import { PRELOADED_FONTS } from '#lib/constants/fonts.constants.ts';
import { fontPreloadLinks } from '#lib/utils/font-preload.utils.ts';
import { landingCoverShellScript } from '#lib/utils/landing-cover-shell.utils.ts';
import type { Handle } from '@sveltejs/kit/hooks';

/**
 * Where the app shell (`src/app.html`) carries the landing's title cover:
 * the marker is replaced with the cover's inline script, so the cover is on
 * screen at the first paint, before the app's code loads. The static build
 * renders the shell through this hook too.
 */
const LANDING_COVER_MARKER = '<!-- landing-cover -->';

/**
 * Where the shell's head preloads the first screen's fonts: their files are
 * served under hashed names, which only the build knows.
 */
const FONT_PRELOADS_MARKER = '<!-- font-preloads -->';

const FONT_PRELOADS = fontPreloadLinks(PRELOADED_FONTS);

let coverScript: Promise<string> | undefined;

export const handle: Handle = async ({ event, resolve }) => {
	coverScript ??= landingCoverShellScript();

	const script = await coverScript;

	return await resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace(FONT_PRELOADS_MARKER, FONT_PRELOADS).replace(LANDING_COVER_MARKER, script)
	});
};
