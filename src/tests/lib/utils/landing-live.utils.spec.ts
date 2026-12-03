import {
	LANDING_LIVE_EVENTS,
	LANDING_LIVE_STEP_MS
} from '#lib/constants/landing-live.constants.ts';
import type { LandingLiveState } from '#lib/types/landing-live.ts';
import {
	advanceLandingLive,
	callLandingLive,
	callLandingLiveMoment,
	currentLandingLiveMoment,
	landingLiveBestCall,
	landingLiveChance,
	landingLiveEarns,
	landingLiveStandings,
	startLandingLive
} from '#lib/utils/landing-live.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const [FOOTBALL, ESPORTS] = LANDING_LIVE_EVENTS;

const runUntil = ({ state, at }: { state: LandingLiveState; at: number }): LandingLiveState => {
	let next = state;

	while (!next.done && next.at < at) {
		next = advanceLandingLive({ config: FOOTBALL, state: next, step_ms: LANDING_LIVE_STEP_MS });
	}

	return next;
};

describe('landing-live.utils', () => {
	it('starts at the first minute with the opening chance and score', () => {
		const state = startLandingLive(FOOTBALL);

		assert.equal(state.at, 55);
		assert.equal(state.percent, landingLiveChance({ config: FOOTBALL, at: 55 }));
		assert.deepEqual(state.score, [1, 1]);
		assert.equal(state.done, false);
		assert.equal(state.feed[0].kind, 'info');
	});

	it('plays the whole replay in its duration and settles on the result', () => {
		const end = runUntil({ state: startLandingLive(FOOTBALL), at: 90 });

		assert.equal(end.done, true);
		assert.equal(end.elapsed_ms, FOOTBALL.duration_ms);
		assert.equal(end.percent, 0);
		assert.deepEqual(end.score, [2, 2]);
		assert.deepEqual(end.points.at(-1), [90, 0]);
		assert.equal(end.feed[0].kind, 'end');
		assert.deepEqual(
			end.pins.map(({ at }) => at),
			[64, 78, 86]
		);
		assert.deepEqual(end.settled, [0, 1, 2]);
		assert.equal(
			advanceLandingLive({ config: FOOTBALL, state: end, step_ms: LANDING_LIVE_STEP_MS }),
			end
		);
	});

	it('freezes calls during the pause and lets them through after the next play', () => {
		const paused = runUntil({ state: startLandingLive(FOOTBALL), at: 63 });

		assert.equal(paused.paused, true);
		assert.equal(callLandingLive({ state: paused, side: 'yes' }), paused);

		const after = runUntil({ state: paused, at: 64.5 });

		assert.equal(after.paused, false);
		assert.deepEqual(after.score, [2, 1]);
		assert.notEqual(callLandingLive({ state: after, side: 'yes' }).call, undefined);
	});

	it('takes one main call at the live price and gives a receipt when the crowd moves its way', () => {
		const start = startLandingLive(FOOTBALL);
		const called = callLandingLive({ state: start, side: 'yes' });

		assert.deepEqual(called.call, { side: 'yes', percent: start.percent, at: 55 });
		assert.equal(callLandingLive({ state: called, side: 'no' }), called);

		const afterGoal = runUntil({ state: called, at: 64.5 });
		const [receipt] = afterGoal.receipts;

		assert.equal(receipt.kind, 'called');
		assert.equal(receipt.kind === 'called' && receipt.ahead, 9);
		assert.equal(receipt.kind === 'called' && receipt.now, afterGoal.pins[0].percent);
	});

	it('takes a Moment call only while it is open, then settles and reveals it', () => {
		const open = runUntil({ state: startLandingLive(FOOTBALL), at: 57 });

		assert.equal(currentLandingLiveMoment({ config: FOOTBALL, state: open })?.id, 0);

		const paused = { ...open, paused: true };

		assert.equal(callLandingLiveMoment({ config: FOOTBALL, state: paused, side: 'yes' }), paused);

		const called = callLandingLiveMoment({ config: FOOTBALL, state: open, side: 'yes' });

		assert.deepEqual(called.momentCalls[0], { side: 'yes', percent: 41, at: open.at });
		assert.equal(callLandingLiveMoment({ config: FOOTBALL, state: called, side: 'no' }), called);

		const locked = runUntil({ state: called, at: 61.5 });

		assert.deepEqual(locked.revealed, [0]);
		assert.equal(callLandingLiveMoment({ config: FOOTBALL, state: locked, side: 'yes' }), locked);

		const settled = runUntil({ state: locked, at: 64.5 });

		assert.deepEqual(settled.settled, [0]);
		assert.equal(
			settled.receipts.some(({ kind }) => kind === 'moment-won'),
			true
		);
	});

	it('ranks the squad by VXP won or lost, Moments once settled and the main call at the result', () => {
		let state = callLandingLive({ state: startLandingLive(FOOTBALL), side: 'yes' });
		const entry = state.call?.percent ?? 0;

		state = runUntil({ state, at: 57 });
		state = callLandingLiveMoment({ config: FOOTBALL, state, side: 'yes' });
		state = runUntil({ state, at: 90 });

		const standings = landingLiveStandings({ config: FOOTBALL, state });
		const you = standings.find(({ who }) => who === 'you');

		assert.ok(entry > 0);
		assert.equal(you?.points, landingLiveEarns(41) - 50);
		assert.equal(standings.length, 4);
		assert.deepEqual(
			standings.map(({ points }) => points),
			[...standings.map(({ points }) => points)].sort((a, b) => b - a)
		);
	});

	it('names the right call made at the lowest price as the best call', () => {
		const state = runUntil({ state: startLandingLive(FOOTBALL), at: 90 });
		const best = landingLiveBestCall({ config: FOOTBALL, state });

		assert.deepEqual(best, {
			who: 'gio',
			side: 'yes',
			percent: 31,
			question: { key: 'landing.live.football.moment_another_goal' }
		});
		assert.equal(landingLiveBestCall({ config: FOOTBALL, state, who: 'you' }), undefined);
	});

	it('plays a map in rounds with the same engine, settling Yes', () => {
		let state = startLandingLive(ESPORTS);

		while (!state.done) {
			state = advanceLandingLive({ config: ESPORTS, state, step_ms: LANDING_LIVE_STEP_MS });
		}

		assert.equal(state.at, 24);
		assert.equal(state.percent, 100);
		assert.deepEqual(state.score, [13, 11]);
		assert.deepEqual(state.settled, [0, 1, 2, 3]);
		assert.deepEqual(
			state.pins.map(({ label }) => label),
			['landing.live.esports.pin_ace', 'landing.live.esports.pin_clutch']
		);
	});

	it('pays a right 50 VXP call by its price', () => {
		assert.equal(landingLiveEarns(50), 50);
		assert.equal(landingLiveEarns(25), 150);
	});
});
