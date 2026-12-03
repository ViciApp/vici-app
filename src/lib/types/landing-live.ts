import type { LandingLiveSquadFriend } from '#lib/constants/landing-live.constants.ts';
import type { MacroId } from '#lib/constants/market-taxonomy.constants.ts';
import type { MessageKey } from '#lib/utils/i18n.utils.ts';

/**
 * A live room on the landing is a scripted sample replay: a stretch of a
 * match played back over a couple of minutes, with the crowd's chance of
 * the anchor question moving as it runs, short questions ("Moments") that
 * open, lock and settle inside it, and a squad of sample friends. One
 * config describes one event; one engine (`landing-live.utils`) plays any
 * of them. Calls live in memory only.
 */

export type LandingLiveSide = 'yes' | 'no';

/** Home and away score, or rounds won. */
export type LandingLiveScore = readonly [number, number];

/** A sentence from the catalogs, with its parameters. */
export interface LandingLiveText {
	key: MessageKey;
	params?: Record<string, string | number>;
}

/** How the event counts: football minutes, or rounds of a map. */
export type LandingLiveUnit = 'minute' | 'round';

export type LandingLiveStep =
	/** A sample friend makes the main call at the current price. */
	| { at: number; kind: 'friend'; who: LandingLiveSquadFriend; side: LandingLiveSide }
	/** Play stops (a review, a technical pause): calls freeze until the next play. */
	| { at: number; kind: 'pause' }
	/**
	 * Something happens. `pin` marks it on the chart and makes it a match
	 * event in the feed; `cause` names it in the line under the price; a step
	 * with `receipt` can earn the viewer a "Called it" card.
	 */
	| {
			at: number;
			kind: 'play';
			text: LandingLiveText;
			cause: LandingLiveText;
			pin?: MessageKey;
			receipt?: boolean;
			score?: LandingLiveScore;
	  }
	/** The final whistle, or the map ends. */
	| { at: number; kind: 'end'; score?: LandingLiveScore };

/** A short question inside the event, at a fixed 50 VXP. */
export interface LandingLiveMoment {
	id: number;
	question: LandingLiveText;
	/** Opens for calls, locks, and settles, on the event's own clock. */
	open: number;
	close: number;
	settle: number;
	result: LandingLiveSide;
	/** Yes price while it is open. */
	yesPercent: number;
}

export interface LandingLiveFootage {
	poster: string;
	webm: string;
	mp4: string;
}

export interface LandingLiveEventConfig {
	id: string;
	category: MacroId;
	/** What kind of event it is ("Football"), on the tile, the row and the state bar. */
	kind: MessageKey;
	home: string;
	away: string;
	/** The anchor question, and its short form on the tile. */
	question: LandingLiveText;
	tileLabel: LandingLiveText;
	unit: LandingLiveUnit;
	/** The stretch replayed, on the event's own clock, and how long the replay takes. */
	from: number;
	to: number;
	duration_ms: number;
	score: LandingLiveScore;
	/** The Yes chance at points of the clock; the line runs between them. */
	chance: ReadonlyArray<readonly [number, number]>;
	script: readonly LandingLiveStep[];
	moments: readonly LandingLiveMoment[];
	/** Each squad friend's sealed pick on every Moment, by Moment id. */
	squadPicks: Readonly<Record<LandingLiveSquadFriend, readonly LandingLiveSide[]>>;
	result: LandingLiveSide;
	endLabel: MessageKey;
	endText: LandingLiveText;
	startFeed: LandingLiveText;
	pause: readonly [number, number];
	pauseLabel: MessageKey;
	pauseFeed: MessageKey;
	footage?: LandingLiveFootage;
}

export interface LandingLiveCall {
	side: LandingLiveSide;
	/** The price paid for that side. */
	percent: number;
	at: number;
}

export type LandingLiveFeedItem = { id: number; at: number } & (
	| { kind: 'info'; text: LandingLiveText }
	| { kind: 'play'; text: LandingLiveText; major: boolean }
	| { kind: 'friend'; who: LandingLiveSquadFriend; side: LandingLiveSide; percent: number }
	| { kind: 'mine'; side: LandingLiveSide; percent: number; moment: boolean }
	| { kind: 'reveal'; picks: ReadonlyArray<readonly [LandingLiveSquadFriend, LandingLiveSide]> }
	| { kind: 'settled'; result: LandingLiveSide; question: LandingLiveText }
	| { kind: 'end'; score: LandingLiveScore }
);

export type LandingLiveReceipt = { id: number } & (
	| {
			kind: 'called';
			side: LandingLiveSide;
			percent: number;
			/** Minutes or rounds between the call and what proved it right. */
			ahead: number;
			cause: LandingLiveText;
			now: number;
	  }
	| { kind: 'moment-won'; result: LandingLiveSide; percent: number }
	| { kind: 'moment-lost'; result: LandingLiveSide; side: LandingLiveSide; percent: number }
);

export interface LandingLivePin {
	at: number;
	percent: number;
	label: MessageKey;
}

export interface LandingLiveState {
	elapsed_ms: number;
	/** Where the event is on its own clock. */
	at: number;
	percent: number;
	score: LandingLiveScore;
	/** The chance line so far, as [clock, percent]. */
	points: ReadonlyArray<readonly [number, number]>;
	/** Index of the next script step. */
	next: number;
	call?: LandingLiveCall;
	momentCalls: Readonly<Record<number, LandingLiveCall>>;
	friendCalls: Readonly<Partial<Record<LandingLiveSquadFriend, LandingLiveCall>>>;
	revealed: readonly number[];
	settled: readonly number[];
	paused: boolean;
	done: boolean;
	/** Newest first. */
	feed: readonly LandingLiveFeedItem[];
	pins: readonly LandingLivePin[];
	/** Newest first, at most two. */
	receipts: readonly LandingLiveReceipt[];
	/** The last jump of the line and what caused it. */
	move?: { delta: number; cause: LandingLiveText };
	/** The latest match event, for the expanded room. */
	lastEvent?: LandingLiveFeedItem;
	serial: number;
}

/** One row of the squad table: the viewer is `you`. */
export interface LandingLiveStanding {
	who: LandingLiveSquadFriend | 'you';
	points: number;
}

export interface LandingLiveBestCall {
	who: LandingLiveSquadFriend | 'you';
	side: LandingLiveSide;
	percent: number;
	question: LandingLiveText;
}
