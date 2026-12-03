// Public profile lookup by account id. Accounts are keyed by uuid; the
// app can still hold an on-chain principal where an id is expected (the
// anonymous placeholder identity, a legacy owner), and such a lookup must read
// as absent instead of failing the uuid bind as a 500. Someone else's profile
// carries only the public preferences; the owner reads the whole bag.

import { isNullish } from '@dfinity/utils';
import { beforeAll, describe, expect, test } from 'bun:test';
import { createSession } from '../src/auth/sessions';
import { app } from '../src/index';
import { ensureMigrated } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';

const PUBLIC_PREFERENCES = { sharing: { leaderboardOptIn: false } };

describe('GET /api/v1/profiles/:userId', () => {
	test.each(['2vxsx-fae', 'not-a-uuid'])(
		'reads the non-uuid id %s as an absent profile',
		async (id) => {
			const res = await app.handle(new Request(`http://localhost/api/v1/profiles/${id}`));

			expect(res.status).toBe(200);
			expect(await res.json()).toEqual({ profile: null });
		}
	);
});

describe.if(dbAvailable)('public profile preferences', () => {
	let userId: string;
	let nickname: string;

	const read = async ({ path, viewer }: { path: string; viewer?: string }): Promise<unknown> => {
		const headers: Record<string, string> = isNullish(viewer)
			? {}
			: { cookie: `vici_session=${await createSession(viewer)}` };
		const res = await app.handle(new Request(`http://localhost/api/v1${path}`, { headers }));

		expect(res.status).toBe(200);

		return await res.json();
	};

	beforeAll(async () => {
		await ensureMigrated();

		({
			userId,
			profile: { nickname }
		} = await createTestProfile({
			visibility: 'public',
			preferences: {
				defaultAmount: { flow: '25', manual: '250' },
				sharing: { leaderboardOptIn: false },
				savedMarketIds: ['series-a'],
				favoriteParticipantId: 'team-a',
				onboardingCompleted: true
			}
		}));
	});

	test("a stranger's and an anonymous by-id read carry only the leaderboard opt-out", async () => {
		const stranger = (await createTestProfile()).userId;

		for (const viewer of [undefined, stranger]) {
			const { profile } = (await read({ path: `/profiles/${userId}`, viewer })) as {
				profile: { userId: string; preferences: unknown };
			};

			expect(profile.userId).toBe(userId);
			expect(profile.preferences).toEqual(PUBLIC_PREFERENCES);
		}
	});

	test('search results carry only the leaderboard opt-out', async () => {
		const { items } = (await read({
			path: `/profiles/search?${new URLSearchParams({ q: nickname })}`
		})) as { items: { userId: string; preferences: unknown }[] };

		expect(items.map((item) => item.userId)).toEqual([userId]);
		expect(items[0]?.preferences).toEqual(PUBLIC_PREFERENCES);
	});

	test('a handle lookup by someone else carries only the leaderboard opt-out', async () => {
		const stranger = (await createTestProfile()).userId;
		const { profile } = (await read({
			path: `/profiles/by-handle?${new URLSearchParams({ handle: `@${nickname}` })}`,
			viewer: stranger
		})) as { profile: { userId: string; preferences: unknown } };

		expect(profile.userId).toBe(userId);
		expect(profile.preferences).toEqual(PUBLIC_PREFERENCES);
	});

	test('the owner reads their whole preferences bag', async () => {
		for (const path of [`/profiles/${userId}`, '/profiles/me']) {
			const { profile } = (await read({ path, viewer: userId })) as {
				profile: { preferences: Record<string, unknown> };
			};

			expect(profile.preferences).toMatchObject({
				defaultAmount: { flow: '25', manual: '250' },
				sharing: { leaderboardOptIn: false },
				savedMarketIds: ['series-a'],
				favoriteParticipantId: 'team-a',
				onboardingCompleted: true
			});
		}
	});
});
