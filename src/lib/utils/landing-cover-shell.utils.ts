import { SIGNED_IN_FLAG_KEY } from '#lib/constants/app.constants.ts';
import { BRAND_WORDMARK } from '#lib/constants/brand.constants.ts';
import {
	LANDING_CLAIM_PARAM,
	LANDING_MARKET_PARAM,
	LANDING_VIEW_PARAM,
	LANDING_VIEWS
} from '#lib/constants/landing-markets.constants.ts';
import {
	LANDING_COVER_CALL_AT_MS,
	LANDING_COVER_END_AT_MS,
	LANDING_COVER_GATE_CAP_AT_MS,
	LANDING_COVER_PLAYED_SESSION_KEY,
	LANDING_COVER_REDUCED_FADE_AT_MS,
	LANDING_COVER_REPLAY_PARAM,
	LANDING_COVER_REVEAL_AT_MS,
	LANDING_COVER_SETTLE_MS,
	LANDING_COVER_SKIP_FADE_MS,
	LANDING_COVER_THROUGH_AT_MS,
	LANDING_COVER_THROUGH_ORIGIN_Y
} from '#lib/constants/landing-page.constants.ts';
import { LANDING_DECK_SERIES } from '#lib/constants/landing.constants.ts';
import {
	LOCALE_EXPLICIT_KEY,
	LOCALE_STORAGE_KEY,
	REGISTERED_LOCALE_IDS
} from '#lib/constants/locale.constants.ts';
import { TestId } from '#lib/constants/test-ids.constants.ts';
import type { LandingCoverRuntime } from '#lib/types/landing-cover.ts';
import { ensureLocaleCatalogs, t } from '#lib/utils/i18n.utils.ts';
import { deckFilmCut, hasDeckFilm } from '#lib/utils/landing-deck.utils.ts';
import { splitLandingCoverWord } from '#lib/utils/landing-page.utils.ts';

/**
 * The landing's title cover runs from the app shell, so it is on screen at the
 * first paint, before the app's code has loaded. The shell carries the one
 * runtime below, serialised into an inline script by `src/hooks.server.ts`
 * with everything it needs (copy in every live locale, timings, keys, the
 * first card's still); `LandingCover` only hands it the page's lift.
 */

export interface LandingCoverWords {
	ask: string;
	before: string;
	through: string;
	after: string;
	tagline: string;
}

export interface LandingCoverShellConfig {
	testId: string;
	wordmark: string;
	words: Record<string, LandingCoverWords>;
	keys: { played: string; signedIn: string; locale: string; localeExplicit: string };
	params: { replay: string; market: string; view: string; views: string[]; claim: string };
	stills: { tall: { src: string; focus: string }; wide: { src: string; focus: string } };
	at: {
		call: number;
		through: number;
		reveal: number;
		end: number;
		gateCap: number;
		reducedFade: number;
		skipFade: number;
		settle: number;
		originY: number;
	};
}

/**
 * The cover's runtime. Self-contained on purpose: it is serialised with
 * `toString` into the shell, so it may use nothing from outside its body.
 * It installs `window.__viciCover`, and plays at once on a first visit to `/`
 * that is no link and no resumed session.
 */
export const landingCoverRuntime = (config: LandingCoverShellConfig): void => {
	const root = document.documentElement;
	const lifts: (() => void)[] = [];
	let timers: ReturnType<typeof setTimeout>[] = [];
	let phase: 'idle' | 'ask' | 'call' | 'through' | 'reveal' | 'fade' | 'end' | 'gone' = 'idle';
	let nodes:
		{ wash: HTMLElement; cover: HTMLElement; sign: HTMLElement; still?: HTMLElement } | undefined;

	const at = ({ ms, run }: { ms: number; run: () => void }): void => {
		timers.push(setTimeout(run, Math.max(0, ms)));
	};

	const covering = (): boolean => phase !== 'idle' && phase !== 'end' && phase !== 'gone';

	const paintCover = (): void => {
		if (!nodes) {
			return;
		}

		const out = phase === 'through' || phase === 'reveal';

		nodes.cover.classList.toggle('is-ask', phase === 'ask');
		nodes.cover.classList.toggle('is-call', phase === 'call' || out);
		nodes.cover.classList.toggle('is-out', out);
		nodes.cover.classList.toggle('is-fade', phase === 'fade');
		nodes.wash.classList.toggle('is-out', out);
		nodes.wash.classList.toggle('is-fade', phase === 'fade');
		nodes.sign.classList.toggle('is-on', phase === 'call');
	};

	const paint = (): void => {
		if (!nodes) {
			return;
		}

		// `end` keeps the cover as the pass or the skip left it, gone or faded,
		// until it is removed: dropping those classes would bring the black and
		// the words back at full size for the settle.
		if (phase !== 'end') {
			paintCover();
		}

		if (phase === 'gone') {
			delete root.dataset.landingCover;
		} else {
			root.dataset.landingCover = phase === 'end' ? 'end' : phase === 'reveal' ? 'reveal' : 'cover';
		}
	};

	const go = (next: typeof phase): void => {
		phase = next;
		paint();
	};

	const remove = (): void => {
		removeEventListener('pointerdown', onpointerdown, true);
		removeEventListener('keydown', onkeydown, true);
		[nodes?.wash, nodes?.cover, nodes?.sign, nodes?.still].forEach((node) => node?.remove());
		nodes = undefined;
	};

	const end = (): void => {
		if (phase === 'end' || phase === 'gone') {
			return;
		}

		timers.forEach(clearTimeout);
		timers = [];
		go('end');
		lifts.splice(0).forEach((lift) => lift());
		at({
			ms: config.at.settle,
			run: () => {
				go('gone');
				remove();
			}
		});
	};

	const skip = (): void => {
		if (!covering() || phase === 'fade') {
			return;
		}

		timers.forEach(clearTimeout);
		timers = [];
		go('fade');
		at({ ms: config.at.skipFade, run: end });
	};

	// The pass is centred on the marked letter, read where it was laid out.
	const passThrough = (): void => {
		const answer = nodes?.cover.querySelector<HTMLElement>('.lcv-call');
		const letter = answer?.querySelector<HTMLElement>('span');

		if (answer && letter) {
			const box = answer.getBoundingClientRect();
			const mark = letter.getBoundingClientRect();

			if (mark.width > 0) {
				answer.style.transformOrigin = `${mark.left + mark.width / 2 - box.left}px ${mark.top + mark.height * config.at.originY - box.top}px`;
			}
		}

		go('through');
	};

	const onpointerdown = (event: PointerEvent): void => {
		if (covering()) {
			event.preventDefault();
			skip();
		}
	};

	// Keys skip the cover and go no further; a key with a modifier keeps its
	// browser shortcut.
	const onkeydown = (event: KeyboardEvent): void => {
		if (!covering()) {
			return;
		}

		if (!event.altKey && !event.ctrlKey && !event.metaKey) {
			event.preventDefault();
		}

		event.stopPropagation();
		skip();
	};

	const element = ({
		tag,
		className,
		text = ''
	}: {
		tag: string;
		className: string;
		text?: string;
	}): HTMLElement => {
		const node = document.createElement(tag);

		node.className = className;
		node.textContent = text;

		return node;
	};

	const locale = (): string => {
		try {
			if (typeof localStorage.getItem(config.keys.localeExplicit) === 'string') {
				const stored: unknown = JSON.parse(localStorage.getItem(config.keys.locale) ?? 'null');

				if (typeof stored === 'string' && stored in config.words) {
					return stored;
				}
			}
		} catch {
			// Storage blocked: the default copy.
		}

		return 'en';
	};

	const play = ({ still }: { still: boolean }): void => {
		if (phase !== 'idle') {
			return;
		}

		const words = config.words[locale()] ?? config.words.en;
		const wash = element({ tag: 'div', className: 'lcv-wash' });
		const cover = element({ tag: 'div', className: 'lcv' });
		const sign = element({ tag: 'div', className: 'lcv-sign' });
		const call = element({ tag: 'p', className: 'lcv-call', text: words.before });

		call.append(
			element({ tag: 'span', className: '', text: words.through }),
			document.createTextNode(words.after)
		);
		cover.append(element({ tag: 'p', className: 'lcv-ask', text: words.ask }), call);
		cover.setAttribute('aria-hidden', 'true');
		cover.dataset.tid = config.testId;
		wash.setAttribute('aria-hidden', 'true');
		sign.setAttribute('aria-hidden', 'true');
		sign.append(
			element({ tag: 'span', className: 'logo-mark logo-lg is-parchment', text: config.wordmark }),
			element({ tag: 'span', className: '', text: words.tagline })
		);

		nodes = { wash, cover, sign };

		// Before the deck is up, the first card's still stands behind the words.
		if (still) {
			const cut = innerWidth > innerHeight ? config.stills.wide : config.stills.tall;
			const image = document.createElement('img');

			image.className = 'lcv-still';
			image.alt = '';
			image.src = cut.src;
			image.style.objectPosition = cut.focus;
			image.setAttribute('fetchpriority', 'high');
			nodes.still = image;
			document.body.prepend(image);
		}

		document.body.append(wash, cover, sign);
		addEventListener('pointerdown', onpointerdown, true);
		addEventListener('keydown', onkeydown, true);
		go('ask');

		at({ ms: config.at.call, run: () => go('call') });

		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			// Reduced motion fades instead of passing, and waits for the deck the same way.
			at({
				ms: config.at.reducedFade,
				run: () => {
					reducedDue = true;

					if (deckReady) {
						skip();
					}
				}
			});
			at({ ms: config.at.gateCap, run: ready });

			return;
		}

		// The pass into the card waits for the deck: until its first card is up
		// the cover holds on its call, and a thin line says it is coming.
		at({
			ms: config.at.through,
			run: () => {
				throughDue = true;

				if (deckReady) {
					pass();
				} else {
					nodes?.sign.classList.add('is-wait');
				}
			}
		});
		at({ ms: config.at.gateCap, run: ready });
	};

	let deckReady = false;
	let throughDue = false;
	let reducedDue = false;

	const pass = (): void => {
		if (phase !== 'call') {
			return;
		}

		nodes?.sign.classList.remove('is-wait');
		passThrough();
		at({ ms: config.at.reveal - config.at.through, run: () => go('reveal') });
		at({ ms: config.at.end - config.at.through, run: end });
	};

	const ready = (): void => {
		if (deckReady) {
			return;
		}

		deckReady = true;

		if (throughDue) {
			pass();
		}

		if (reducedDue) {
			skip();
		}
	};

	const plays = (): boolean => {
		const params = new URLSearchParams(location.search);

		if (params.has(config.params.replay)) {
			return true;
		}

		try {
			if (
				typeof sessionStorage.getItem(config.keys.played) === 'string' ||
				localStorage.getItem(config.keys.signedIn) === '1'
			) {
				return false;
			}
		} catch {
			return false;
		}

		return (
			(params.get(config.params.market) ?? '') === '' &&
			!config.params.views.includes(params.get(config.params.view) ?? '') &&
			params.get(config.params.claim) !== '1'
		);
	};

	const runtime: LandingCoverRuntime = {
		play: () => play({ still: false }),
		onLift: (lift) => {
			if (phase === 'end' || phase === 'gone') {
				lift();

				return () => {};
			}

			lifts.push(lift);

			return () => {
				const index = lifts.indexOf(lift);

				if (index >= 0) {
					lifts.splice(index, 1);
				}
			};
		},
		ready,
		dropStill: () => {
			nodes?.still?.remove();

			if (nodes) {
				nodes.still = undefined;
			}
		},
		stop: () => {
			timers.forEach(clearTimeout);
			timers = [];
			lifts.splice(0);
			phase = 'gone';
			delete root.dataset.landingCover;
			remove();
		}
	};

	window.__viciCover = runtime;

	if (location.pathname === '/' && plays()) {
		play({ still: true });
	}
};

/** The configuration the runtime runs on, built from the modules that own each value. */
export const landingCoverShellConfig = async (): Promise<LandingCoverShellConfig> => {
	// Every locale the picker can store, live or not: each reads its own copy
	// through its fallback chain, as the hydrated page does.
	const locales = REGISTERED_LOCALE_IDS;

	await Promise.all(locales.map((locale) => ensureLocaleCatalogs(locale)));

	const words = Object.fromEntries(
		locales.map((locale) => {
			const { before, through, after } = splitLandingCoverWord(
				t({ locale, key: 'landing.cover.call' })
			);

			return [
				locale,
				{
					ask: t({ locale, key: 'landing.cover.ask' }),
					before,
					through,
					after,
					tagline: t({ locale, key: 'landing.cover.tagline' })
				}
			];
		})
	);

	const [first] = LANDING_DECK_SERIES;

	const cutFor = (viewport: { width: number; height: number }): { src: string; focus: string } => {
		if (!hasDeckFilm(first)) {
			return { src: '', focus: '50% 50%' };
		}

		const { cut, focus } = deckFilmCut({ entry: first, viewport });

		return { src: cut.stillWebp, focus };
	};

	return {
		testId: TestId.LandingCover,
		wordmark: BRAND_WORDMARK,
		words,
		keys: {
			played: LANDING_COVER_PLAYED_SESSION_KEY,
			signedIn: SIGNED_IN_FLAG_KEY,
			locale: LOCALE_STORAGE_KEY,
			localeExplicit: LOCALE_EXPLICIT_KEY
		},
		params: {
			replay: LANDING_COVER_REPLAY_PARAM,
			market: LANDING_MARKET_PARAM,
			view: LANDING_VIEW_PARAM,
			views: [...LANDING_VIEWS],
			claim: LANDING_CLAIM_PARAM
		},
		stills: { tall: cutFor({ width: 1, height: 2 }), wide: cutFor({ width: 2, height: 1 }) },
		at: {
			call: LANDING_COVER_CALL_AT_MS,
			through: LANDING_COVER_THROUGH_AT_MS,
			reveal: LANDING_COVER_REVEAL_AT_MS,
			end: LANDING_COVER_END_AT_MS,
			gateCap: LANDING_COVER_GATE_CAP_AT_MS,
			reducedFade: LANDING_COVER_REDUCED_FADE_AT_MS,
			skipFade: LANDING_COVER_SKIP_FADE_MS,
			settle: LANDING_COVER_SETTLE_MS,
			originY: LANDING_COVER_THROUGH_ORIGIN_Y
		}
	};
};

/** The inline script the shell carries: the runtime, called with its configuration. */
export const landingCoverShellScript = async (): Promise<string> => {
	const config = JSON.stringify(await landingCoverShellConfig()).replace(/</g, '\\u003c');

	return `<script>(${landingCoverRuntime.toString()})(${config});</script>`;
};
