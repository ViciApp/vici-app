import type { LandingCallSide } from '#lib/types/landing-call.ts';
import type { Market } from '#lib/types/market.ts';
import type { FlowArtCategory } from '#lib/utils/flow-art.utils.ts';
import type { PriceHistoryPeriod } from '#lib/utils/market-price-history.utils.ts';

/** A call the visitor has made, as the Markets view shows it back. */
export interface LandingMarketsCalled {
	side: LandingCallSide;
	pricePercent: number;
	amountVxp: number;
	/** What a right call earns, fixed when it was made. */
	earnsVxp: number;
}

/** A series' real price history over one window: the week for the 24h move, the month for the lead's chart. */
export interface LandingMarketsHistory {
	yes: number[];
	xs: number[];
	windowStartMs: number;
	windowEndMs: number;
}

/** One history the Markets view reads: a series over a window. */
export interface LandingMarketsHistoryRequest {
	seriesId: string;
	period: Extract<PriceHistoryPeriod, '7d' | '30d'>;
}

/**
 * What every piece of the Markets view reads about a market and does with a
 * call, provided once by `LandingMarkets`. Reads go through the root's state,
 * so a template that calls them stays reactive.
 */
/** A sample friend a Markets search names, and the side they called on a market. */
export interface LandingFriendCall {
	handle: string;
	side: LandingCallSide;
}

export interface LandingMarketsView {
	titleOf: (market: Market) => string;
	resolutionOf: (market: Market) => string;
	artOf: (market: Market) => FlowArtCategory;
	categoryOf: (market: Market) => string | undefined;
	moveOf: (market: Market) => number | undefined;
	historyOf: (market: Market) => LandingMarketsHistory | undefined;
	/** The past month, for the lead's chart. */
	monthOf: (market: Market) => LandingMarketsHistory | undefined;
	calledOf: (market: Market) => LandingMarketsCalled | undefined;
	/** While the search names a sample friend ("@gio"): their call on this market. */
	friendCallOf: (market: Market) => LandingFriendCall | undefined;
	/** The side the visitor just tapped, held while the claim it opened is up. */
	heldOf: (market: Market) => LandingCallSide | undefined;
	/** Yes / No anywhere in Markets: calls open with the waitlist, so this opens the claim. */
	oncall: (call: { market: Market; side: LandingCallSide }) => void;
	/** "Challenge a friend", offered on the markets the deck has a card for. */
	onchallenge: (market: Market) => void;
}
