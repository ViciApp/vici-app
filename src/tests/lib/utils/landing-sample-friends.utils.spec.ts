import {
	landingAvatarFace,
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
	it('draws a sample friend by portrait with their own ring', () => {
		assert.deepEqual(landingAvatarFace('gio'), {
			kind: 'portrait',
			src: '/landing/friends/gio.jpg',
			ring: 1
		});
		assert.deepEqual(landingAvatarFace('@Anto'), {
			kind: 'portrait',
			src: '/landing/friends/anto.jpg',
			ring: 7
		});
	});

	it('draws anyone else as a letter disc toned by the first letter', () => {
		assert.deepEqual(landingAvatarFace('marco'), { kind: 'letter', letter: 'M', tone: 'violet' });
		assert.deepEqual(landingAvatarFace('@zoe'), { kind: 'letter', letter: 'Z', tone: 'stone' });
	});
});
