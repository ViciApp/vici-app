// vici.app migrates no legacy account: a first sign-in whose email the
// legacy identity export still holds provisions a fresh account, links no
// legacy principal, and leaves any provisional account for that principal
// untouched.

import { beforeAll, describe, expect, test } from 'bun:test';
import { resolveIdentity } from '../src/auth/identity';
import { query } from '../src/db/client';
import { ensureMigrated, uniqueEmail, uniquePrincipal } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

describe.if(dbAvailable)('sign-in with an address the legacy app knew', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('provisions a new account with no legacy link and adopts nothing', async () => {
		const email = uniqueEmail();
		const principal = uniquePrincipal();
		const provisional = await query<{ id: string }>(
			`insert into users (claim_pending) values (true) returning id`
		);
		const provisionalId = provisional[0]?.id;

		await query(
			`insert into legacy_principals (principal, user_id, matched_via) values ($1, $2, 'etl')`,
			[principal, provisionalId]
		);
		await query(
			`insert into legacy_auth_identities (principal, provider, openid_email, profile_email)
			 values ($1, 'google', $2, $2)`,
			[principal, email]
		);

		const userId = await resolveIdentity({ provider: 'email', subject: email, email });

		expect(userId).not.toBe(provisionalId);
		expect(
			await query(`select principal from legacy_principals where user_id = $1`, [userId])
		).toEqual([]);
		expect(
			await query<{ user_id: string; matched_via: string }>(
				`select user_id, matched_via from legacy_principals where principal = $1`,
				[principal]
			)
		).toEqual([{ user_id: provisionalId ?? '', matched_via: 'etl' }]);
		expect(
			await query<{ claim_pending: boolean }>(`select claim_pending from users where id = $1`, [
				provisionalId
			])
		).toEqual([{ claim_pending: true }]);
	});
});
