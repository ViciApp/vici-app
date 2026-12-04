import { ClipAutoplay, ClipAutoplayPage } from '#lib/utils/clip-autoplay.utils.ts';

// The events a browser counts as the visitor's own gesture: inside one, a
// start it refused before is allowed.
const GESTURE_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;

const page = new ClipAutoplayPage();

/**
 * `use:autoplayClip={wanted}` on a muted, inline `<video>`: plays it while
 * `wanted`, pauses it otherwise. Where the browser refuses the start (iOS in
 * Low Power Mode), the clip starts on the visitor's next tap or key instead of
 * staying on its still, and from then on every clip on the page uses the next
 * gesture to be allowed, also one that only plays once its card is on top.
 */
// eslint-disable-next-line local-rules/prefer-object-params
export const autoplayClip = (
	node: HTMLVideoElement,
	wanted: boolean
): { update: (wanted: boolean) => void; destroy: () => void } => {
	const clip = new ClipAutoplay({
		page,
		media: node,
		listen: (onGesture) => {
			GESTURE_EVENTS.forEach((type) =>
				window.addEventListener(type, onGesture, { capture: true, passive: true })
			);

			return () =>
				GESTURE_EVENTS.forEach((type) =>
					window.removeEventListener(type, onGesture, { capture: true })
				);
		}
	});

	clip.set(wanted);

	return { update: clip.set, destroy: clip.destroy };
};
