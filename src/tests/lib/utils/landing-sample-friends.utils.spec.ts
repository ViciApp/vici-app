import {
	isLandingFriendSearchSure,
	landingAvatarFace,
	landingCrowdSide,
	landingFriendCall,
	landingFriendQuery,
	landingFriendSearch,
	landingFriendSearchHandle,
	landingFriendSearchKeeps,
	landingFriendSearchPicks,
	landingFriendsMatching,
	landingHandleEdits,
	landingSampleFriendsOf
} from '#lib/utils/landing-sample-friends.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const SAMPLE = ['gio', 'lena', 'tim', 'ella', 'grace', 'giulia', 'anto'];

describe('landingSampleFriendsOf', () => {
	it('names the same three distinct sample friends for the same series', () => {
		const first = landingSampleFriendsOf(
			'fbf8a877ad82426660f382415be1adb68c502f492fc20a2d9f1144a76e754ec8'
		);
		const again = landingSampleFriendsOf(
			'fbf8a877ad82426660f382415be1adb68c502f492fc20a2d9f1144a76e754ec8'
		);

		assert.deepEqual(again, first);
		assert.equal(new Set(first.handles).size, 3);
		first.handles.forEach((handle) => assert.ok(SAMPLE.includes(handle)));
	});

	it('keeps the count of others between 57 and 436', () => {
		for (let i = 0; i < 200; i++) {
			const { others } = landingSampleFriendsOf(`series-${i}`);

			assert.ok(others >= 57);
			assert.ok(others <= 436);
		}
	});

	it('spreads markets over different named friends', () => {
		const named = new Set(
			Array.from({ length: 50 }, (_, i) => landingSampleFriendsOf(`series-${i}`).handles[0])
		);

		assert.ok(named.size > 3);
	});
});

describe('landingAvatarFace', () => {
	it('draws a sample friend by portrait', () => {
		assert.deepEqual(landingAvatarFace('gio'), {
			kind: 'portrait',
			src: '/src/lib/assets/landing/friends/gio.jpg'
		});
		assert.deepEqual(landingAvatarFace('@Anto'), {
			kind: 'portrait',
			src: '/src/lib/assets/landing/friends/anto.jpg'
		});
	});

	it('draws anyone else as a letter disc of the first letter', () => {
		assert.deepEqual(landingAvatarFace('marco'), { kind: 'letter', letter: 'M' });
		assert.deepEqual(landingAvatarFace('@zoe'), { kind: 'letter', letter: 'Z' });
	});
});

describe('landingFriendQuery', () => {
	it('reads the handle after "@", lower-cased, up to a space', () => {
		assert.equal(landingFriendQuery(' @Gio called'), 'gio');
		assert.equal(landingFriendQuery('@'), '');
	});

	it('is undefined for a plain search', () => {
		assert.equal(landingFriendQuery('bitcoin'), undefined);
	});
});

describe('landingFriendsMatching', () => {
	it('lists the sample friends a prefix starts', () => {
		assert.deepEqual(landingFriendsMatching('gi'), ['gio', 'giulia']);
		assert.deepEqual(landingFriendsMatching('zz'), []);
		assert.equal(landingFriendsMatching('').length, SAMPLE.length);
	});
});

describe('landingFriendCall', () => {
	const seriesId = 'series-7';
	const [named] = landingSampleFriendsOf(seriesId).handles;
	const outsider = SAMPLE.find(
		(handle) => !landingSampleFriendsOf(seriesId).handles.some((friend) => friend === handle)
	);

	it('gives a friend of the market the side the crowd leans to', () => {
		assert.equal(landingFriendCall({ seriesId, handle: named, yesPercent: 64 }), 'yes');
		assert.equal(landingFriendCall({ seriesId, handle: named, yesPercent: 31 }), 'no');
		assert.equal(landingCrowdSide(50), 'yes');
	});

	it('gives nothing for another friend or an unknown price', () => {
		assert.equal(
			landingFriendCall({ seriesId, handle: outsider ?? 'nobody', yesPercent: 64 }),
			undefined
		);
		assert.equal(landingFriendCall({ seriesId, handle: named }), undefined);
	});
});

describe('landingHandleEdits', () => {
	it('counts a letter changed, missing or extra as one edit', () => {
		assert.equal(landingHandleEdits({ from: 'tom', to: 'tim' }), 1);
		assert.equal(landingHandleEdits({ from: 'giula', to: 'giulia' }), 1);
		assert.equal(landingHandleEdits({ from: 'gioo', to: 'gio' }), 1);
	});

	it('counts two neighbouring letters swapped as one edit', () => {
		assert.equal(landingHandleEdits({ from: 'lean', to: 'lena' }), 1);
	});

	it('is zero for the same handle and grows with the difference', () => {
		assert.equal(landingHandleEdits({ from: 'grace', to: 'grace' }), 0);
		assert.equal(landingHandleEdits({ from: '', to: 'anto' }), 4);
		assert.equal(landingHandleEdits({ from: 'antonio', to: 'anto' }), 3);
	});
});

describe('landingFriendSearch', () => {
	it('finds a sample friend by their handle', () => {
		assert.deepEqual(landingFriendSearch('gio'), { kind: 'friend', typed: 'gio', handle: 'gio' });
	});

	it('is still typing for "" or the start of one or more handles', () => {
		assert.deepEqual(landingFriendSearch('gi'), {
			kind: 'typing',
			typed: 'gi',
			friends: ['gio', 'giulia']
		});
		assert.deepEqual(landingFriendSearch('gr'), {
			kind: 'typing',
			typed: 'gr',
			friends: ['grace']
		});
		assert.equal(landingFriendSearch('').kind, 'typing');
	});

	it('guesses the closest friend for a mistyped handle', () => {
		const guesses: [string, string][] = [
			['gioo', 'gio'],
			['tom', 'tim'],
			['lean', 'lena'],
			['giula', 'giulia'],
			['grase', 'grace'],
			['ela', 'ella']
		];

		guesses.forEach(([typed, handle]) =>
			assert.deepEqual(landingFriendSearch(typed), { kind: 'guess', typed, handle }, typed)
		);
	});

	it('allows one edit up to four characters and two beyond', () => {
		assert.equal(landingFriendSearch('gxxo').kind, 'none');
		assert.deepEqual(landingFriendSearch('grxxe'), {
			kind: 'guess',
			typed: 'grxxe',
			handle: 'grace'
		});
	});

	it('does not guess under three characters', () => {
		assert.deepEqual(landingFriendSearch('io'), { kind: 'none', typed: 'io' });
		assert.deepEqual(landingFriendSearch('zz'), { kind: 'none', typed: 'zz' });
	});

	it('finds nobody when no friend is close enough', () => {
		assert.deepEqual(landingFriendSearch('antonio'), { kind: 'none', typed: 'antonio' });
		assert.deepEqual(landingFriendSearch('zzzz'), { kind: 'none', typed: 'zzzz' });
	});

	it('takes the first friend in order on a tie', () => {
		// "tio" is one edit from both "gio" and "tim"; "gio" comes first.
		assert.deepEqual(landingFriendSearch('tio'), { kind: 'guess', typed: 'tio', handle: 'gio' });
	});

	it('reads the handle as landingFriendQuery gives it: lower-cased, without "@"', () => {
		assert.deepEqual(landingFriendSearch(landingFriendQuery('  @GIOO  ') ?? ''), {
			kind: 'guess',
			typed: 'gioo',
			handle: 'gio'
		});
	});
});

describe('isLandingFriendSearchSure', () => {
	it('applies a handle typed right at once and waits on a guess or nobody', () => {
		assert.equal(isLandingFriendSearchSure(landingFriendSearch('gio')), true);
		assert.equal(isLandingFriendSearchSure(landingFriendSearch('gi')), true);
		assert.equal(isLandingFriendSearchSure(landingFriendSearch('gioo')), false);
		assert.equal(isLandingFriendSearchSure(landingFriendSearch('zz')), false);
	});
});

describe('landingFriendSearchHandle', () => {
	it('is the friend found or guessed, and nobody otherwise', () => {
		assert.equal(landingFriendSearchHandle(landingFriendSearch('gio')), 'gio');
		assert.equal(landingFriendSearchHandle(landingFriendSearch('tom')), 'tim');
		assert.equal(landingFriendSearchHandle(landingFriendSearch('gi')), undefined);
		assert.equal(landingFriendSearchHandle(landingFriendSearch('zz')), undefined);
		assert.equal(landingFriendSearchHandle(undefined), undefined);
	});
});

describe('landingFriendSearchPicks', () => {
	it('offers the friends a handle starts, or the one guessed', () => {
		assert.deepEqual(landingFriendSearchPicks(landingFriendSearch('gi')), ['gio', 'giulia']);
		assert.deepEqual(landingFriendSearchPicks(landingFriendSearch('lean')), ['lena']);
		assert.deepEqual(landingFriendSearchPicks(landingFriendSearch('zz')), []);
	});
});

describe('landingFriendSearchKeeps', () => {
	it('keeps the markets a friend found or guessed called', () => {
		[landingFriendSearch('gio'), landingFriendSearch('gioo')].forEach((search) => {
			assert.equal(landingFriendSearchKeeps({ search, called: true }), true);
			assert.equal(landingFriendSearchKeeps({ search, called: false }), false);
		});
	});

	it('keeps every market while a handle is typed or a first guess waits', () => {
		assert.equal(
			landingFriendSearchKeeps({ search: landingFriendSearch('gi'), called: false }),
			true
		);
		assert.equal(landingFriendSearchKeeps({ search: undefined, called: false }), true);
	});

	it('keeps none when nobody is close', () => {
		assert.equal(
			landingFriendSearchKeeps({ search: landingFriendSearch('zz'), called: true }),
			false
		);
	});
});
