import type { LandingSampleFriend } from '#lib/constants/landing-sample-friends.constants.ts';
import type { LandingLiveEventConfig } from '#lib/types/landing-live.ts';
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

/** Whether the viewer last left a room expanded; the next room opens the same way. */
export const LANDING_LIVE_EXPANDED_KEY = 'vici:landing-live-expanded';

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

/**
 * A football match, minutes 55 to 90: three Moments (the pace of nine a
 * match, one open at a time, each settled before the next opens), a
 * penalty review that freezes calls, a goal, a red card and a late
 * equaliser. It settles No.
 */
const FOOTBALL: LandingLiveEventConfig = {
	id: 'football',
	category: 'sports',
	kind: 'landing.live.football.kind',
	home: 'Barcelona',
	away: 'Real Madrid',
	question: 'landing.live.football.question',
	tileLabel: 'landing.live.football.tile',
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
			text: { key: 'landing.live.football.goal_penalty' },
			cause: { key: 'landing.live.football.cause_goal' },
			pin: 'landing.live.football.pin_goal',
			receipt: true,
			score: [2, 1]
		},
		{ at: 66, kind: 'friend', who: 'lena', side: 'yes' },
		{
			at: 78,
			kind: 'play',
			text: { key: 'landing.live.football.red_card' },
			cause: { key: 'landing.live.football.cause_red_card' },
			pin: 'landing.live.football.pin_red_card'
		},
		{
			at: 86,
			kind: 'play',
			text: { key: 'landing.live.football.equaliser' },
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
			question: 'landing.live.football.moment_goal_75',
			open: 56,
			close: 61,
			settle: 64,
			result: 'yes',
			yesPercent: 41
		},
		{
			id: 1,
			question: 'landing.live.football.moment_equalise_80',
			open: 67,
			close: 71,
			settle: 80,
			result: 'no',
			yesPercent: 24
		},
		{
			id: 2,
			question: 'landing.live.football.moment_another_goal',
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

/** The live rooms, in the order of the rail. */
export const LANDING_LIVE_EVENTS: readonly LandingLiveEventConfig[] = [FOOTBALL];
