#!/usr/bin/env tsx
/**
 * Shell head step: gives the built shell the landing page's title,
 * description and link preview.
 *
 * Those values live in the English catalog (`seo.landing.*`) and the
 * landing's share-card constants, which `src/app.html` cannot import. The web
 * image serves two shells, the landing's own (`index.html`, for `/`) and the
 * SPA fallback (`200.html`, for every other address), and what a crawler or
 * a chat app's link preview reads in either is the landing page: this step
 * rewrites both in place, after `npm run build`, in `Dockerfile.web`.
 * The origin is the one `src/app.html` names in its canonical link.
 *
 * It fails the image build when a tag it rewrites is missing from a shell.
 */

import {
	LANDING_SHARE_IMAGE_HEIGHT,
	LANDING_SHARE_IMAGE_PATH,
	LANDING_SHARE_IMAGE_TYPE,
	LANDING_SHARE_IMAGE_WIDTH,
	LANDING_SHARE_TITLE
} from '#lib/constants/landing-page.constants.ts';
import { enMessages } from '#lib/constants/messages/en.ts';
import { rewriteShellHead } from '#lib/utils/shell-head.utils.ts';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const BUILD_DIR = join(SCRIPT_DIR, '..', '..', 'build');
const SHELL_PATHS = ['index.html', '200.html'].map((file) => join(BUILD_DIR, file));

const main = (): void => {
	if (!existsSync(join(BUILD_DIR, LANDING_SHARE_IMAGE_PATH))) {
		throw new Error(
			`[shell-head] link-preview image missing from build: ${LANDING_SHARE_IMAGE_PATH}`
		);
	}

	for (const path of SHELL_PATHS) {
		writeFileSync(
			path,
			rewriteShellHead({
				shell: readFileSync(path, 'utf8'),
				head: {
					title: enMessages['seo.landing.title'],
					description: enMessages['seo.landing.description'],
					shareTitle: LANDING_SHARE_TITLE,
					shareImage: {
						path: LANDING_SHARE_IMAGE_PATH,
						width: LANDING_SHARE_IMAGE_WIDTH,
						height: LANDING_SHARE_IMAGE_HEIGHT,
						type: LANDING_SHARE_IMAGE_TYPE
					}
				}
			})
		);
	}

	console.log('[shell-head] shell heads carry the landing page and its link preview');
};

main();
