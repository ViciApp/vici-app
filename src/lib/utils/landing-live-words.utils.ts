import type { AppLocale } from '#lib/constants/locale.constants.ts';
import type { LandingLiveEventConfig, LandingLiveState } from '#lib/types/landing-live.ts';
import { t } from '#lib/utils/i18n.utils.ts';
import {
	currentLandingLiveMoment,
	landingLiveMomentSecondsLeft
} from '#lib/utils/landing-live.utils.ts';
import { nonNullish } from '@dfinity/utils';

/**
 * How a live event's clock and state read, the same on its tile, its row
 * and in its room.
 */

/** A point of the event's clock, short: "64′" or "R18". */
export const landingLiveMark = ({
	config,
	at
}: {
	config: LandingLiveEventConfig;
	at: number;
}): string =>
	config.unit === 'minute'
		? `${Math.floor(at)}′`
		: `R${Math.min(config.to, Math.max(config.from + 1, Math.ceil(at - 0.05)))}`;

/** The running clock: "64′", or "Round 18". */
export const landingLiveClock = ({
	config,
	at,
	locale
}: {
	config: LandingLiveEventConfig;
	at: number;
	locale: AppLocale;
}): string =>
	config.unit === 'minute'
		? landingLiveMark({ config, at })
		: t({
				locale,
				key: 'landing.live.clock_round',
				params: { round: Math.min(config.to, Math.floor(at) + 1) }
			});

/** "0:12" until the open Moment locks. */
export const landingLiveMomentClock = (seconds: number): string =>
	`0:${seconds < 10 ? '0' : ''}${seconds}`;

/** The score between the two names: "Barcelona 1–1 Real Madrid". */
export const landingLiveScoreLine = ({
	config,
	state,
	locale
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	locale: AppLocale;
}): string =>
	t({
		locale,
		key: 'landing.live.score_line',
		params: { home: config.home, away: config.away, score: state.score.join('–') }
	});

/**
 * The status beside the live dot on a tile or row: the end label once
 * over, the Moment's countdown while one is open, else the clock.
 */
export const landingLiveStatus = ({
	config,
	state,
	locale
}: {
	config: LandingLiveEventConfig;
	state: LandingLiveState;
	locale: AppLocale;
}): string => {
	if (state.done) {
		return t({ locale, key: config.endLabel });
	}

	const moment = currentLandingLiveMoment({ config, state });

	if (nonNullish(moment) && state.at < moment.close) {
		return t({
			locale,
			key: 'landing.live.moment_clock',
			params: {
				clock: landingLiveMomentClock(
					landingLiveMomentSecondsLeft({ config, moment, at: state.at })
				)
			}
		});
	}

	return landingLiveClock({ config, at: state.at, locale });
};

/** An event about to start, by name ("Arsenal v Liverpool"), and the line its reminder opens the claim with. */
export const landingLiveUpcomingWords = ({
	event,
	locale
}: {
	event: { home: string; away: string };
	locale: AppLocale;
}): { name: string; remindAck: string } => {
	const name = t({
		locale,
		key: 'landing.live.versus',
		params: { home: event.home, away: event.away }
	});

	return {
		name,
		remindAck: t({ locale, key: 'landing.live.remind_ack', params: { event: name } })
	};
};

/** When a call was made, as the room says it back: "In minute 64." or "In round 18." */
export const landingLiveWhen = ({
	config,
	at,
	locale
}: {
	config: LandingLiveEventConfig;
	at: number;
	locale: AppLocale;
}): string =>
	config.unit === 'minute'
		? t({ locale, key: 'landing.live.when_minute', params: { minute: Math.floor(at) } })
		: t({
				locale,
				key: 'landing.live.when_round',
				params: { round: Math.min(config.to, Math.floor(at) + 1) }
			});

/** VXP won or lost, signed: "+72", "−50", "0". */
export const landingLivePoints = (points: number): string =>
	`${points > 0 ? '+' : points < 0 ? '−' : ''}${Math.abs(points)}`;

/** A squad member by name: "You" or "@ella". */
export const landingLiveWho = ({ who, locale }: { who: string; locale: AppLocale }): string =>
	who === 'you' ? t({ locale, key: 'landing.live.you' }) : `@${who}`;
