import {
	landingAvatarFace,
	landingCrowdSide,
	landingFriendCall,
	landingFriendQuery,
	landingFriendsMatching,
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
			src: '/landing/friends/gio.jpg'
		});
		assert.deepEqual(landingAvatarFace('@Anto'), {
			kind: 'portrait',
			src: '/landing/friends/anto.jpg'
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
