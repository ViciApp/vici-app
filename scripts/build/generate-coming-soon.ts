#!/usr/bin/env tsx
/**
 * Coming-soon site: the static pages the web image serves at vici.app while
 * the app itself lives on staging (`WEB_MODE=coming-soon` in `Dockerfile.web`).
 *
 * One page for every address, plus the Terms of Service and the Privacy
 * Policy, which must stay reachable whatever the app's state. No script, no
 * call to the API: plain HTML styled with the brand tokens and fonts of
 * `src/app.css`, read from there so a token change reaches these pages too.
 * Copy comes from the English catalog, the legal bodies from
 * `legal-docs.constants`, as the app renders them.
 *
 * Writes `build-coming-soon/`, which `Dockerfile.web` copies into nginx
 * next to `nginx.coming-soon.conf`. It fails when a token or a font it
 * reads is missing from `src/app.css`.
 */

import { BRAND_WORDMARK, pageTitle } from '#lib/constants/brand.constants.ts';
import { INFO_EMAIL } from '#lib/constants/contact.constants.ts';
import { PRIVACY, TERMS } from '#lib/constants/legal-docs.constants.ts';
import { PublicPath } from '#lib/constants/routes.constants.ts';
import type { InfoDoc } from '#lib/types/info-doc.ts';
import { t, type MessageKey } from '#lib/utils/i18n.utils.ts';
import { isNullish } from '@dfinity/utils';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STATIC_DIR = join(ROOT_DIR, 'static');
const SRC_DIR = join(ROOT_DIR, 'src');
const OUT_DIR = join(ROOT_DIR, 'build-coming-soon');

/** The legal pages these pages link to, served at the app's own paths. */
const LEGAL_DOCS: readonly InfoDoc[] = [TERMS, PRIVACY];

/** Every token the stylesheet below reads, as `src/app.css` declares it. */
const TOKENS = [
	'--ink',
	'--parchment',
	'--parchment-dim',
	'--parchment-mute',
	'--ink-line-strong',
	'--font-display',
	'--font-headline'
] as const;

/** The faces the pages set: the UI face (wordmark, text) and the headline face. */
const FONT_FAMILIES = ['Hanken Grotesk', 'Bricolage Grotesque'] as const;

/** Files under `static/` the pages load besides the fonts, copied as they are. */
const STATIC_ASSETS = ['badges', 'favicon.png', 'branding/vici-favicon.svg'] as const;

/** The English copy: the pages carry no script to pick the visitor's locale. */
const en = (key: MessageKey): string => t({ locale: 'en', key });

const escapeHtml = (value: string): string =>
	value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');

const readTokens = (css: string): string =>
	TOKENS.map((token) => {
		const match = css.match(new RegExp(`^\\s*${token}:\\s*([^;]+);`, 'm'));

		if (isNullish(match)) {
			throw new Error(`[coming-soon] token ${token} missing from src/app.css`);
		}

		return `${token}: ${match[1].replace(/\s+/g, ' ').trim()};`;
	}).join('\n\t\t');

const readFontFaces = (css: string): string[] => {
	const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];

	return FONT_FAMILIES.map((family) => {
		const face = faces.find((block) => block.includes(`font-family: '${family}'`));

		if (isNullish(face)) {
			throw new Error(`[coming-soon] @font-face for ${family} missing from src/app.css`);
		}

		return face;
	});
};

/** A face's `url(...)`, which `src/app.css` gives relative to `src/`. */
const FONT_URL = /url\('([^']+)'\)/g;

/** Where these pages serve a font file: the app serves it under a hashed name only its build knows. */
const servedFontPath = (path: string): string => `fonts/${basename(path)}`;

/** The font files the faces load: where each is in the repo and where these pages serve it. */
const fontFiles = (faces: string[]): { source: string; served: string }[] =>
	faces.flatMap((face) =>
		[...face.matchAll(FONT_URL)].map(([, path]) => ({
			source: join(SRC_DIR, path),
			served: servedFontPath(path)
		}))
	);

/** A face pointing at the font file these pages serve. */
const servedFace = (face: string): string =>
	face.replace(FONT_URL, (_, path: string) => `url('/${servedFontPath(path)}')`);

const renderStyles = ({
	css,
	faces
}: {
	css: string;
	faces: string[];
}): string => `${faces.map(servedFace).join('\n')}
:root {
		${readTokens(css)}
}
* { box-sizing: border-box; }
html, body { margin: 0; }
body {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	background: var(--ink);
	color: var(--parchment);
	font-family: var(--font-display);
	line-height: 1.55;
}
a { color: inherit; }
.wordmark {
	font-weight: 700;
	letter-spacing: 0.18em;
	text-transform: uppercase;
	text-decoration: none;
}
.soon {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 1.25rem;
	padding: 2rem;
	text-align: center;
}
.soon .wordmark { font-size: 3rem; }
.soon h1 {
	margin: 0;
	font-family: var(--font-headline);
	font-weight: 500;
	font-size: 1.5rem;
	color: var(--parchment-dim);
}
.soon p { margin: 0; color: var(--parchment-mute); }
footer {
	display: flex;
	justify-content: center;
	gap: 1.5rem;
	padding: 1.5rem;
	font-size: 0.875rem;
	color: var(--parchment-mute);
}
.doc { max-width: 64ch; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
.doc header { padding-bottom: 1.5rem; border-bottom: 1px solid var(--ink-line-strong); }
.doc .wordmark { font-size: 1.25rem; }
.doc .eyebrow { margin: 2rem 0 0.25rem; font-size: 0.8125rem; color: var(--parchment-mute); }
.doc h1, .doc h2 { font-family: var(--font-headline); font-weight: 600; }
.doc h1 { margin: 0; font-size: 2rem; }
.doc h2 { margin: 2rem 0 0.5rem; font-size: 1.125rem; }
.doc p, .doc li { color: var(--parchment-dim); }
.doc .lede { color: var(--parchment); }
.doc img { max-width: 16rem; height: auto; }
`;

const renderBlock = (block: InfoDoc['blocks'][number]): string => {
	const text = (
		source: { key: MessageKey; params?: Record<string, string | number> } | { text: string }
	) =>
		escapeHtml(
			'text' in source ? source.text : t({ locale: 'en', key: source.key, params: source.params })
		);

	switch (block.kind) {
		case 'lede':
			return `<p class="lede">${text(block)}</p>`;
		case 'h':
			return `<h2>${text(block)}</h2>`;
		case 'p':
			return `<p>${text(block)}</p>`;

		case 'list': {
			const items = 'items' in block ? block.items : block.itemKeys.map((key) => en(key));

			return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
		}

		case 'mail':
			return `<p><a href="mailto:${escapeHtml(block.text)}">${escapeHtml(block.text)}</a></p>`;
		case 'link':
			return `<p><a href="${escapeHtml(block.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(block.text)}</a></p>`;
		case 'badge':
			return `<p><a href="${escapeHtml(block.href)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" width="${block.width}" height="${block.height}" loading="lazy"></a></p>`;
	}
};

const legalPath = ({ slug }: InfoDoc): string => `${PublicPath.Info}/${slug}`;

const legalTitle = (doc: InfoDoc): string => ('title' in doc ? doc.title : en(doc.titleKey));

const legalEyebrow = (doc: InfoDoc): string =>
	'eyebrow' in doc ? doc.eyebrow : en(doc.eyebrowKey);

const renderFooter = (): string => `<footer>
	<a href="${legalPath(TERMS)}">${escapeHtml(en('footer.terms'))}</a>
	<a href="${legalPath(PRIVACY)}">${escapeHtml(en('footer.privacy'))}</a>
</footer>`;

const renderPage = ({ title, body }: { title: string; body: string }): string => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="/branding/vici-favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="stylesheet" href="/coming-soon.css">
</head>
<body>
${body}
</body>
</html>
`;

const renderComingSoon = (): string =>
	renderPage({
		title: pageTitle(en('coming_soon.title')),
		body: `<main class="soon">
	<span class="wordmark">${BRAND_WORDMARK}</span>
	<h1>${escapeHtml(en('coming_soon.title'))}</h1>
	<p>${escapeHtml(en('coming_soon.contact'))} <a href="mailto:${INFO_EMAIL}">${INFO_EMAIL}</a></p>
</main>
${renderFooter()}`
	});

const renderLegal = (doc: InfoDoc): string =>
	renderPage({
		title: pageTitle(legalTitle(doc)),
		body: `<main class="doc">
	<header><a class="wordmark" href="/">${BRAND_WORDMARK}</a></header>
	<p class="eyebrow">${escapeHtml(legalEyebrow(doc))}</p>
	<h1>${escapeHtml(legalTitle(doc))}</h1>
	${doc.blocks.map(renderBlock).join('\n\t')}
</main>
${renderFooter()}`
	});

const googleVerificationFiles = (): string[] =>
	readdirSync(STATIC_DIR).filter((file) => /^google[0-9a-f]+\.html$/.test(file));

const main = (): void => {
	const css = readFileSync(join(ROOT_DIR, 'src', 'app.css'), 'utf8');

	rmSync(OUT_DIR, { recursive: true, force: true });
	mkdirSync(join(OUT_DIR, PublicPath.Info), { recursive: true });

	const faces = readFontFaces(css);

	for (const asset of STATIC_ASSETS) {
		cpSync(join(STATIC_DIR, asset), join(OUT_DIR, asset), { recursive: true });
	}

	for (const { source, served } of fontFiles(faces)) {
		cpSync(source, join(OUT_DIR, served));
	}

	// Search Console keeps verifying the property while the page is up.
	for (const file of googleVerificationFiles()) {
		cpSync(join(STATIC_DIR, file), join(OUT_DIR, file));
	}

	writeFileSync(join(OUT_DIR, 'coming-soon.css'), renderStyles({ css, faces }));
	writeFileSync(join(OUT_DIR, 'index.html'), renderComingSoon());
	// Crawlers may read every page, so they see each page's noindex.
	writeFileSync(join(OUT_DIR, 'robots.txt'), 'User-agent: *\nAllow: /\n');

	for (const doc of LEGAL_DOCS) {
		writeFileSync(join(OUT_DIR, `${legalPath(doc)}.html`), renderLegal(doc));
	}

	console.log(`[coming-soon] pages written to ${OUT_DIR}`);
};

main();
