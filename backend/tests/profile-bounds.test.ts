// Profile size bounds: every free string and list a client writes on the
// profile is capped on write, and a row stored before the caps reads at the
// bounded size on the public and the owner's reads.

import { beforeAll, describe, expect, test } from 'bun:test';
import { createSession } from '../src/auth/sessions';
import { query } from '../src/db/client';
import { app } from '../src/index';
import { EMAIL_MAX_LENGTH } from '../src/lib/constants';
import {
	getProfileView,
	type OwnProfile,
	PROFILE_AVATAR_MAX_LENGTH,
	PROFILE_LIST_MAX_ITEMS,
	PROFILE_SAVED_MARKETS_MAX_ITEMS,
	PROFILE_TEXT_MAX_LENGTH,
	ProfileValidationError
} from '../src/profiles/profile';
import { upsertMyProfile } from '../src/profiles/profile-write';
import { ensureMigrated } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';

const text = (length: number): string => 'a'.repeat(length);

const list = ({ items, length = 8 }: { items: number; length?: number }): string[] =>
	Array.from({ length: items }, (_, index) => `${index}`.padStart(length, 'x'));

const fieldOf = ({ profile, field }: { profile: OwnProfile; field: string }): unknown =>
	new Map(Object.entries(profile)).get(field);

const putProfile = async ({
	userId,
	body
}: {
	userId: string;
	body: Record<string, unknown>;
}): Promise<Response> =>
	await app.handle(
		new Request('http://localhost/api/v1/profiles/me', {
			method: 'PUT',
			headers: {
				cookie: `vici_session=${await createSession(userId)}`,
				'content-type': 'application/json'
			},
			body: JSON.stringify(body)
		})
	);

describe.if(dbAvailable)('profile write caps', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('the profile route answers a 1 MB avatar with a 400 and stores nothing', async () => {
		const { userId, profile } = await createTestProfile();
		const response = await putProfile({
			userId,
			body: { nickname: profile.nickname, avatar: text(1024 * 1024) }
		});

		expect(response.status).toBe(400);

		const [stored] = await query<{ avatar: string }>(
			`select avatar from profiles where user_id = $1`,
			[userId]
		);

		expect(stored?.avatar).toBe('');
	});

	test('a string at its cap is stored, one character more is refused', async () => {
		const { userId, profile } = await createTestProfile();
		const fields: [string, number][] = [
			['avatar', PROFILE_AVATAR_MAX_LENGTH],
			['avatarParts', PROFILE_TEXT_MAX_LENGTH],
			['archetype', PROFILE_TEXT_MAX_LENGTH],
			['email', EMAIL_MAX_LENGTH],
			['lastActiveDay', PROFILE_TEXT_MAX_LENGTH]
		];

		for (const [field, max] of fields) {
			const saved = await upsertMyProfile({
				userId,
				body: { nickname: profile.nickname, [field]: text(max) }
			});

			expect({ field, length: String(fieldOf({ profile: saved, field })).length }).toEqual({
				field,
				length: max
			});

			await expect(
				upsertMyProfile({ userId, body: { nickname: profile.nickname, [field]: text(max + 1) } })
			).rejects.toThrow(ProfileValidationError);
		}
	});

	test('a list at its cap is stored; one entry more or one overlong entry is refused', async () => {
		const { userId, profile } = await createTestProfile();

		for (const field of ['interests', 'earnedMenagerie']) {
			const saved = await upsertMyProfile({
				userId,
				body: { nickname: profile.nickname, [field]: list({ items: PROFILE_LIST_MAX_ITEMS }) }
			});

			const stored = fieldOf({ profile: saved, field });

			expect({ field, items: Array.isArray(stored) ? stored.length : 0 }).toEqual({
				field,
				items: PROFILE_LIST_MAX_ITEMS
			});

			await expect(
				upsertMyProfile({
					userId,
					body: { nickname: profile.nickname, [field]: list({ items: PROFILE_LIST_MAX_ITEMS + 1 }) }
				})
			).rejects.toThrow(ProfileValidationError);

			await expect(
				upsertMyProfile({
					userId,
					body: { nickname: profile.nickname, [field]: [text(PROFILE_TEXT_MAX_LENGTH + 1)] }
				})
			).rejects.toThrow(ProfileValidationError);
		}
	});

	test('preferences keep the latest saved markets and drop an overlong value', async () => {
		const { userId, profile } = await createTestProfile();
		const saved = list({ items: PROFILE_SAVED_MARKETS_MAX_ITEMS + 5 });

		const written = await upsertMyProfile({
			userId,
			body: {
				nickname: profile.nickname,
				preferences: {
					savedMarketIds: [...saved, text(PROFILE_TEXT_MAX_LENGTH + 1)],
					flowTags: list({ items: PROFILE_LIST_MAX_ITEMS + 1 }),
					favoriteParticipantId: text(PROFILE_TEXT_MAX_LENGTH + 1),
					defaultAmount: { flow: text(PROFILE_TEXT_MAX_LENGTH + 1), manual: '5' }
				}
			}
		});

		expect(written.preferences.savedMarketIds).toEqual(
			saved.slice(-PROFILE_SAVED_MARKETS_MAX_ITEMS)
		);
		expect(written.preferences.flowTags).toHaveLength(PROFILE_LIST_MAX_ITEMS);
		expect(written.preferences.favoriteParticipantId).toBe('');
		expect(written.preferences.defaultAmount).toEqual({ flow: '0', manual: '5' });

		const [stored] = await query<{ preferences: { savedMarketIds: string[] } }>(
			`select preferences from profiles where user_id = $1`,
			[userId]
		);

		expect(stored?.preferences.savedMarketIds).toHaveLength(PROFILE_SAVED_MARKETS_MAX_ITEMS);
	});
});

describe.if(dbAvailable)('a profile stored before the caps', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	const storeOversized = async (userId: string): Promise<void> => {
		await query(
			`update profiles
			 set avatar = $2, archetype = $3, interests = $4, preferences = $5
			 where user_id = $1`,
			[
				userId,
				text(PROFILE_AVATAR_MAX_LENGTH + 1),
				text(PROFILE_TEXT_MAX_LENGTH + 1),
				JSON.stringify(list({ items: PROFILE_LIST_MAX_ITEMS + 10 })),
				JSON.stringify({ savedMarketIds: list({ items: PROFILE_SAVED_MARKETS_MAX_ITEMS + 10 }) })
			]
		);
	};

	test('reads at the bounded size, for others and for the owner', async () => {
		const { userId } = await createTestProfile();

		await storeOversized(userId);

		for (const callerId of [undefined, userId]) {
			const view = await getProfileView({ userId, callerId });

			expect(view?.avatar).toBe('');
			expect(view?.archetype).toBe('');
			expect(view?.interests).toHaveLength(PROFILE_LIST_MAX_ITEMS);
		}

		const own = (await getProfileView({ userId, callerId: userId })) as OwnProfile | undefined;

		expect(own?.preferences.savedMarketIds).toHaveLength(PROFILE_SAVED_MARKETS_MAX_ITEMS);
	});

	test("the owner's write of their own read goes through and stores the bounded row", async () => {
		const { userId } = await createTestProfile();

		await storeOversized(userId);

		for (let run = 0; run < 2; run++) {
			const own = await getProfileView({ userId, callerId: userId });
			const response = await putProfile({ userId, body: { ...own } });

			expect(response.status).toBe(200);
		}

		const [stored] = await query<{ avatar: string; interests: string[] }>(
			`select avatar, interests from profiles where user_id = $1`,
			[userId]
		);

		expect(stored?.avatar).toBe('');
		expect(stored?.interests).toHaveLength(PROFILE_LIST_MAX_ITEMS);
	});
});
