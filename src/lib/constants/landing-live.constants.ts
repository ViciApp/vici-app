import esportsPoster from '#lib/assets/landing/live/esports.jpg?url';
import esportsMp4 from '#lib/assets/landing/live/esports.mp4?url';
import esportsWebm from '#lib/assets/landing/live/esports.webm?url';
import type { LandingSampleFriend } from '#lib/constants/landing-sample-friends.constants.ts';
import type {
	LandingLiveEventConfig,
	LandingLiveScore,
	LandingLiveStep
} from '#lib/types/landing-live.ts';
import type { MessageKey } from '#lib/utils/i18n.utils.ts';

/** The replay advances in steps of this length, on a timer. */
export const LANDING_LIVE_STEP_MS = 500;

/** Every live call, main or Moment, is this size. */
export const LANDING_LIVE_CALL_SIZE = 50;

/** The crowd has moved this many points the viewer's way: a "Called it" card. */
export const LANDING_LIVE_RECEIPT_POINTS = 10;

/** The three sample friends in every room's squad, beside the viewer. */
export const LANDING_LIVE_SQUAD = [
	'ella',
	'gio',
	'lena'
] as const satisfies readonly LandingSampleFriend[];

export type LandingLiveSquadFriend = (typeof LANDING_LIVE_SQUAD)[number];

/** The recap card comes to the top of its scroller, this far below its edge. */
export const LANDING_LIVE_RECAP_SCROLL_GAP_PX = 8;

/** Whether the viewer last left a room expanded; the next room opens the same way. */
export const LANDING_LIVE_EXPANDED_KEY = 'vici:landing-live-expanded';

/** Whether the viewer hid a room's footage (following the match on another screen). */
export const LANDING_LIVE_VIDEO_HIDDEN_KEY = 'vici:landing-live-video-hidden';

const REPLAY_MS = 120_000;

/** Sample events about to start: a reminder only, no room. */
export const LANDING_LIVE_UPCOMING: ReadonlyArray<{
	home: string;
	away: string;
	startsIn: { key: MessageKey; count: number };
}> = [
	{
		home: 'Arsenal',
		away: 'Liverpool',
		startsIn: { key: 'landing.live.starts_in_min', count: 40 }
	},
	{ home: 'Inter', away: 'Juventus', startsIn: { key: 'landing.live.starts_in_h', count: 2 } }
];

// The clubs of the football replay, named once: the catalog lines take them as `{team}`.
const BARCELONA = 'Barcelona';
const REAL_MADRID = 'Real Madrid';

/**
 * A football match, minutes 55 to 90: three Moments (the pace of nine a
 * match, one open at a time, each settled before the next opens), a
 * penalty review that freezes calls, a goal, a red card and a late
 * equaliser. It settles No.
 */
const FOOTBALL: LandingLiveEventConfig = {
	id: 'football',
	category: 'sport',
	kind: 'landing.live.football.kind',
	home: BARCELONA,
	away: REAL_MADRID,
	question: { key: 'landing.live.football.question', params: { team: BARCELONA } },
	tileLabel: { key: 'landing.live.football.tile', params: { team: BARCELONA } },
	unit: 'minute',
	from: 55,
	to: 90,
	duration_ms: REPLAY_MS,
	score: [1, 1],
	chance: [
		[55, 38],
		[62.5, 34],
		[64, 34],
		[64.01, 67],
		[77.99, 74],
		[78, 80],
		[85.99, 86],
		[86, 22],
		[89.9, 6],
		[90, 0]
	],
	script: [
		{ at: 57, kind: 'friend', who: 'ella', side: 'yes' },
		{ at: 59.5, kind: 'friend', who: 'gio', side: 'no' },
		{ at: 62.5, kind: 'pause' },
		{
			at: 64,
			kind: 'play',
			text: { key: 'landing.live.football.goal_penalty', params: { team: BARCELONA } },
			cause: { key: 'landing.live.football.cause_goal' },
			pin: 'landing.live.football.pin_goal',
			receipt: true,
			score: [2, 1]
		},
		{ at: 66, kind: 'friend', who: 'lena', side: 'yes' },
		{
			at: 78,
			kind: 'play',
			text: { key: 'landing.live.football.red_card', params: { team: REAL_MADRID } },
			cause: { key: 'landing.live.football.cause_red_card' },
			pin: 'landing.live.football.pin_red_card'
		},
		{
			at: 86,
			kind: 'play',
			text: { key: 'landing.live.football.equaliser', params: { team: REAL_MADRID } },
			cause: { key: 'landing.live.football.cause_equaliser' },
			pin: 'landing.live.football.pin_goal',
			receipt: true,
			score: [2, 2]
		},
		{ at: 90, kind: 'end' }
	],
	moments: [
		{
			id: 0,
			question: { key: 'landing.live.football.moment_goal_75' },
			open: 56,
			close: 61,
			settle: 64,
			result: 'yes',
			yesPercent: 41
		},
		{
			id: 1,
			question: { key: 'landing.live.football.moment_equalise_80', params: { team: REAL_MADRID } },
			open: 67,
			close: 71,
			settle: 80,
			result: 'no',
			yesPercent: 24
		},
		{
			id: 2,
			question: { key: 'landing.live.football.moment_another_goal' },
			open: 81.5,
			close: 85,
			settle: 86,
			result: 'yes',
			yesPercent: 31
		}
	],
	squadPicks: {
		ella: ['yes', 'no', 'no'],
		gio: ['no', 'yes', 'yes'],
		lena: ['yes', 'no', 'yes']
	},
	result: 'no',
	endLabel: 'landing.live.football.end',
	endText: { key: 'landing.live.football.end_text' },
	startFeed: { key: 'landing.live.football.start' },
	pause: [62.5, 64],
	pauseLabel: 'landing.live.football.pause',
	pauseFeed: 'landing.live.football.pause_feed'
};

const KESTREL = 'Kestrel';
const HALDEN = 'Halden';

/** A round won with nothing more to it: a line in the feed and a step of the score. */
const round = ({
	n,
	team,
	score
}: {
	n: number;
	team: string;
	score: LandingLiveScore;
}): LandingLiveStep => ({
	at: n,
	kind: 'play',
	text: { key: 'landing.live.esports.round', params: { round: n, team, score: score.join('–') } },
	cause: { key: 'landing.live.esports.cause_round', params: { round: n } },
	score
});

/**
 * An esports map, rounds 16 to 24, with generated footage in place of the
 * stream. The clock counts rounds played (15 is after round 15); a Moment
 * opens in the pause before every other round and settles when that round
 * ends. The teams are invented. It settles Yes.
 */
const ESPORTS: LandingLiveEventConfig = {
	id: 'esports',
	category: 'gaming',
	kind: 'landing.live.esports.kind',
	home: KESTREL,
	away: HALDEN,
	question: { key: 'landing.live.esports.question', params: { team: KESTREL } },
	tileLabel: { key: 'landing.live.esports.tile', params: { team: KESTREL } },
	unit: 'round',
	from: 15,
	to: 24,
	duration_ms: REPLAY_MS,
	score: [8, 7],
	chance: [
		[15, 56],
		[15.99, 55],
		[16, 47],
		[16.99, 48],
		[17, 58],
		[17.99, 57],
		[18, 70],
		[18.99, 69],
		[19, 60],
		[19.99, 60],
		[20, 49],
		[20.99, 50],
		[21, 62],
		[21.99, 61],
		[22, 50],
		[22.99, 51],
		[23, 74],
		[23.99, 76],
		[24, 100]
	],
	script: [
		{ at: 15.4, kind: 'friend', who: 'ella', side: 'yes' },
		round({ n: 16, team: HALDEN, score: [8, 8] }),
		{ at: 16.5, kind: 'friend', who: 'gio', side: 'no' },
		round({ n: 17, team: KESTREL, score: [9, 8] }),
		{
			at: 18,
			kind: 'play',
			text: { key: 'landing.live.esports.ace', params: { team: KESTREL, score: '10–8' } },
			cause: { key: 'landing.live.esports.cause_ace' },
			pin: 'landing.live.esports.pin_ace',
			receipt: true,
			score: [10, 8]
		},
		{ at: 18.3, kind: 'friend', who: 'lena', side: 'yes' },
		round({ n: 19, team: HALDEN, score: [10, 9] }),
		round({ n: 20, team: HALDEN, score: [10, 10] }),
		round({ n: 21, team: KESTREL, score: [11, 10] }),
		{ at: 21.3, kind: 'pause' },
		round({ n: 22, team: HALDEN, score: [11, 11] }),
		{
			at: 23,
			kind: 'play',
			text: { key: 'landing.live.esports.clutch', params: { team: KESTREL, score: '12–11' } },
			cause: { key: 'landing.live.esports.cause_clutch' },
			pin: 'landing.live.esports.pin_clutch',
			receipt: true,
			score: [12, 11]
		},
		{ at: 24, kind: 'end', score: [13, 11] }
	],
	moments: [
		{
			id: 0,
			question: { key: 'landing.live.esports.moment_round_17', params: { team: KESTREL } },
			open: 16.05,
			close: 16.6,
			settle: 17,
			result: 'yes',
			yesPercent: 52
		},
		{
			id: 1,
			question: { key: 'landing.live.esports.moment_round_19', params: { team: HALDEN } },
			open: 18.05,
			close: 18.6,
			settle: 19,
			result: 'yes',
			yesPercent: 44
		},
		{
			id: 2,
			question: { key: 'landing.live.esports.moment_round_21', params: { team: HALDEN } },
			open: 20.05,
			close: 20.6,
			settle: 21,
			result: 'no',
			yesPercent: 47
		},
		{
			id: 3,
			question: { key: 'landing.live.esports.moment_clutch_23' },
			open: 22.05,
			close: 22.6,
			settle: 23,
			result: 'yes',
			yesPercent: 22
		}
	],
	squadPicks: {
		ella: ['yes', 'no', 'no', 'no'],
		gio: ['no', 'yes', 'yes', 'no'],
		lena: ['yes', 'yes', 'no', 'yes']
	},
	result: 'yes',
	endLabel: 'landing.live.esports.end',
	endText: { key: 'landing.live.esports.end_text', params: { team: KESTREL } },
	startFeed: { key: 'landing.live.esports.start', params: { team: KESTREL } },
	pause: [21.3, 22],
	pauseLabel: 'landing.live.esports.pause',
	pauseFeed: 'landing.live.esports.pause_feed',
	footage: {
		poster: esportsPoster,
		webm: esportsWebm,
		mp4: esportsMp4
	}
};

/** The live rooms, in the order of the rail. */
export const LANDING_LIVE_EVENTS: readonly LandingLiveEventConfig[] = [FOOTBALL, ESPORTS];
