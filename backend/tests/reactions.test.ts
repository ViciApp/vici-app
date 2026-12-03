// Activity feed reactions: one like per (activity, liker), unlike, their
// consistency under concurrent-ish writes, the received-likes inbox, and
// which posts and likes the public lists show and a hard delete removes.

import { beforeAll, describe, expect, test } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { hardDeleteAccount } from '../src/account/lifecycle';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import {
	boundedLimit,
	DEFAULT_ACTIVITY_LIMIT,
	DEFAULT_REACTIONS_LIMIT,
	MAX_ACTIVITY_LIMIT,
	MAX_REACTIONS_LIMIT
} from '../src/routes/social';
import {
	ActivityNotFoundError,
	createActivity,
	likeActivity,
	listActivities,
	listReactions,
	listReceivedReactions,
	unlikeActivity
} from '../src/social/activities';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { createTestProfile, hibernateProfile, softDeleteProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';

const likesOf = async (activityKey: string): Promise<number> => {
	const rows = await query<{ count: number }>(
		`select count(*)::int as count from activity_reactions where activity_key = $1`,
		[activityKey]
	);

	return rows[0]?.count ?? 0;
};

describe.if(dbAvailable)('activities', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('creates a keyed activity and lists it', async () => {
		const { userId } = await createTestProfile();
		const timestamp = Date.now();

		const activity = await createActivity({
			userId,
			type: 'trade',
			title: 'Placed a prediction',
			marketId: 'srs_1',
			timestamp
		});

		expect(activity.key).toBe(`${userId}#${timestamp}#trade`);

		const items = await listActivities({ limit: 50 });

		expect(items.some((item) => item.key === activity.key)).toBe(true);
	});

	test('rejects unknown types and unsafe timestamps', async () => {
		const userId = await createTestUser();

		expect(
			createActivity({ userId, type: 'bogus', title: 't', timestamp: Date.now() })
		).rejects.toThrow('Unknown activity type');

		expect(
			createActivity({ userId, type: 'trade', title: 't', timestamp: Number.MAX_SAFE_INTEGER + 1 })
		).rejects.toThrow('safe integer');
	});

	test('filters by type', async () => {
		const { userId } = await createTestProfile();

		await createActivity({ userId, type: 'comment', title: 'c', timestamp: Date.now() });

		const comments = await listActivities({ limit: 100, type: 'comment' });

		expect(comments.length).toBeGreaterThan(0);
		expect(comments.every((item) => item.type === 'comment')).toBe(true);
	});
});

describe.if(dbAvailable)('likes', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	const seedActivity = async (): Promise<string> => {
		const { userId } = await createTestProfile();
		const activity = await createActivity({
			userId,
			type: 'trade',
			title: 'Placed a prediction',
			timestamp: Date.now()
		});

		return activity.key;
	};

	test('a re-like keeps one like', async () => {
		const activityKey = await seedActivity();
		const liker = await createTestUser();

		await likeActivity({ likerId: liker, activityKey, timestamp: Date.now(), activityTitle: 't' });

		expect(await likesOf(activityKey)).toBe(1);

		// The legacy rollup table stays until a migration drops it; nothing
		// may write it again.
		const legacy = await query(`select 1 from activity_reaction_counts where activity_key = $1`, [
			activityKey
		]);

		expect(legacy).toHaveLength(0);

		await likeActivity({ likerId: liker, activityKey, timestamp: Date.now(), activityTitle: 't' });

		expect(await likesOf(activityKey)).toBe(1);
	});

	test('unlike removes the like; a second unlike is a no-op', async () => {
		const activityKey = await seedActivity();
		const liker = await createTestUser();

		await likeActivity({ likerId: liker, activityKey, timestamp: Date.now(), activityTitle: 't' });
		await unlikeActivity({ likerId: liker, activityKey });

		expect(await likesOf(activityKey)).toBe(0);

		await unlikeActivity({ likerId: liker, activityKey });

		expect(await likesOf(activityKey)).toBe(0);
	});

	test('concurrent-ish likes from distinct users land one like each', async () => {
		const activityKey = await seedActivity();
		const likers = await Promise.all(Array.from({ length: 8 }, () => createTestUser()));

		await Promise.all(
			likers.map((likerId) =>
				likeActivity({ likerId, activityKey, timestamp: Date.now(), activityTitle: 't' })
			)
		);

		expect(await likesOf(activityKey)).toBe(8);

		await Promise.all(likers.map((likerId) => unlikeActivity({ likerId, activityKey })));

		expect(await likesOf(activityKey)).toBe(0);
	});

	test('rejects a malformed activity key and an oversized title', async () => {
		const liker = await createTestUser();

		expect(
			likeActivity({
				likerId: liker,
				activityKey: 'not-a-key',
				timestamp: Date.now(),
				activityTitle: 't'
			})
		).rejects.toThrow('reaction key');

		expect(
			likeActivity({
				likerId: liker,
				activityKey: await seedActivity(),
				timestamp: Date.now(),
				activityTitle: 'x'.repeat(501)
			})
		).rejects.toThrow('at most 500');
	});

	test('rejects a reaction to a nonexistent activity and writes no row', async () => {
		const liker = await createTestUser();
		// Structurally valid key, but no activities row behind it.
		const phantomKey = `${randomUUID()}#${Date.now()}#trade`;

		await expect(
			likeActivity({
				likerId: liker,
				activityKey: phantomKey,
				timestamp: Date.now(),
				activityTitle: 't'
			})
		).rejects.toThrow(ActivityNotFoundError);

		expect(await likesOf(phantomKey)).toBe(0);
	});

	test('reactions list surfaces the denormalized fields', async () => {
		const activityKey = await seedActivity();
		const { userId: liker } = await createTestProfile();

		await likeActivity({
			likerId: liker,
			activityKey,
			timestamp: Date.now(),
			activityTitle: 'Denormalized title',
			marketId: 'srs_9'
		});

		const reactions = await listReactions({ limit: 1000 });
		const mine = reactions.find((r) => r.activityKey === activityKey && r.liker === liker);

		expect(mine?.activityTitle).toBe('Denormalized title');
		expect(mine?.marketId).toBe('srs_9');
	});
});

describe.if(dbAvailable)('received reactions', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	// The activity key is `${userId}#${timestamp}#${type}`: two activities of
	// one author created in the same millisecond would share it, so each gets
	// its own timestamp.
	let lastTimestamp = Date.now();

	const activityOf = async (userId: string): Promise<string> => {
		lastTimestamp += 1;

		const { key } = await createActivity({
			userId,
			type: 'trade',
			title: 'Placed a prediction',
			timestamp: lastTimestamp
		});

		return key;
	};

	const like = async ({
		likerId,
		activityKey
	}: {
		likerId: string;
		activityKey: string;
	}): Promise<void> =>
		await likeActivity({ likerId, activityKey, timestamp: Date.now(), activityTitle: 't' });

	const profiledUser = async (): Promise<string> => (await createTestProfile()).userId;

	test('lists the likes on the author own activities, past newer likes elsewhere', async () => {
		const author = await profiledUser();
		const ownKey = await activityOf(author);
		const fan = await profiledUser();

		await like({ likerId: fan, activityKey: ownKey });

		const otherKey = await activityOf(await profiledUser());

		for (const likerId of await Promise.all([profiledUser(), profiledUser()])) {
			await like({ likerId, activityKey: otherKey });
		}

		const window = await listReactions({ limit: 2 });

		expect(window.some((r) => r.activityKey === ownKey)).toBe(false);

		const received = await listReceivedReactions({ authorId: author, limit: 2 });

		expect(received.map(({ activityKey, liker }) => ({ activityKey, liker }))).toEqual([
			{ activityKey: ownKey, liker: fan }
		]);
	});

	test('returns newest first and honours the limit', async () => {
		const author = await createTestUser();
		const first = await activityOf(author);
		const second = await activityOf(author);
		const fan = await createTestUser();

		await like({ likerId: fan, activityKey: first });
		await like({ likerId: fan, activityKey: second });

		const received = await listReceivedReactions({ authorId: author, limit: 1 });

		expect(received.map(({ activityKey }) => activityKey)).toEqual([second]);
		expect(await listReceivedReactions({ authorId: author, limit: 0 })).toEqual([]);
	});

	test('the route answers the signed-in author only', async () => {
		const author = await createTestUser();
		const ownKey = await activityOf(author);
		const fan = await createTestUser();

		await like({ likerId: fan, activityKey: ownKey });

		const anonymous = await app.handle(
			new Request('http://localhost/api/v1/social/activity-reactions/received')
		);

		expect(anonymous.status).toBe(401);

		const signedIn = await app.handle(
			new Request('http://localhost/api/v1/social/activity-reactions/received?limit=10', {
				headers: { cookie: `vici_session=${await createSession(author)}` }
			})
		);
		const { items } = (await signedIn.json()) as { items: { activityKey: string }[] };

		expect(signedIn.status).toBe(200);
		expect(items.map(({ activityKey }) => activityKey)).toEqual([ownKey]);

		const asFan = await app.handle(
			new Request('http://localhost/api/v1/social/activity-reactions/received', {
				headers: { cookie: `vici_session=${await createSession(fan)}` }
			})
		);

		expect(((await asFan.json()) as { items: unknown[] }).items).toEqual([]);
	});
});

describe('boundedLimit', () => {
	test('each surface caps at its own ceiling, so both defaults are reachable', () => {
		expect(
			boundedLimit({ raw: undefined, fallback: DEFAULT_ACTIVITY_LIMIT, max: MAX_ACTIVITY_LIMIT })
		).toBe(DEFAULT_ACTIVITY_LIMIT);
		expect(
			boundedLimit({ raw: '2000', fallback: DEFAULT_ACTIVITY_LIMIT, max: MAX_ACTIVITY_LIMIT })
		).toBe(MAX_ACTIVITY_LIMIT);

		expect(
			boundedLimit({ raw: undefined, fallback: DEFAULT_REACTIONS_LIMIT, max: MAX_REACTIONS_LIMIT })
		).toBe(DEFAULT_REACTIONS_LIMIT);
		expect(
			boundedLimit({
				raw: `${DEFAULT_REACTIONS_LIMIT}`,
				fallback: DEFAULT_REACTIONS_LIMIT,
				max: MAX_REACTIONS_LIMIT
			})
		).toBe(DEFAULT_REACTIONS_LIMIT);
		expect(
			boundedLimit({ raw: '5000', fallback: DEFAULT_REACTIONS_LIMIT, max: MAX_REACTIONS_LIMIT })
		).toBe(MAX_REACTIONS_LIMIT);
	});

	test('falls back on non-integer and negative input', () => {
		for (const raw of ['-5', '1.5', 'abc', 'NaN']) {
			expect(boundedLimit({ raw, fallback: DEFAULT_ACTIVITY_LIMIT, max: MAX_ACTIVITY_LIMIT })).toBe(
				DEFAULT_ACTIVITY_LIMIT
			);
		}
	});
});

describe.if(dbAvailable)('public feed visibility', () => {
	let visible: string;
	let hidden: string[];

	const post = async ({
		userId,
		type = 'comment'
	}: {
		userId: string;
		type?: 'comment' | 'settlement';
	}): Promise<string> =>
		(await createActivity({ userId, type, title: 'post', timestamp: Date.now() })).key;

	beforeAll(async () => {
		await ensureMigrated();

		visible = (await createTestProfile()).userId;

		const softDeleted = (await createTestProfile()).userId;
		const hibernated = (await createTestProfile()).userId;

		await softDeleteProfile(softDeleted);
		await hibernateProfile(hibernated);

		hidden = [softDeleted, hibernated, await createTestUser()];
	});

	test('lists only the activities of publicly visible profiles, and every settlement', async () => {
		const shown = await post({ userId: visible });
		const hiddenPosts = await Promise.all(hidden.map((userId) => post({ userId })));
		const settlement = await post({ userId: hidden[0] ?? visible, type: 'settlement' });

		const keys = (await listActivities({ limit: MAX_ACTIVITY_LIMIT })).map(({ key }) => key);

		expect(keys).toContain(shown);
		expect(keys).toContain(settlement);
		expect(hiddenPosts.filter((key) => keys.includes(key))).toEqual([]);
		expect(
			(await listActivities({ limit: MAX_ACTIVITY_LIMIT, type: 'settlement' })).map(
				({ key }) => key
			)
		).toContain(settlement);
	});

	test('lists only the likes a visible profile gave on a listed activity', async () => {
		const shown = await post({ userId: visible });
		const hiddenPost = await post({ userId: hidden[1] ?? visible });
		const fan = (await createTestProfile()).userId;
		const like = async (likerId: string, activityKey: string): Promise<void> =>
			await likeActivity({ likerId, activityKey, timestamp: Date.now(), activityTitle: 't' });

		await like(fan, shown);
		await like(fan, hiddenPost);

		for (const likerId of hidden) {
			await like(likerId, shown);
		}

		const listed = (await listReactions({ limit: MAX_REACTIONS_LIMIT })).filter(
			({ activityKey }) => activityKey === shown || activityKey === hiddenPost
		);

		expect(listed.map(({ activityKey, liker }) => ({ activityKey, liker }))).toEqual([
			{ activityKey: shown, liker: fan }
		]);
	});

	test('a hard delete removes the posts with the likes on them but keeps the settlements, and a rerun changes nothing', async () => {
		const { userId } = await createTestProfile();
		const { userId: other } = await createTestProfile();
		const comment = await post({ userId });
		const settlement = await post({ userId, type: 'settlement' });
		const othersPost = await post({ userId: other });

		for (const activityKey of [comment, othersPost]) {
			await likeActivity({ likerId: other, activityKey, timestamp: Date.now(), activityTitle: '' });
		}

		const remaining = async (): Promise<Record<string, string[]>> => ({
			activities: (
				await query<{ key: string }>(`select key from activities where key = any($1)`, [
					[comment, settlement, othersPost]
				])
			)
				.map(({ key }) => key)
				.sort(),
			likes: (
				await query<{ activity_key: string }>(
					`select activity_key from activity_reactions where liker = $1`,
					[other]
				)
			).map((row) => row.activity_key)
		});

		await hardDeleteAccount(userId);

		const afterPurge = await remaining();

		expect(afterPurge).toEqual({
			activities: [settlement, othersPost].sort(),
			likes: [othersPost]
		});

		await hardDeleteAccount(userId);

		expect(await remaining()).toEqual(afterPurge);
	});
});
