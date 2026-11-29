import { LANDING_MARKETS_HOLD_MS } from '#lib/constants/landing-markets.constants.ts';
import { landingClaimStore } from '#lib/stores/landing-claim.store.ts';
import type { LandingCallSide } from '#lib/types/landing-call.ts';
import { isNullish } from '@dfinity/utils';
import { untrack } from 'svelte';
import { fromStore } from 'svelte/store';

/**
 * The Yes / No a visitor just tapped in the landing Markets view, held
 * pressed while the claim it opened is up. It lets go once the claim
 * closes, or after `LANDING_MARKETS_HOLD_MS` if the claim never opened.
 * Create it while a component initialises: it follows the claim with
 * effects of that component.
 */
export class LandingMarketsHold {
	#held = $state<{ seriesId: string; side: LandingCallSide } | undefined>(undefined);
	#claimSeen = false;
	#timer: ReturnType<typeof setTimeout> | undefined;
	readonly #claim = fromStore(landingClaimStore);

	constructor() {
		$effect(() => {
			const { open } = this.#claim.current;

			untrack(() => this.#follow(open));
		});

		$effect(() => () => clearTimeout(this.#timer));
	}

	/** The side held on this market, if any. */
	sideOf(seriesId: string): LandingCallSide | undefined {
		return this.#held?.seriesId === seriesId ? this.#held.side : undefined;
	}

	hold(held: { seriesId: string; side: LandingCallSide }): void {
		clearTimeout(this.#timer);
		this.#claimSeen = this.#claim.current.open;
		this.#held = held;
		this.#timer = setTimeout(() => {
			if (!this.#claimSeen) {
				this.#release();
			}
		}, LANDING_MARKETS_HOLD_MS);
	}

	#follow(claimOpen: boolean): void {
		if (isNullish(this.#held)) {
			return;
		}

		if (claimOpen) {
			this.#claimSeen = true;
			clearTimeout(this.#timer);
		} else if (this.#claimSeen) {
			this.#release();
		}
	}

	#release(): void {
		clearTimeout(this.#timer);
		this.#held = undefined;
	}
}
