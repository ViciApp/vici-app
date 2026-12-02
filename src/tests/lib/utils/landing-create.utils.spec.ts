import {
	addDays,
	createCalendarMonth,
	createMentions,
	defaultCircleDay,
	defaultPublicDay,
	findSimilarMarket,
	guessCreateCategory,
	isCreateDayOpen,
	isCreateQuestionReady,
	nextCreateCategory,
	shiftMonth,
	thisWeekend,
	tidyCreateQuestion
} from '#lib/utils/landing-create.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

// Monday 1 December 2026, local noon.
const MONDAY = new Date(2026, 11, 1, 12);
const SUNDAY = new Date(2026, 11, 6, 12);

const MARKETS = [
	{ id: 'a', title: 'Will Bitcoin close above $150k on New Year’s Eve?' },
	{ id: 'b', title: 'Will Dune: Part Three open above $100M domestic?' }
];

describe('findSimilarMarket', () => {
	it('finds the open market that shares most of the topic words', () => {
		assert.equal(
			findSimilarMarket({ question: 'Dune Part Three opens above 100M', markets: MARKETS })?.id,
			'b'
		);
	});

	it('matches a word by its start, so a shorter form finds the longer one', () => {
		assert.equal(findSimilarMarket({ question: 'bitc close above', markets: MARKETS })?.id, 'a');
	});

	it('finds words in a script without spaces', () => {
		assert.equal(
			findSimilarMarket({
				question: '沙丘3首周末票房',
				markets: [{ id: 'z', title: '《沙丘3》首周末票房会超过1亿美元吗？' }]
			})?.id,
			'z'
		);
	});

	it('offers nothing for a question of fewer than two topic words', () => {
		assert.equal(findSimilarMarket({ question: 'will the Dune', markets: MARKETS }), undefined);
	});

	it('offers nothing below the shared share', () => {
		assert.equal(
			findSimilarMarket({ question: 'Will Dune win the Oscar for best picture', markets: MARKETS }),
			undefined
		);
	});
});

describe('createMentions', () => {
	it('keeps known handles once each, in order, ignoring case', () => {
		assert.deepEqual(
			createMentions({
				question: 'Will @Lena beat @gio and @lena? @nobody',
				handles: ['gio', 'lena']
			}),
			['lena', 'gio']
		);
	});
});

describe('guessCreateCategory', () => {
	it('names the category whose words the question uses most', () => {
		assert.equal(guessCreateCategory('Will Bitcoin pass 200k?'), 'crypto');
		assert.equal(guessCreateCategory('Will Inter win the league?'), 'sport');
	});

	it('leaves an unknown topic open', () => {
		assert.equal(guessCreateCategory('Will my cat sleep all day?'), undefined);
	});
});

describe('nextCreateCategory', () => {
	it('follows the words until the visitor picks, and keeps the last guess for an unknown topic', () => {
		assert.equal(
			nextCreateCategory({ question: 'Will the film win?', current: undefined, chosen: false }),
			'culture'
		);
		assert.equal(
			nextCreateCategory({ question: 'Will it?', current: 'culture', chosen: false }),
			'culture'
		);
		assert.equal(nextCreateCategory({ question: 'bitcoin', current: 'art', chosen: true }), 'art');
	});
});

describe('isCreateQuestionReady', () => {
	it('counts the question without its @handles', () => {
		assert.equal(isCreateQuestionReady('@gio @lena ok'), false);
		assert.equal(isCreateQuestionReady('@gio wins tonight'), true);
	});
});

describe('tidyCreateQuestion', () => {
	it('reads as a question in English, with days and months capitalised', () => {
		assert.equal(
			tidyCreateQuestion({ question: '@gio runs a marathon on saturday!!', locale: 'en' }),
			'Will runs a marathon on Saturday?'
		);
		assert.equal(
			tidyCreateQuestion({ question: 'is it snowing in march.', locale: 'en' }),
			'Is it snowing in March?'
		);
	});

	it('leaves "may" alone, a verb more often than a month', () => {
		assert.equal(
			tidyCreateQuestion({ question: 'who may win the cup', locale: 'en' }),
			'Who may win the cup?'
		);
	});

	it('only tidies the ends in other languages', () => {
		assert.equal(
			tidyCreateQuestion({ question: 'nevicherà a marzo', locale: 'it' }),
			'Nevicherà a marzo?'
		);
	});

	it('is empty when only handles were typed', () => {
		assert.equal(tidyCreateQuestion({ question: '@gio ', locale: 'en' }), '');
	});
});

describe('closing days', () => {
	it('defaults a circle prediction to a week, or to what its words say', () => {
		assert.equal(defaultCircleDay({ question: 'Will gio run?', today: MONDAY }), '2026-12-08');
		assert.equal(defaultCircleDay({ question: 'tonight?', today: MONDAY }), '2026-12-01');
		assert.equal(defaultCircleDay({ question: 'tomorrow?', today: MONDAY }), '2026-12-02');
		assert.equal(defaultCircleDay({ question: 'this weekend?', today: MONDAY }), '2026-12-05');
		assert.equal(defaultCircleDay({ question: 'on Sunday?', today: MONDAY }), '2026-12-06');
		assert.equal(defaultCircleDay({ question: 'by 2027?', today: MONDAY }), '2026-12-31');
	});

	it('defaults a public prediction to three months, or the calendar’s end when it names a year', () => {
		assert.equal(defaultPublicDay({ question: 'Will it?', today: MONDAY }), '2027-03-02');
		assert.equal(defaultPublicDay({ question: 'in 2027?', today: MONDAY }), '2027-12-31');
	});

	it('counts Sunday as this weekend', () => {
		assert.equal(thisWeekend(SUNDAY), '2026-12-06');
		assert.equal(thisWeekend(MONDAY), '2026-12-05');
	});

	it('never goes past the calendar’s last day', () => {
		const late = new Date(2027, 11, 20, 12);

		assert.equal(defaultPublicDay({ question: 'Will it?', today: late }), '2027-12-31');
		assert.equal(defaultCircleDay({ question: 'Will it?', today: late }), '2027-12-27');
		assert.equal(addDays({ today: late, days: 30 }), '2027-12-31');
	});

	it('adds days across a month end', () => {
		assert.equal(addDays({ today: MONDAY, days: 31 }), '2027-01-01');
	});
});

describe('the calendar', () => {
	it('starts weeks on Monday', () => {
		const { lead, days } = createCalendarMonth('2026-12');

		assert.equal(lead, 1);
		assert.equal(days.length, 31);
		assert.equal(days[0], '2026-12-01');
	});

	it('moves by months across years', () => {
		assert.equal(shiftMonth({ month: '2026-12', by: 1 }), '2027-01');
		assert.equal(shiftMonth({ month: '2027-01', by: -1 }), '2026-12');
	});

	it('offers today up to its last day', () => {
		assert.equal(isCreateDayOpen({ day: '2026-11-30', today: MONDAY }), false);
		assert.equal(isCreateDayOpen({ day: '2026-12-01', today: MONDAY }), true);
		assert.equal(isCreateDayOpen({ day: '2028-01-01', today: MONDAY }), false);
	});
});
