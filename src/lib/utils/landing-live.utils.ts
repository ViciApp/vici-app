import {
	LANDING_LIVE_CALL_SIZE,
	LANDING_LIVE_RECEIPT_POINTS,
	LANDING_LIVE_SQUAD,
	type LandingLiveSquadFriend
} from '#lib/constants/landing-live.constants.ts';
import type {
	LandingLiveBestCall,
	LandingLiveCall,
	LandingLiveEventConfig,
	LandingLiveFeedItem,
	LandingLiveMoment,
	LandingLiveReceipt,
	LandingLiveScore,
	LandingLiveSide,
	LandingLiveStanding,
	LandingLiveState,
	LandingLiveStep
} from '#lib/types/landing-live.ts';
import { isNullish, nonNullish } from '@dfinity/utils';

/**
 * The live rooms' replay engine: pure functions over an immutable state,
 * one config per event. The page's store owns the timer and calls
 * `advanceLandingLive` every step; nothing here reads a clock or the DOM.
 */

const MIN_PERCENT = 1;
const MAX_PERCENT = 99;
// A small wobble on the line between script points, so it reads as a live price.
const WOBBLE_RATE = 5.1;
const WOBBLE_POINTS = 1.2;
const MAX_RECEIPTS = 2;

/** What a right call of `LANDING_LIVE_CALL_SIZE` VXP at `percent` earns, the stake left out. */
export const landingLiveEarns = (percent: number): number =>
	Math.round((LANDING_LIVE_CALL_SIZE * 100) / Math.max(1, percent)) - LANDING_LIVE_CALL_SIZE;

export const landingLiveSidePrice = ({
	side,
	yes
}: {
	side: LandingLiveSide;
	yes: number;
}): number => (side === 'yes' ? yes : 100 - yes);

/** The Yes chance at a point of the event's clock, between the config's points. */
export const landingLiveChance = ({
	config,
	at
}: {
	config: LandingLiveEventConfig;
	at: number;
}): number => {
	const end = config.result === 'yes' ? 100 : 0;
	const { chance } = config;

	if (at >= config.to) {
		return end;
	}

	for (let i = 1; i < chance.length; i++) {
		const [toAt, toPercent] = chance[i];

		if (at <= toAt) {
			const [fromAt, fromPercent] = chance[i - 1];
			const share = (at - fromAt) / Math.max(0.001, toAt - fromAt);
			const value =
				fromPercent +
				(toPercent - fromPercent) * share +
				Math.sin(at * WOBBLE_RATE) * WOBBLE_POINTS;

			return Math.max(MIN_PERCENT, Math.min(MAX_PERCENT, Math.round(value)));
		}
	}

	return end;
};

/** The Moment that is open, locked or waiting for its result now, if any. */
export const currentLandingLiveMoment = ({
	config,
	state
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
}): LandingLiveMoment | undefined =>
	config.moments.find(
		({ id, open, settle }) => !state.settled.includes(id) && state.at >= open && state.at < settle
	);

/** Seconds of the replay left before the open Moment locks; 0 once it has. */
export const landingLiveMomentSecondsLeft = ({
	config,
	moment,
	at
}: {
	config: LandingLiveEventConfig;
	moment: LandingLiveMoment;
	at: number;
}): number =>
	Math.max(
		0,
		Math.ceil(((moment.close - at) / (config.to - config.from)) * (config.duration_ms / 1000))
	);

export const startLandingLive = (config: LandingLiveEventConfig): LandingLiveState => {
	const percent = landingLiveChance({ config, at: config.from });

	return {
		elapsed_ms: 0,
		at: config.from,
		percent,
		score: config.score,
		points: [[config.from, percent]],
		next: 0,
		momentCalls: {},
		friendCalls: {},
		revealed: [],
		settled: [],
		paused: false,
		done: false,
		feed: [{ id: 0, at: config.from, kind: 'info', text: config.startFeed }],
		pins: [],
		receipts: [],
		serial: 1
	};
};

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type Draft = { -readonly [K in keyof LandingLiveState]: LandingLiveState[K] };

const pushFeed = ({
	draft,
	item
}: {
	draft: Draft;
	item: DistributiveOmit<LandingLiveFeedItem, 'id' | 'at'>;
}) => {
	const entry: LandingLiveFeedItem = { ...item, id: draft.serial++, at: draft.at };

	draft.feed = [entry, ...draft.feed];

	if (entry.kind === 'play' || entry.kind === 'end') {
		draft.lastEvent = entry;
	}
};

const pushReceipt = ({
	draft,
	receipt
}: {
	draft: Draft;
	receipt: DistributiveOmit<LandingLiveReceipt, 'id'>;
}) => {
	const entry: LandingLiveReceipt = { ...receipt, id: draft.serial++ };

	draft.receipts = [entry, ...draft.receipts].slice(0, MAX_RECEIPTS);
};

const runStep = ({
	config,
	draft,
	step,
	previous
}: {
	config: LandingLiveEventConfig;
	draft: Draft;
	step: LandingLiveStep;
	previous: number;
}) => {
	if (step.kind === 'friend') {
		const percent = landingLiveSidePrice({ side: step.side, yes: draft.percent });

		draft.friendCalls = {
			...draft.friendCalls,
			[step.who]: { side: step.side, percent, at: step.at }
		};
		pushFeed({ draft, item: { kind: 'friend', who: step.who, side: step.side, percent } });

		return;
	}

	if (step.kind === 'pause') {
		draft.paused = true;
		pushFeed({ draft, item: { kind: 'info', text: { key: config.pauseFeed } } });

		return;
	}

	if (step.kind === 'end') {
		draft.score = step.score ?? draft.score;
		draft.done = true;
		draft.paused = false;
		draft.percent = config.result === 'yes' ? 100 : 0;
		draft.points = [...draft.points, [config.to, draft.percent]];
		pushFeed({ draft, item: { kind: 'end', score: draft.score } });

		return;
	}

	draft.paused = false;
	draft.score = step.score ?? draft.score;
	draft.points = [...draft.points, [step.at, previous], [step.at, draft.percent]];

	if (nonNullish(step.pin)) {
		draft.pins = [...draft.pins, { at: step.at, percent: draft.percent, label: step.pin }];
	}

	pushFeed({ draft, item: { kind: 'play', text: step.text, major: nonNullish(step.pin) } });
	draft.move = { delta: draft.percent - previous, cause: step.cause };

	const { call } = draft;

	if (step.receipt !== true || isNullish(call) || call.at >= step.at) {
		return;
	}

	const now = landingLiveSidePrice({ side: call.side, yes: draft.percent });

	if (now - call.percent >= LANDING_LIVE_RECEIPT_POINTS) {
		pushReceipt({
			draft,
			receipt: {
				kind: 'called',
				side: call.side,
				percent: call.percent,
				ahead: Math.max(1, Math.round(step.at - call.at)),
				cause: step.cause,
				now
			}
		});
	}
};

const revealAndSettleMoments = ({
	config,
	draft
}: {
	config: LandingLiveEventConfig;
	draft: Draft;
}) => {
	for (const moment of config.moments) {
		if (!draft.revealed.includes(moment.id) && draft.at >= moment.close) {
			draft.revealed = [...draft.revealed, moment.id];
			pushFeed({
				draft,
				item: {
					kind: 'reveal',
					picks: LANDING_LIVE_SQUAD.map((who) => [who, config.squadPicks[who][moment.id]] as const)
				}
			});
		}
	}

	const due = config.moments.filter(
		({ id, settle }) => !draft.settled.includes(id) && draft.at >= settle
	);

	for (const moment of due) {
		draft.settled = [...draft.settled, moment.id];
		pushFeed({
			draft,
			item: { kind: 'settled', result: moment.result, question: moment.question }
		});

		const call = draft.momentCalls[moment.id];

		if (nonNullish(call)) {
			pushReceipt({
				draft,
				receipt:
					call.side === moment.result
						? { kind: 'moment-won', result: moment.result, percent: call.percent }
						: { kind: 'moment-lost', result: moment.result, side: call.side, percent: call.percent }
			});
		}
	}
};

/** One step of the replay. A finished event stays as it is. */
export const advanceLandingLive = ({
	config,
	state,
	step_ms
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	step_ms: number;
}): LandingLiveState => {
	if (state.done) {
		return state;
	}

	const draft: Draft = { ...state };
	const previous = state.percent;

	draft.elapsed_ms = state.elapsed_ms + step_ms;
	draft.at = Math.min(
		config.to,
		config.from + (draft.elapsed_ms / config.duration_ms) * (config.to - config.from)
	);
	draft.percent = landingLiveChance({ config, at: draft.at });

	while (draft.next < config.script.length && draft.at >= config.script[draft.next].at) {
		runStep({ config, draft, step: config.script[draft.next], previous });
		draft.next++;
	}

	revealAndSettleMoments({ config, draft });

	if (!draft.done) {
		draft.points = [...draft.points, [draft.at, draft.percent]];
	}

	return draft;
};

/** The viewer's main call, at the live price; refused while paused, after the end or once made. */
export const callLandingLive = ({
	state,
	side
}: {
	state: LandingLiveState;
	side: LandingLiveSide;
}): LandingLiveState => {
	if (state.done || state.paused || nonNullish(state.call)) {
		return state;
	}

	const draft: Draft = { ...state };
	const percent = landingLiveSidePrice({ side, yes: state.percent });

	draft.call = { side, percent, at: state.at };
	pushFeed({ draft, item: { kind: 'mine', side, percent, moment: false } });

	return draft;
};

/** The viewer's call on the open Moment; refused once it has locked or been called, while paused and after the end. */
export const callLandingLiveMoment = ({
	config,
	state,
	side
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	side: LandingLiveSide;
}): LandingLiveState => {
	const moment = currentLandingLiveMoment({ config, state });

	if (
		state.done ||
		state.paused ||
		isNullish(moment) ||
		state.at >= moment.close ||
		nonNullish(state.momentCalls[moment.id])
	) {
		return state;
	}

	const draft: Draft = { ...state };
	const percent = landingLiveSidePrice({ side, yes: moment.yesPercent });

	draft.momentCalls = { ...state.momentCalls, [moment.id]: { side, percent, at: state.at } };
	pushFeed({ draft, item: { kind: 'mine', side, percent, moment: true } });

	return draft;
};

const mainCallValue = ({
	config,
	state,
	call
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	call: LandingLiveCall | undefined;
}): number => {
	if (isNullish(call)) {
		return 0;
	}

	if (state.done) {
		return call.side === config.result ? landingLiveEarns(call.percent) : -LANDING_LIVE_CALL_SIZE;
	}

	const now = landingLiveSidePrice({ side: call.side, yes: state.percent });

	return (
		Math.round((LANDING_LIVE_CALL_SIZE * now) / Math.max(1, call.percent)) - LANDING_LIVE_CALL_SIZE
	);
};

const momentSideOf = ({
	config,
	state,
	who,
	moment
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	who: LandingLiveSquadFriend | 'you';
	moment: LandingLiveMoment;
}): LandingLiveSide | undefined =>
	who === 'you' ? state.momentCalls[moment.id]?.side : config.squadPicks[who][moment.id];

/**
 * The squad table: VXP won or lost this event. Moments count once settled;
 * the main call counts at the live price until the end. Best first; on a
 * tie the viewer goes below the friends.
 */
export const landingLiveStandings = ({
	config,
	state
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
}): LandingLiveStanding[] =>
	(['you', ...LANDING_LIVE_SQUAD] as const)
		.map((who, index) => {
			let points = mainCallValue({
				config,
				state,
				call: who === 'you' ? state.call : state.friendCalls[who]
			});

			for (const moment of config.moments) {
				const side = state.settled.includes(moment.id)
					? momentSideOf({ config, state, who, moment })
					: undefined;

				if (nonNullish(side)) {
					points +=
						side === moment.result
							? landingLiveEarns(landingLiveSidePrice({ side, yes: moment.yesPercent }))
							: -LANDING_LIVE_CALL_SIZE;
				}
			}

			return { who, points, index };
		})
		.sort((a, b) => b.points - a.points || b.index - a.index)
		.map(({ who, points }) => ({ who, points }));

/** The right call made at the lowest price, by anyone in the squad, Moments and main call. */
export const landingLiveBestCall = ({
	config,
	state,
	who: only
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	who?: LandingLiveSquadFriend | 'you';
}): LandingLiveBestCall | undefined => {
	let best: LandingLiveBestCall | undefined;

	const consider = (candidate: LandingLiveBestCall) => {
		if (isNullish(best) || candidate.percent < best.percent) {
			best = candidate;
		}
	};

	const people = (['you', ...LANDING_LIVE_SQUAD] as const).filter(
		(who) => isNullish(only) || who === only
	);

	for (const who of people) {
		for (const moment of config.moments) {
			const side = momentSideOf({ config, state, who, moment });

			if (side === moment.result) {
				consider({
					who,
					side,
					percent: landingLiveSidePrice({ side, yes: moment.yesPercent }),
					question: moment.question
				});
			}
		}

		const main = who === 'you' ? state.call : state.friendCalls[who];

		if (nonNullish(main) && main.side === config.result) {
			consider({ who, side: main.side, percent: main.percent, question: config.question });
		}
	}

	return best;
};

/** Whether the viewer took part at all: a main call or any Moment. */
export const landingLivePlayed = (state: LandingLiveState): boolean =>
	nonNullish(state.call) || Object.keys(state.momentCalls).length > 0;

/** The score at a point of the event's clock, from the script. */
export const landingLiveScoreAt = ({
	config,
	at
}: {
	config: LandingLiveEventConfig;
	at: number;
}): LandingLiveScore =>
	config.script.reduce<LandingLiveScore>(
		(score, step) =>
			step.at <= at && 'score' in step && nonNullish(step.score) ? step.score : score,
		config.score
	);
