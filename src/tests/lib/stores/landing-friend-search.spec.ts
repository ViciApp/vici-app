import type { LandingFriendSearchState as LandingFriendSearchStateType } from '#lib/stores/landing-friend-search.svelte.ts';
import assert from 'node:assert/strict';
import { afterEach, before, beforeEach, describe, it, mock } from 'node:test';

// The state keeps its result in a Svelte rune; outside the Svelte compiler a
// plain value stands in for `$state`, which is all the timing needs.
let LandingFriendSearchState: typeof LandingFriendSearchStateType;

before(async () => {
	Object.assign(globalThis, { $state: <T>(value: T): T => value });
	({ LandingFriendSearchState } = await import('#lib/stores/landing-friend-search.svelte.ts'));
});

describe('LandingFriendSearchState', () => {
	beforeEach(() => mock.timers.enable({ apis: ['setTimeout'] }));

	afterEach(() => mock.timers.reset());

	it('applies a friend or a handle still being typed at once', () => {
		const search = new LandingFriendSearchState();

		search.typed('gi');
		assert.equal(search.current?.kind, 'typing');

		search.typed('gio');
		assert.deepEqual(search.current, { kind: 'friend', typed: 'gio', handle: 'gio' });
	});

	it('guesses only once typing pauses for 300ms, keeping the last result until then', () => {
		const search = new LandingFriendSearchState();

		search.typed('gi');
		search.typed('gix');
		mock.timers.tick(299);
		assert.equal(search.current?.kind, 'typing');

		mock.timers.tick(1);
		assert.deepEqual(search.current, { kind: 'guess', typed: 'gix', handle: 'gio' });
	});

	it('restarts the wait on every key', () => {
		const search = new LandingFriendSearchState();

		search.typed('zz');
		mock.timers.tick(200);
		search.typed('zzz');
		mock.timers.tick(200);
		assert.equal(search.current, undefined);

		mock.timers.tick(100);
		assert.deepEqual(search.current, { kind: 'none', typed: 'zzz' });
	});

	it('drops a waiting guess once the handle is typed right or the "@" is gone', () => {
		const search = new LandingFriendSearchState();

		search.typed('gioo');
		search.typed('gio');
		mock.timers.tick(300);
		assert.equal(search.current?.kind, 'friend');

		search.typed('zz');
		search.typed(undefined);
		mock.timers.tick(300);
		assert.equal(search.current, undefined);
	});

	it('stop cancels a waiting guess', () => {
		const search = new LandingFriendSearchState();

		search.typed('zz');
		search.stop();
		mock.timers.tick(300);
		assert.equal(search.current, undefined);
	});
});
