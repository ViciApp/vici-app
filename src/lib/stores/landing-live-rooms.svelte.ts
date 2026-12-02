import {
	LANDING_LIVE_EVENTS,
	LANDING_LIVE_EXPANDED_KEY,
	LANDING_LIVE_STEP_MS,
	LANDING_LIVE_VIDEO_HIDDEN_KEY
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
import { get as getStored, set as setStored } from '#lib/utils/storage.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';
import { getContext, setContext } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';

/**
 * The landing's live rooms, each a sample replay. An event starts when its
 * room is first opened and then keeps running while the room is closed;
 * the whole replay waits while Markets is not on screen (the page stops
 * the timer) or the tab is hidden, so nobody comes back to a finished
 * match. Calls live here, in memory only.
 */
export class LandingLiveRooms {
	readonly events: readonly LandingLiveEventConfig[] = LANDING_LIVE_EVENTS;
	readonly #onclaim: (ack: string) => void;
	#states: Record<string, LandingLiveState> = $state(
		Object.fromEntries(LANDING_LIVE_EVENTS.map((config) => [config.id, startLandingLive(config)]))
	);
	readonly #running = new SvelteSet<string>();
	// The result card plays its reveal once per replay.
	readonly #recapShown = new SvelteSet<string>();
	/** Markets shows the live events only (the Live chip is on). */
	only = $state(false);
	/** What Markets is filtered by, as the live events follow it: the category bar's choice and whether a search is typed. */
	category: MacroId | undefined = $state(undefined);
	searching = $state(false);
	/** The event whose room is open. */
	selectedId: string | undefined = $state(undefined);
	/**
	 * The room fills the board (two columns on wide screens). The choice is
	 * remembered and applies to the next room opened.
	 */
	expanded = $state(getStored<boolean>({ key: LANDING_LIVE_EXPANDED_KEY }) === true);
	/**
	 * A room's footage is folded to a slim bar, for someone following the
	 * match on another screen. Remembered for every room.
	 */
	videoHidden = $state(getStored<boolean>({ key: LANDING_LIVE_VIDEO_HIDDEN_KEY }) === true);

	/** `onclaim` opens the claim with a line of the live rooms' own. */
	constructor({ onclaim }: { onclaim: (ack: string) => void }) {
		this.#onclaim = onclaim;
	}

	/** A reminder, a squad or a claim from a room: the claim opens with `ack`. */
	claim(ack: string): void {
		this.#onclaim(ack);
	}

	/** The events a category shows: all of them with none selected. */
	eventsIn(category: MacroId | undefined): readonly LandingLiveEventConfig[] {
		return this.events.filter((config) => isNullish(category) || config.category === category);
	}

	/** Pressing an event's tile or row: its room opens, or closes if it is the open one. */
	select(id: string): void {
		if (this.selectedId === id) {
			this.selectedId = undefined;

			return;
		}

		this.open(id);
		this.selectedId = id;
	}

	/** A category picked in the bar: back from the live list, the rail shows its events. */
	pickCategory(category: MacroId | undefined): void {
		this.category = category;
		this.only = false;
	}

	/** A search typed: the live events step aside while it is there. */
	search(query: string): void {
		this.searching = query.trim().length > 0;

		if (this.searching) {
			this.only = false;
		}
	}

	/** A room is open and fills the board. */
	get expandedOpen(): boolean {
		return this.expanded && nonNullish(this.selectedId);
	}

	close(): void {
		this.selectedId = undefined;
	}

	setExpanded(expanded: boolean): void {
		this.expanded = expanded;
		setStored({ key: LANDING_LIVE_EXPANDED_KEY, value: expanded });
	}

	setVideoHidden(hidden: boolean): void {
		this.videoHidden = hidden;
		setStored({ key: LANDING_LIVE_VIDEO_HIDDEN_KEY, value: hidden });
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
			this.#recapShown.delete(id);
		}

		this.#running.add(id);
	}

	/** Whether the result card is yet to play its reveal; asking marks it played. */
	takeRecapReveal(id: string): boolean {
		const fresh = !this.#recapShown.has(id);

		this.#recapShown.add(id);

		return fresh;
	}

	replay(id: string): void {
		const config = this.config(id);

		if (nonNullish(config)) {
			this.#recapShown.delete(id);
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

const CONTEXT_KEY = Symbol('landing-live-rooms');

/** The page provides its live rooms to Markets' filters, search and board. */
export const setLandingLiveRooms = (rooms: LandingLiveRooms): LandingLiveRooms =>
	setContext(CONTEXT_KEY, rooms);

/** The live rooms, where the landing page provides them. */
export const getLandingLiveRooms = (): LandingLiveRooms | undefined => getContext(CONTEXT_KEY);
