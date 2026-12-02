// Role administration semantics: persisted role transitions with the engine
// registry mocked at the actor boundary, verifying the exact grant/revoke
// calls, the oracle settler mirror, the idempotent-error tolerance, the
// missing-oracle skip, and the retry of a mirror that failed.

import { afterEach, beforeAll, describe, expect, test } from 'bun:test';
import { __testOnly } from '../src/admin/engine-sync';
import {
	listRoleAssignments,
	reconcilePendingRoleMirrors,
	revokeUserRole,
	setUserRole
} from '../src/admin/roles';
import { query } from '../src/db/client';
import type { ClearingService, RegistryDid, RegistryService } from '../src/declarations';
import { setEngineActorProvider } from '../src/engine/actors';
import { userIcPrincipalText } from '../src/lib/keys';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

let restore: (() => void) | undefined;

afterEach(() => {
	restore?.();
	restore = undefined;
});

interface RecordedCall {
	method: 'grant' | 'revoke' | 'oracle';
	role?: string;
	grantee?: string;
	engineId?: string;
	oracleId?: string;
	add?: string[];
	remove?: string[];
}

const roleKey = (role: RegistryDid.EngineRole): string => Object.keys(role)[0] ?? '';

const mockRegistry = ({
	grantResult,
	revokeResult,
	oracleResult
}: {
	grantResult?: RegistryDid.EngineResult;
	revokeResult?: RegistryDid.EngineResult;
	oracleResult?: RegistryDid.OracleResult;
} = {}): RecordedCall[] => {
	const calls: RecordedCall[] = [];

	const registry = {
		grant_engine_role: (params: RegistryDid.GrantEngineRoleParams) => {
			calls.push({
				method: 'grant',
				role: roleKey(params.role),
				grantee: params.grantee.toText(),
				engineId: params.engine_id
			});

			return Promise.resolve(grantResult ?? { Ok: null });
		},
		revoke_engine_role: (params: RegistryDid.GrantEngineRoleParams) => {
			calls.push({
				method: 'revoke',
				role: roleKey(params.role),
				grantee: params.grantee.toText(),
				engineId: params.engine_id
			});

			return Promise.resolve(revokeResult ?? { Ok: null });
		},
		manage_oracle_principals: (params: RegistryDid.ManageOraclePrincipalsParams) => {
			calls.push({
				method: 'oracle',
				oracleId: params.oracle_id,
				add: params.add_principals.map((p) => p.toText()),
				remove: params.remove_principals.map((p) => p.toText())
			});

			return Promise.resolve(oracleResult ?? { Ok: null });
		}
	};

	restore = setEngineActorProvider({
		clearing: () => Promise.resolve({} as unknown as ClearingService),
		registry: () => Promise.resolve(registry as unknown as RegistryService)
	});

	return calls;
};

const storedRole = async (userId: string): Promise<string | undefined> => {
	const rows = await query<{ role: string }>(`select role from users where id = $1`, [userId]);

	return rows[0]?.role;
};

const mirrorPending = async (userId: string): Promise<boolean | undefined> => {
	const rows = await query<{ role_mirror_pending: boolean }>(
		`select role_mirror_pending from users where id = $1`,
		[userId]
	);

	return rows[0]?.role_mirror_pending;
};

const callsFor = (calls: RecordedCall[], principal: string): RecordedCall[] =>
	calls.filter(
		(call) =>
			call.grantee === principal ||
			(call.add ?? []).includes(principal) ||
			(call.remove ?? []).includes(principal)
	);

describe('mapping table', () => {
	test('admin maps to Creator + OracleAdmin, solver to OracleAdmin, creator to Creator', () => {
		const keys = (role: 'admin' | 'solver' | 'creator'): string[] =>
			__testOnly.ROLE_TO_ENGINE_ROLES[role].map(__testOnly.engineRoleKey);

		expect(keys('admin')).toEqual(['Creator', 'OracleAdmin']);
		expect(keys('solver')).toEqual(['OracleAdmin']);
		expect(keys('creator')).toEqual(['Creator']);
		expect(__testOnly.shouldBeOracleSettler('admin')).toBeTrue();
		expect(__testOnly.shouldBeOracleSettler('solver')).toBeTrue();
		expect(__testOnly.shouldBeOracleSettler('creator')).toBeFalse();
		expect(__testOnly.shouldBeOracleSettler(undefined)).toBeFalse();
	});
});

describe.if(dbAvailable)('role sync', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	describe('grant', () => {
		test('granting admin persists the role and mirrors both engine roles plus the settler add', async () => {
			const calls = mockRegistry();
			const userId = await createTestUser();
			const principal = userIcPrincipalText(userId);

			const assignment = await setUserRole({ userId, role: 'admin' });

			expect(assignment).toEqual({ userId, role: 'admin', principal });
			expect(await storedRole(userId)).toBe('admin');
			expect(calls).toEqual([
				{ method: 'grant', role: 'Creator', grantee: principal, engineId: 'eng_0' },
				{ method: 'grant', role: 'OracleAdmin', grantee: principal, engineId: 'eng_0' },
				{ method: 'oracle', oracleId: 'VICI_ORACLE_V1', add: [principal], remove: [] }
			]);
		});

		test('an admin-to-solver change converges on the solver mapping and keeps settler membership', async () => {
			mockRegistry();
			const userId = await createTestUser();
			const principal = userIcPrincipalText(userId);

			await setUserRole({ userId, role: 'admin' });

			restore?.();

			const calls = mockRegistry();

			await setUserRole({ userId, role: 'solver' });

			expect(await storedRole(userId)).toBe('solver');
			expect(await mirrorPending(userId)).toBeFalse();
			// Creator goes, OracleAdmin and the settler membership are reasserted.
			expect(calls).toEqual([
				{ method: 'revoke', role: 'Creator', grantee: principal, engineId: 'eng_0' },
				{ method: 'grant', role: 'OracleAdmin', grantee: principal, engineId: 'eng_0' },
				{ method: 'oracle', oracleId: 'VICI_ORACLE_V1', add: [principal], remove: [] }
			]);
		});

		test('an already-granted engine answer reads as success', async () => {
			mockRegistry({ grantResult: { Err: { RoleAlreadyGranted: null } } });
			const userId = await createTestUser();

			expect(await storedRole(userId)).toBe('user');

			await setUserRole({ userId, role: 'creator' });

			expect(await storedRole(userId)).toBe('creator');
		});

		test('a missing oracle is tolerated: the role grant stands', async () => {
			mockRegistry({ oracleResult: { Err: { OracleNotFound: null } } });
			const userId = await createTestUser();

			await setUserRole({ userId, role: 'solver' });

			expect(await storedRole(userId)).toBe('solver');
		});

		test('a genuine engine refusal surfaces after the role persisted', async () => {
			mockRegistry({ grantResult: { Err: { Unauthorized: null } } });
			const userId = await createTestUser();

			expect(setUserRole({ userId, role: 'creator' })).rejects.toThrow(
				'grant_engine_role failed: Unauthorized'
			);
			expect(await storedRole(userId)).toBe('creator');
		});
	});

	describe('revoke', () => {
		test('revoking clears the column and mirrors the full revoke including the settler removal', async () => {
			mockRegistry();
			const userId = await createTestUser();
			const principal = userIcPrincipalText(userId);

			await setUserRole({ userId, role: 'admin' });

			restore?.();

			const calls = mockRegistry({ revokeResult: { Err: { RoleNotGranted: null } } });

			const result = await revokeUserRole({ userId });

			expect(result).toEqual({ userId, revoked: true });
			expect(await storedRole(userId)).toBe('user');
			// Both mapped roles are revoked (idempotent answers tolerated) and the
			// settler membership is removed.
			expect(calls).toEqual([
				{ method: 'revoke', role: 'Creator', grantee: principal, engineId: 'eng_0' },
				{ method: 'revoke', role: 'OracleAdmin', grantee: principal, engineId: 'eng_0' },
				{ method: 'oracle', oracleId: 'VICI_ORACLE_V1', add: [], remove: [principal] }
			]);
		});

		test('revoking a plain user is a clean no-op with no engine calls', async () => {
			const calls = mockRegistry();
			const userId = await createTestUser();

			expect(await revokeUserRole({ userId })).toEqual({ userId, revoked: false });
			expect(calls).toHaveLength(0);
		});
	});

	describe('retry after a failed mirror', () => {
		test('a revoke whose mirror failed is mirrored by the next revoke, and a third changes nothing', async () => {
			mockRegistry();
			const userId = await createTestUser();
			const principal = userIcPrincipalText(userId);

			await setUserRole({ userId, role: 'admin' });

			restore?.();
			mockRegistry({ revokeResult: { Err: { Unauthorized: null } } });

			await expect(revokeUserRole({ userId })).rejects.toThrow(
				'revoke_engine_role failed: Unauthorized'
			);
			expect(await storedRole(userId)).toBe('user');
			expect(await mirrorPending(userId)).toBeTrue();

			restore?.();

			const retryCalls = mockRegistry();

			expect(await revokeUserRole({ userId })).toEqual({ userId, revoked: true });
			expect(retryCalls).toEqual([
				{ method: 'revoke', role: 'Creator', grantee: principal, engineId: 'eng_0' },
				{ method: 'revoke', role: 'OracleAdmin', grantee: principal, engineId: 'eng_0' },
				{ method: 'oracle', oracleId: 'VICI_ORACLE_V1', add: [], remove: [principal] }
			]);
			expect(await mirrorPending(userId)).toBeFalse();

			restore?.();

			const thirdCalls = mockRegistry();

			expect(await revokeUserRole({ userId })).toEqual({ userId, revoked: false });
			expect(thirdCalls).toHaveLength(0);
		});

		test('a grant whose mirror failed half-way is completed by repeating it', async () => {
			mockRegistry({ oracleResult: { Err: { UnauthorizedOracleManager: null } } });
			const userId = await createTestUser();
			const principal = userIcPrincipalText(userId);

			await expect(setUserRole({ userId, role: 'solver' })).rejects.toThrow(
				'manage_oracle_principals failed: UnauthorizedOracleManager'
			);
			expect(await mirrorPending(userId)).toBeTrue();

			restore?.();

			const calls = mockRegistry();

			await setUserRole({ userId, role: 'solver' });

			expect(calls).toEqual([
				{ method: 'revoke', role: 'Creator', grantee: principal, engineId: 'eng_0' },
				{ method: 'grant', role: 'OracleAdmin', grantee: principal, engineId: 'eng_0' },
				{ method: 'oracle', oracleId: 'VICI_ORACLE_V1', add: [principal], remove: [] }
			]);
			expect(await mirrorPending(userId)).toBeFalse();
		});

		test('the reconciliation keeps a failing mirror pending, completes it once the engine answers, then finds nothing to do', async () => {
			mockRegistry();
			const userId = await createTestUser();
			const principal = userIcPrincipalText(userId);

			await setUserRole({ userId, role: 'admin' });

			restore?.();
			mockRegistry({ revokeResult: { Err: { Unauthorized: null } } });

			await expect(revokeUserRole({ userId })).rejects.toThrow(
				'revoke_engine_role failed: Unauthorized'
			);

			const failing = await reconcilePendingRoleMirrors();

			expect(failing.failed).toBeGreaterThanOrEqual(1);
			expect(await mirrorPending(userId)).toBeTrue();

			restore?.();

			const firstRun = mockRegistry();

			await reconcilePendingRoleMirrors();

			expect(callsFor(firstRun, principal)).toEqual([
				{ method: 'revoke', role: 'Creator', grantee: principal, engineId: 'eng_0' },
				{ method: 'revoke', role: 'OracleAdmin', grantee: principal, engineId: 'eng_0' },
				{ method: 'oracle', oracleId: 'VICI_ORACLE_V1', add: [], remove: [principal] }
			]);
			expect(await storedRole(userId)).toBe('user');
			expect(await mirrorPending(userId)).toBeFalse();

			restore?.();

			const secondRun = mockRegistry();

			await reconcilePendingRoleMirrors();

			expect(callsFor(secondRun, principal)).toHaveLength(0);
			expect(await mirrorPending(userId)).toBeFalse();
		});
	});

	describe('listing', () => {
		test('role holders list with their engine principal', async () => {
			mockRegistry();
			const userId = await createTestUser();

			await setUserRole({ userId, role: 'creator' });

			const assignments = await listRoleAssignments();
			const mine = assignments.find((a) => a.userId === userId);

			expect(mine).toEqual({ userId, role: 'creator', principal: userIcPrincipalText(userId) });
		});
	});
});
