import {
	LANDING_FLOAT_EASING,
	LANDING_FLOAT_LAND_FADE_MS,
	LANDING_FLOAT_MISS_FADE_MS,
	LANDING_FLOAT_MS,
	LANDING_FLOAT_PHONE_MS,
	LANDING_FLOAT_PULL,
	LANDING_FLOAT_SETTLE,
	LANDING_FLOAT_TEXT_FADE_MS,
	LANDING_FLOAT_VEIL_FADE_MS,
	LANDING_MARKETS_REVEAL_LEAD_MS
} from '#lib/constants/landing-page.constants.ts';
import { landingFloatLanding } from '#lib/utils/landing-page.utils.ts';
import { isNullish } from '@dfinity/utils';

/**
 * The deck card that floats into Markets: the page copies the card the deck
 * holds, the copy travels over both views and shrinks onto the lead's
 * artwork, then removes itself.
 */

const PICTURE_SELECTOR = 'picture, video, canvas, [data-landing-deck-art]';
const VEIL_SELECTOR = '[data-landing-deck-veil]';
const STAMP_SELECTOR = '[data-landing-deck-stamp]';

const coverFrame = ({ video, canvas }: { video: HTMLVideoElement; canvas: HTMLCanvasElement }) => {
	const { clientWidth: width, clientHeight: height, videoWidth, videoHeight } = video;
	const scale = Math.max(width / videoWidth, height / videoHeight);
	const [focusX = 50, focusY = 50] = getComputedStyle(video)
		.objectPosition.split(' ')
		.map((value) => Number.parseFloat(value));

	canvas.width = width;
	canvas.height = height;
	canvas
		.getContext('2d')
		?.drawImage(
			video,
			((width - videoWidth * scale) * focusX) / 100,
			((height - videoHeight * scale) * focusY) / 100,
			videoWidth * scale,
			videoHeight * scale
		);
};

// A copied `<video>` starts over with no frame. A clip that was showing is
// replaced by the frame it was on; one that was not gives way to the still.
const freezeClips = ({ source, copy }: { source: HTMLElement; copy: HTMLElement }): void => {
	const playing = [...source.querySelectorAll('video')];

	[...copy.querySelectorAll('video')].forEach((clip, index) => {
		const video = playing[index];

		if (isNullish(video) || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
			clip.remove();

			return;
		}

		const canvas = document.createElement('canvas');

		canvas.className = clip.className;
		canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
		coverFrame({ video, canvas });
		clip.replaceWith(canvas);
	});
};

/**
 * Copy a deck card where it stands and put the copy in `layer`, over the
 * page's views and under its top bar. Call it while the deck still holds the
 * card; hand the result to `landLandingCard`.
 */
export const liftLandingCard = ({
	source,
	layer
}: {
	source: HTMLElement;
	layer: HTMLElement;
}): HTMLElement => {
	const copy = source.cloneNode(true) as HTMLElement;
	const { transform } = getComputedStyle(source);

	freezeClips({ source, copy });

	copy.removeAttribute('data-landing-deck-card');
	copy.setAttribute('aria-hidden', 'true');
	copy.inert = true;
	copy.style.position = 'fixed';
	copy.style.zIndex = '25';
	copy.style.pointerEvents = 'none';
	copy.style.transform = transform === 'none' ? 'translate3d(0, 0, 0)' : transform;

	layer.append(copy);

	return copy;
};

const fadeOut = ({ element, duration }: { element: Element; duration: number }): void => {
	element.animate([{ opacity: getComputedStyle(element).opacity }, { opacity: 0 }], {
		duration,
		easing: 'ease-out',
		fill: 'forwards'
	});
};

/** How a card travels: its path from where it stands to where it lands, and the flight's length. */
interface LandingFlight {
	durationMs: number;
	keyframes: (path: { from: string; to: string; clip: string }) => Keyframe[];
	easing: string;
}

const DESKTOP_FLIGHT: LandingFlight = {
	durationMs: LANDING_FLOAT_MS,
	keyframes: ({ from, to, clip }) => [
		{ transform: from, clipPath: 'inset(0px 0px round 0px)' },
		{ transform: to, clipPath: clip }
	],
	easing: LANDING_FLOAT_EASING
};

// Each leg carries its own easing, so the flight as a whole runs linear.
const PHONE_FLIGHT: LandingFlight = {
	durationMs: LANDING_FLOAT_PHONE_MS,
	keyframes: ({ from, to, clip }) => [
		{ transform: from, clipPath: 'inset(0px 0px round 0px)', easing: LANDING_FLOAT_PULL.easing },
		{
			offset: LANDING_FLOAT_PULL.offset,
			transform: `${from} scale(${LANDING_FLOAT_PULL.scale})`,
			clipPath: `inset(0px 0px round ${LANDING_FLOAT_PULL.radiusPx}px)`,
			easing: LANDING_FLOAT_EASING
		},
		{ transform: to, clipPath: clip }
	],
	easing: 'linear'
};

const land = ({
	card,
	target,
	flight: { durationMs, keyframes, easing }
}: {
	card: HTMLElement;
	target: Element | null | undefined;
	flight: LandingFlight;
}): Animation | undefined => {
	if (isNullish(target)) {
		const fade = card.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: LANDING_FLOAT_MISS_FADE_MS,
			fill: 'forwards'
		});

		fade.onfinish = fade.oncancel = () => card.remove();

		return;
	}

	const viewport = { width: window.innerWidth, height: window.innerHeight };
	const { dx, dy, scale, insetY, insetX, radius } = landingFloatLanding({
		viewport,
		target: target.getBoundingClientRect()
	});

	// The stamp of the call is gone the moment the card lifts.
	card.querySelectorAll<HTMLElement>(STAMP_SELECTOR).forEach((stamp) => {
		stamp.style.opacity = '0';
	});

	// Only the picture travels: the card's own text leaves first, then the
	// shade that kept it readable.
	[...card.children]
		.filter((layer) => !layer.matches(PICTURE_SELECTOR))
		.forEach((element) =>
			fadeOut({
				element,
				duration: element.matches(VEIL_SELECTOR)
					? LANDING_FLOAT_VEIL_FADE_MS
					: LANDING_FLOAT_TEXT_FADE_MS
			})
		);

	// The last stretch cross-fades into the lead's own artwork, which hides
	// any difference in framing.
	const landAt = 1 - LANDING_FLOAT_LAND_FADE_MS / durationMs;

	target.animate([{ opacity: 0 }, { opacity: 0, offset: landAt }, { opacity: 1 }], {
		duration: durationMs
	});
	card.animate([{ opacity: 1 }, { opacity: 0 }], {
		duration: LANDING_FLOAT_LAND_FADE_MS,
		delay: durationMs - LANDING_FLOAT_LAND_FADE_MS,
		easing: 'ease-in',
		fill: 'forwards'
	});

	const animation = card.animate(
		keyframes({
			from: card.style.transform,
			to: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
			clip: `inset(${insetY}px ${insetX}px round ${radius}px)`
		}),
		{ duration: durationMs, easing, fill: 'forwards' }
	);

	animation.onfinish = animation.oncancel = () => card.remove();

	return animation;
};

/**
 * Carry a lifted card onto `target` (the Markets lead's artwork) and remove
 * it. Without a target the card has nowhere to land: it fades where it is.
 */
export const landLandingCard = ({
	card,
	target
}: {
	card: HTMLElement;
	target: Element | null | undefined;
}): void => {
	land({ card, target, flight: DESKTOP_FLIGHT });
};

/**
 * `landLandingCard` on a phone, where the lead's picture is nearly
 * screen-wide: a longer flight that pulls back first, and the picture
 * settling as the card lands. Resolves just before the card lands (at once
 * without a target), so the page can bring the rest of Markets in under it.
 */
export const landLandingCardOnPhone = async ({
	card,
	target
}: {
	card: HTMLElement;
	target: Element | null | undefined;
}): Promise<void> => {
	const flight = land({ card, target, flight: PHONE_FLIGHT });

	if (isNullish(flight) || isNullish(target)) {
		return;
	}

	target.animate([{ transform: `scale(${LANDING_FLOAT_SETTLE.scale})` }, { transform: 'none' }], {
		duration: LANDING_FLOAT_SETTLE.durationMs,
		delay: LANDING_FLOAT_PHONE_MS - LANDING_FLOAT_LAND_FADE_MS,
		easing: LANDING_FLOAT_SETTLE.easing,
		fill: 'backwards'
	});

	// Timed from when the card actually starts moving, so a slow first frame
	// delays the flight and the landing together.
	await flight.ready.catch(() => undefined);
	await new Promise((resolve) =>
		setTimeout(resolve, LANDING_FLOAT_PHONE_MS - LANDING_MARKETS_REVEAL_LEAD_MS)
	);
};
