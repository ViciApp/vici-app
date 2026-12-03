// Seeds the E2E database with the fixture account. Idempotent, so a local
// re-run converges instead of failing:
//
//   - the admin account gets an email identity and the admin role, so the
//     specs can drive the admin settings API after a normal OTP sign-in;
//   - the beta gate starts open: a local run interrupted mid-spec can leave it
//     set, and every spec except the gate's own assumes it is off;
//   - every fixture series gets its `market_metadata` tags, and the ones that
//     carry translations their `market_translations` rows, written by the
//     admin through the same upserts the curator routes use.
//
// Run with `bun run e2e:seed` after `bun run migrate`.

import { isNullish, nonNullish } from '@dfinity/utils';
import { deleteAppSetting } from '../src/admin/settings';
import { BETA_GATE_SETTING_KEY } from '../src/auth/beta-gate';
import type { AuthedUser } from '../src/auth/guard';
import { normalizeEmail } from '../src/auth/identity';
import { pool, query } from '../src/db/client';
import { upsertMarketMetadata } from '../src/markets/metadata';
import { upsertMarketTranslation } from '../src/markets/translations';
import { E2E_ADMIN_EMAIL, E2E_ALL_SERIES, type E2eSeries } from './fixtures';
import { assertE2eEnvironment } from './guard';

const seedAdmin = async (): Promise<AuthedUser> => {
	const email = normalizeEmail(E2E_ADMIN_EMAIL);
	const existing = await query<{ user_id: string }>(
		`select user_id from auth_identities where provider = 'email' and subject = $1`,
		[email]
	);
	const existingUserId = existing[0]?.user_id;

	if (nonNullish(existingUserId)) {
		await query(`update users set role = 'admin' where id = $1`, [existingUserId]);

		return { id: existingUserId, role: 'admin' };
	}

	const created = await query<{ id: string }>(
		`insert into users (role) values ('admin') returning id`
	);
	const userId = created[0]?.id;

	if (isNullish(userId)) {
		throw new Error('admin user insert returned no row');
	}

	await query(
		`insert into auth_identities (user_id, provider, subject, email) values ($1, 'email', $2, $2)`,
		[userId, email]
	);

	return { id: userId, role: 'admin' };
};

export const seedCatalog = async ({
	admin,
	series = E2E_ALL_SERIES
}: {
	admin: AuthedUser;
	series?: E2eSeries[];
}): Promise<void> => {
	for (const { seriesId, tags, translations = {} } of series) {
		await upsertMarketMetadata({ user: admin, seriesId, body: { tags } });

		for (const [locale, translation] of Object.entries(translations)) {
			await upsertMarketTranslation({
				user: admin,
				seriesId,
				locale,
				// The fake registry's resolution clause is its description.
				body: { ...translation, resolution: translation.description }
			});
		}
	}
};

if (import.meta.main) {
	assertE2eEnvironment(process.env);

	await seedCatalog({ admin: await seedAdmin() });
	await deleteAppSetting(BETA_GATE_SETTING_KEY);

	console.log('e2e seed applied');

	await pool.end();
}
