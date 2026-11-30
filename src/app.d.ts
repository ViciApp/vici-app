// See https://kit.svelte.dev/docs/types#app for these interfaces.
import type { LandingCoverRuntime } from '#lib/types/landing-cover.ts';

declare global {
	namespace App {}

	interface Window {
		/** The title cover's runtime, installed by the app shell (see `hooks.server.ts`). */
		__viciCover?: LandingCoverRuntime;
	}

	/** Package version baked in at build time (see `vite.config.ts` `define`). */
	const __APP_VERSION__: string;
	/** Short HEAD commit SHA at build time (or `'dev'` outside git). */
	const __BUILD_SHA__: string;
}

export {};
