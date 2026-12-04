// OAuth (Google/Apple) returns to `/auth/callback/*` as a HARD document fetch
// from the IC HTTP gateway. When the gateway transiently fails (certification
// not yet settled, cold canister, boundary-node throttle), it serves its own
// "500 Internal error" page before any app JS runs, so the in-page callback
// handler never executes and the sign-in dies. This worker's first job is to
// intercept that failed navigation and serve the cached app shell, letting the
// SPA boot and finish the callback. It also keeps the hashed build assets, so
// a returning visitor does not download them again; for clips that needs the
// worker itself, because WebKit's HTTP cache keeps no ranged response.
//
// Cache-scope safety: the ONLY things cached are (a) the immutable,
// content-hashed Vite `build` assets and (b) the SPA shell HTML. We never cache
// API / canister / auth / dynamic responses: they carry live per-user and
// on-chain state, and caching them would risk serving stale or incorrect
// data. Anything that is not a same-origin build asset or
// a navigation passes straight through to the network, untouched.

import {
	byteRangeResponseInit,
	byteRangeSlice,
	createSharedDownload,
	parseByteRange,
	type SharedDownload
} from '#lib/utils/byte-range.utils.ts';
import { version } from '$app/env';
import { immutable } from '$app/manifest';
import { self } from '$app/service-worker';

// Manifest paths are relative to the base path, and the worker script is
// served from the base path, so resolving against it gives the absolute
// pathname that `fetch` events carry.
const toPathname = (path: string): string => new URL(path, self.location.href).pathname;

const build = immutable.map(({ path }) => toPathname(path));

// Versioned so each deployment invalidates the previous build's assets.
const ASSET_CACHE = `vici-cache-${version}`;

// The shell lives in a SEPARATE, NON-versioned cache so the last-good shell
// survives a version bump: on the deploy that ships a new SW, the gateway may
// still be flaky for the navigation that bootstraps it. Keeping the shell out
// of the versioned cache means `activate` does not evict it, so the fallback
// stays available across upgrades.
const SHELL_CACHE = 'vici-shell';

// Clips are the heaviest assets and their hashed names outlive most deploys,
// so they are kept across versions too. `activate` drops any clip the new
// build no longer lists, which bounds this cache to the current footage.
const MEDIA_CACHE = 'vici-media';

// Stable key under which any successful navigation response is stored. Because
// the app is `prerender:false` + SPA `fallback`, every route returns the same
// shell HTML, so a single stored entry is a valid fallback for ALL routes,
// including the OAuth callback.
const SHELL_KEY = toPathname('__app_shell');

// No pre-cache at install: the worker installs on a visitor's first load,
// and fetching every bundle of every route and locale then (over 300 files,
// about 1 MB) competes with the page's own media and data reads. A bundle is
// cached when a page first asks for it, by the build-asset handler below.
self.addEventListener('install', (event) => {
	event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			const keys = await caches.keys();

			await Promise.all(
				keys
					.filter((key) => key !== ASSET_CACHE && key !== SHELL_CACHE && key !== MEDIA_CACHE)
					.map((key) => caches.delete(key))
			);

			const mediaCache = await caches.open(MEDIA_CACHE);
			const kept = await mediaCache.keys();

			await Promise.all(
				kept
					.filter(({ url }) => !BUILD_ASSETS.has(new URL(url).pathname))
					.map((request) => mediaCache.delete(request))
			);

			await self.clients.claim();
		})()
	);
});

const BUILD_ASSETS = new Set(build);

const handleNavigation = async (request: Request): Promise<Response> => {
	const shellCache = await caches.open(SHELL_CACHE);

	try {
		const res = await fetch(request);

		// Every SUCCESSFUL navigation passes through untouched, including
		// non-HTML documents (sitemap.xml, robots.txt), which the previous
		// shell-substitution turned into an SPA 404 for any browser with this
		// worker installed. Only cache a genuinely-served HTML shell (2xx +
		// text/html): a gateway error page (the 5xx we exist to mask, but
		// equally a 4xx/3xx HTML page) must never overwrite the last-good
		// shell, or the fallback would serve the wrong document and break
		// sign-in/recovery.
		const contentType = res.headers.get('content-type') ?? '';

		if (res.ok) {
			if (contentType.includes('text/html')) {
				await shellCache.put(SHELL_KEY, res.clone());
			}

			return res;
		}

		// Error response: prefer the last-good shell so the SPA still boots.
		const cached = await shellCache.match(SHELL_KEY);

		return cached ?? res;
	} catch (_err) {
		const cached = await shellCache.match(SHELL_KEY);

		return cached ?? Response.error();
	}
};

const handleBuildAsset = async (request: Request): Promise<Response> => {
	const cache = await caches.open(ASSET_CACHE);

	const cached = await cache.match(request);

	if (nonNullishResponse(cached)) {
		return cached;
	}

	try {
		const res = await fetch(request);

		// Only persist a whole successful response; caching a transient 5xx/404
		// would pin a broken asset even after the gateway recovers.
		if (res.status === 200) {
			await cache.put(request, res.clone());
		}

		return res;
	} catch (_err) {
		return Response.error();
	}
};

interface MediaDownload {
	download: SharedDownload;
	size: number;
	contentType: string;
	stored: Promise<void>;
}

interface MediaAnswer {
	response: Response;
	// Keeps the worker alive until a clip is stored, even once the page stops
	// reading it.
	stored: Promise<void>;
}

// One download per clip, shared by every range asked of it while it arrives.
const mediaDownloads = new Map<string, Promise<MediaDownload | undefined>>();

// Clips Cache Storage refused to keep (quota): without this, every later
// range of one would start another whole-file download.
const unstorableMedia = new Set<string>();

const storeMedia = async ({
	url,
	download,
	size,
	contentType
}: Omit<MediaDownload, 'stored'> & { url: string }): Promise<void> => {
	let blob: Blob;

	try {
		blob = await download.complete;
	} catch (_err) {
		// A clip that did not arrive whole is not kept: the next request tries again.
		mediaDownloads.delete(url);

		return;
	}

	try {
		const cache = await caches.open(MEDIA_CACHE);

		await cache.put(
			url,
			new Response(blob, {
				headers: { 'Content-Type': contentType, 'Content-Length': `${size}` }
			})
		);
	} catch (_err) {
		unstorableMedia.add(url);
	} finally {
		mediaDownloads.delete(url);
	}
};

// The worker asks for the whole file, without the page's Range, so the one
// download can be kept.
const startMediaDownload = async (url: string): Promise<MediaDownload | undefined> => {
	let res: Response;

	try {
		res = await fetch(url);
	} catch (_err) {
		// Offline or refused: the page's own request goes to the network instead.
		mediaDownloads.delete(url);

		return;
	}

	const size = Number(res.headers.get('content-length'));
	const contentType = res.headers.get('content-type') ?? 'application/octet-stream';

	if (res.status !== 200 || !res.body || !Number.isSafeInteger(size) || size <= 0) {
		await res.body?.cancel();
		mediaDownloads.delete(url);

		return;
	}

	const download = createSharedDownload({ body: res.body, size, contentType });

	return {
		download,
		size,
		contentType,
		stored: storeMedia({ url, download, size, contentType })
	};
};

const joinMediaDownload = (url: string): Promise<MediaDownload | undefined> => {
	const pending = mediaDownloads.get(url);

	if (pending instanceof Promise) {
		return pending;
	}

	const started = startMediaDownload(url);

	mediaDownloads.set(url, started);

	return started;
};

// WebKit keeps no ranged response in its HTTP cache, so without this a clip
// is downloaded again on every visit, however long its Cache-Control.
const handleMedia = async (request: Request): Promise<MediaAnswer> => {
	const { url } = request;
	const header = request.headers.get('range');

	if (unstorableMedia.has(url)) {
		return { response: await fetch(request), stored: Promise.resolve() };
	}

	const cached = await (await caches.open(MEDIA_CACHE)).match(url);

	if (nonNullishResponse(cached)) {
		const blob = await cached.blob();
		const range = parseByteRange({ header, size: blob.size });
		const slice = byteRangeSlice({ request: range, size: blob.size });

		return {
			response: new Response(
				slice ? blob.slice(slice.start, slice.end + 1) : null,
				byteRangeResponseInit({ request: range, size: blob.size, contentType: blob.type })
			),
			stored: Promise.resolve()
		};
	}

	const media = await joinMediaDownload(url);

	if (!media) {
		return { response: await fetch(request), stored: Promise.resolve() };
	}

	const { download, size, contentType, stored } = media;
	const range = parseByteRange({ header, size });
	const slice = byteRangeSlice({ request: range, size });

	return {
		response: new Response(
			slice ? download.read(slice) : null,
			byteRangeResponseInit({ request: range, size, contentType })
		),
		stored
	};
};

// Local guard: `@dfinity/utils` is a FE-only dependency, so the SW resolves
// nullishness inline to keep its dependency surface to SvelteKit's `$app` modules.
const nonNullishResponse = (value: Response | undefined): value is Response =>
	value instanceof Response;

self.addEventListener('fetch', (event) => {
	const { request } = event;

	if (request.method !== 'GET') {
		return;
	}

	const url = new URL(request.url);

	if (url.origin !== self.location.origin) {
		return;
	}

	if (request.mode === 'navigate') {
		event.respondWith(handleNavigation(request));

		return;
	}

	if (!BUILD_ASSETS.has(url.pathname)) {
		return;
	}

	// Only a media element asks for a build asset in byte ranges.
	if (request.headers.has('range')) {
		// Cache Storage can refuse (quota, a private window): the clip then
		// comes from the network, as it would with no worker.
		const answer = handleMedia(request).catch(async (): Promise<MediaAnswer> => ({
			response: await fetch(request),
			stored: Promise.resolve()
		}));

		event.respondWith(answer.then(({ response }) => response));
		event.waitUntil(answer.then(({ stored }) => stored).catch(() => {}));

		return;
	}

	event.respondWith(handleBuildAsset(request));
});
