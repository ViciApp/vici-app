import { DAY_IN_MS, HOUR_IN_MS, MINUTE_IN_MS } from '#lib/constants/time.constants.ts';
import {
	formatSettleDate,
	formatSettlesCountdown,
	formatSettlesIn,
	formatSettlesOn
} from '#lib/utils/market-settle.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const NOW_MS = 1_800_000_000_000;

describe('market-settle.utils', () => {
	describe('formatSettlesIn', () => {
		const settles = (leftMs: number): string =>
			formatSettlesIn({ expiryMs: NOW_MS + leftMs, nowMs: NOW_MS, locale: 'en' });

		it('counts whole days, with a singular for one day', () => {
			assert.equal(settles(12 * DAY_IN_MS), 'Settles in 12 days');
			assert.equal(settles(11.6 * DAY_IN_MS), 'Settles in 12 days');
			assert.equal(settles(DAY_IN_MS), 'Settles in 1 day');
			assert.equal(settles(1.4 * DAY_IN_MS), 'Settles in 1 day');
		});

		it('counts hours under a day, with a singular for one hour', () => {
			assert.equal(settles(5 * HOUR_IN_MS), 'Settles in 5 hours');
			assert.equal(settles(HOUR_IN_MS), 'Settles in 1 hour');
			assert.equal(settles(DAY_IN_MS - MINUTE_IN_MS), 'Settles in 23 hours');
		});

		it('says within the hour under an hour', () => {
			assert.equal(settles(20 * MINUTE_IN_MS), 'Settles within the hour');
		});

		it('switches to months from two months out', () => {
			assert.equal(settles(59 * DAY_IN_MS), 'Settles in 59 days');
			assert.equal(settles(120 * DAY_IN_MS), 'Settles in 4 months');
		});

		it('never counts into the past', () => {
			assert.equal(settles(0), 'Settling now');
			assert.equal(settles(-3 * DAY_IN_MS), 'Settling now');
		});
	});

	describe('formatSettlesOn', () => {
		// Midday in the runner's own time zone: the date is formatted in local
		// time, so a UTC fixture would land on another day east of UTC+12.
		const expiryMs = new Date(2026, 11, 31, 12).getTime();

		it('always writes the year', () => {
			assert.equal(formatSettleDate({ expiryMs, locale: 'en' }), '31 Dec 2026');
			assert.equal(formatSettlesOn({ expiryMs, locale: 'en' }), 'Settles on 31 Dec 2026');
		});

		it('follows the locale for the order of day, month and year', () => {
			assert.equal(formatSettleDate({ expiryMs, locale: 'it' }), '31 dic 2026');
			assert.equal(formatSettleDate({ expiryMs, locale: 'de' }), '31. Dez. 2026');
		});
	});

	describe('formatSettlesCountdown', () => {
		// Noon local time, so calendar-day arithmetic holds in any time zone.
		const NOON_MS = new Date(2026, 10, 29, 12).getTime();
		const at = (day: number): number => new Date(2026, 10, 29 + day, 12).getTime();
		const atHour = ({ day, hour }: { day: number; hour: number }): number =>
			new Date(2026, 10, 29 + day, hour).getTime();
		const countdown = ({ expiryMs, short }: { expiryMs: number; short?: boolean }): string =>
			formatSettlesCountdown({ expiryMs, nowMs: NOON_MS, locale: 'en', short });

		it('reads today and tomorrow by calendar day, in both forms', () => {
			assert.equal(countdown({ expiryMs: atHour({ day: 0, hour: 23 }) }), 'settles today');
			assert.equal(countdown({ expiryMs: atHour({ day: 1, hour: 1 }) }), 'settles tomorrow');
			assert.equal(
				countdown({ expiryMs: atHour({ day: 1, hour: 23 }), short: true }),
				'settles tomorrow'
			);
		});

		it('counts calendar days up to two months', () => {
			assert.equal(countdown({ expiryMs: atHour({ day: 2, hour: 1 }) }), 'settles in 2 days');
			assert.equal(countdown({ expiryMs: at(17) }), 'settles in 17 days');
			assert.equal(countdown({ expiryMs: at(59) }), 'settles in 59 days');
		});

		it('drops "settles in" in the short form', () => {
			assert.equal(countdown({ expiryMs: at(17), short: true }), '17 days');
			assert.equal(countdown({ expiryMs: at(122), short: true }), '4 months');
		});

		it('reads rounded months from two months on', () => {
			assert.equal(countdown({ expiryMs: at(60) }), 'settles in 2 months');
			assert.equal(countdown({ expiryMs: at(122) }), 'settles in 4 months');
		});

		it('says settling now once the expiry has passed', () => {
			assert.equal(countdown({ expiryMs: NOON_MS }), 'settling now');
			assert.equal(countdown({ expiryMs: at(-1), short: true }), 'settling now');
		});
	});
});
