// vici.app migrates no legacy account: a first sign-in provisions a fresh
// account, links no legacy principal, and leaves a principal already linked
// to another account where it is.

import { beforeAll, describe, expect, test } from 'bun:test';
import { resolveIdentity } from '../src/auth/identity';
import { query } from '../src/db/client';
import { createTestUser, ensureMigrated, uniqueEmail, uniquePrincipal } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

describe.if(dbAvailable)('first sign-in and legacy principals', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('provisions a new account with no legacy link and takes over nothing', async () => {
		const email = uniqueEmail();
		const principal = uniquePrincipal();
		const ownerId = await createTestUser();

		await query(
			`insert into legacy_principals (principal, user_id, matched_via) values ($1, $2, 'etl')`,
			[principal, ownerId]
		);

		const userId = await resolveIdentity({ provider: 'email', subject: email, email });

		expect(userId).not.toBe(ownerId);
		expect(
			await query(`select principal from legacy_principals where user_id = $1`, [userId])
		).toEqual([]);
		expect(
			await query<{ user_id: string; matched_via: string }>(
				`select user_id, matched_via from legacy_principals where principal = $1`,
				[principal]
			)
		).toEqual([{ user_id: ownerId, matched_via: 'etl' }]);
	});
});

describe.if(dbAvailable)('legacy migration storage', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	test('the import and adoption tables and the provisional flag are gone', async () => {
		expect(
			await query<{ name: string | null }>(
				`select to_regclass(t.relname)::text as name
				 from unnest(array['legacy_auth_identities', 'legacy_adoption_conflicts', 'etl_cursors']) as t(relname)`
			)
		).toEqual([{ name: null }, { name: null }, { name: null }]);
		expect(
			await query(
				`select 1 from information_schema.columns
				 where table_name = 'users' and column_name = 'claim_pending'`
			)
		).toEqual([]);
		expect(await query(`select to_regclass('legacy_principals') is not null as kept`)).toEqual([
			{ kept: true }
		]);
	});
});
