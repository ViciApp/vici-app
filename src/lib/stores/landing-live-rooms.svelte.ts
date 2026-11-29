import {
	LANDING_LIVE_EVENTS,
	LANDING_LIVE_STEP_MS
} from '#lib/constants/landing-live.constants.ts';
import type { MacroId } from '#lib/constants/market-taxonomy.constants.ts';
import type {
	LandingLiveEventConfig,
	LandingLiveSide,
	LandingLiveState
} from '#lib/types/landing-live.ts';
import {
	advanceLandingLive,
	callLandingLive,
	callLandingLiveMoment,
	startLandingLive
} from '#lib/utils/landing-live.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';
import { SvelteSet } from 'svelte/reactivity';

/**
 * The landing's live rooms, each a sample replay. An event starts when its
 * room is first opened and then keeps running while the room is closed;
 * the whole replay waits while Markets is not on screen (the host stops
 * the timer) or the tab is hidden, so nobody comes back to a finished
 * match. Calls live here, in memory only.
 */
export class LandingLiveRooms {
	readonly events: readonly LandingLiveEventConfig[] = LANDING_LIVE_EVENTS;
	#states: Record<string, LandingLiveState> = $state(
		Object.fromEntries(LANDING_LIVE_EVENTS.map((config) => [config.id, startLandingLive(config)]))
	);
	readonly #running = new SvelteSet<string>();
	/** Markets shows the live events only (the Live chip is on). */
	only = $state(false);
	/** The event whose room is open. */
	selectedId: string | undefined = $state(undefined);

	/** The events a category shows: all of them with none selected. */
	eventsIn(category: MacroId | undefined): readonly LandingLiveEventConfig[] {
		return this.events.filter((config) => isNullish(category) || config.category === category);
	}

	/** Pressing an event's tile or row: its room opens, or closes if it is the open one. */
	select(id: string): void {
		this.open(id);
		this.selectedId = this.selectedId === id ? undefined : id;
	}

	config(id: string): LandingLiveEventConfig | undefined {
		return this.events.find((config) => config.id === id);
	}

	state(id: string): LandingLiveState | undefined {
		return this.#states[id];
	}

	/** Opening a room starts its replay; a finished one starts over. */
	open(id: string): void {
		const config = this.config(id);

		if (isNullish(config)) {
			return;
		}

		if (this.#states[id].done) {
			this.#states[id] = startLandingLive(config);
		}

		this.#running.add(id);
	}

	replay(id: string): void {
		const config = this.config(id);

		if (nonNullish(config)) {
			this.#states[id] = startLandingLive(config);
			this.#running.add(id);
		}
	}

	call({ id, side }: { id: string; side: LandingLiveSide }): void {
		this.#states[id] = callLandingLive({ state: this.#states[id], side });
	}

	callMoment({ id, side }: { id: string; side: LandingLiveSide }): void {
		const config = this.config(id);

		if (nonNullish(config)) {
			this.#states[id] = callLandingLiveMoment({ config, state: this.#states[id], side });
		}
	}

	/** Run the started replays. Returns the stop function. */
	start(): () => void {
		const timer = setInterval(() => {
			if (document.hidden) {
				return;
			}

			for (const config of this.events.filter(({ id }) => this.#running.has(id))) {
				const { id } = config;
				const next = advanceLandingLive({
					config,
					state: this.#states[id],
					step_ms: LANDING_LIVE_STEP_MS
				});

				this.#states[id] = next;

				if (next.done) {
					this.#running.delete(id);
				}
			}
		}, LANDING_LIVE_STEP_MS);

		return () => clearInterval(timer);
	}
}
