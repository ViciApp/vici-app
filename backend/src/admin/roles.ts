// Role administration: the stored role column is the source of truth, and
// every transition is mirrored onto the on-chain engine registry so an
// assignment is enough to both manage and actually act there. The role is
// persisted FIRST, together with a pending-mirror mark, and the mirror runs
// after: a mirror failure surfaces to the caller with the stored role
// standing and the mark still set. The mirror converges on the stored role,
// so a retry of either route, or the worker's reconciliation, completes a
// half-applied transition; the mark clears only once the engine matches.

import { isNullish } from '@dfinity/utils';
import { query, tx, type TxQuery } from '../db/client';
import { userIcPrincipalText } from '../lib/keys';
import { logger } from '../lib/logger';
import { isGrantableRole, syncRoleToEngine, type GrantableRole } from './engine-sync';

export class RoleError extends Error {}

export interface RoleAssignment {
	userId: string;
	role: GrantableRole;
	principal: string;
}

interface StoredRole {
	role: string;
	mirrorPending: boolean;
}

const readStoredRole = async (
	userId: string,
	q: TxQuery = query
): Promise<StoredRole | undefined> => {
	const [row] = await q<{ role: string; role_mirror_pending: boolean }>(
		`select role, role_mirror_pending from users where id = $1`,
		[userId]
	);

	return isNullish(row) ? undefined : { role: row.role, mirrorPending: row.role_mirror_pending };
};

const asGrantable = (role: string | undefined): GrantableRole | undefined =>
	isNullish(role) || !isGrantableRole(role) ? undefined : role;

/**
 * Mirrors the role stored now when `shouldMirror` accepts it. A per-user
 * advisory lock keeps two mirrors of one user from interleaving their engine
 * calls, and the mark clears only while the mirrored role is still the
 * stored one: a change written meanwhile keeps its own mark for its own run.
 * Resolves to whether a mirror ran.
 */
const mirrorStoredRole = (
	userId: string,
	shouldMirror: (stored: StoredRole) => boolean
): Promise<boolean> =>
	tx(async (q) => {
		await q(`select pg_advisory_xact_lock(hashtextextended($1, 0))`, [`role-mirror:${userId}`]);

		const stored = await readStoredRole(userId, q);

		if (isNullish(stored) || !shouldMirror(stored)) {
			return false;
		}

		await syncRoleToEngine({
			principalText: userIcPrincipalText(userId),
			role: asGrantable(stored.role)
		});

		await q(`update users set role_mirror_pending = false where id = $1 and role = $2`, [
			userId,
			stored.role
		]);

		return true;
	});

const always = (): boolean => true;

const whilePending = ({ mirrorPending }: StoredRole): boolean => mirrorPending;

/** Every user holding a role beyond the default, with the engine principal
 * the mirror targets. */
export const listRoleAssignments = async (): Promise<RoleAssignment[]> => {
	const rows = await query<{ id: string; role: string }>(
		`select id, role from users where role <> 'user' order by role, id`
	);

	return rows
		.filter((row): row is { id: string; role: GrantableRole } => isGrantableRole(row.role))
		.map((row) => ({ userId: row.id, role: row.role, principal: userIcPrincipalText(row.id) }));
};

/**
 * Grant (or change) a user's role. Persists the column, then mirrors the
 * stored role onto the engine registry with the admin identity.
 */
export const setUserRole = async ({
	userId,
	role
}: {
	userId: string;
	role: GrantableRole;
}): Promise<RoleAssignment> => {
	const rows = await query<{ id: string }>(
		`update users set role = $2, role_mirror_pending = true where id = $1 returning id`,
		[userId, role]
	);

	if (rows.length === 0) {
		throw new RoleError('unknown_user');
	}

	await mirrorStoredRole(userId, always);

	return { userId, role, principal: userIcPrincipalText(userId) };
};

/**
 * Revoke a user's role (back to the default). Mirrors as a full revoke of
 * every managed engine role, settler membership included. A user already
 * back to the default whose revoke mirror never completed gets it again.
 */
export const revokeUserRole = async ({
	userId
}: {
	userId: string;
}): Promise<{ userId: string; revoked: boolean }> => {
	const stored = await readStoredRole(userId);

	if (isNullish(stored)) {
		throw new RoleError('unknown_user');
	}

	if (isNullish(asGrantable(stored.role)) && !stored.mirrorPending) {
		return { userId, revoked: false };
	}

	await query(`update users set role = 'user', role_mirror_pending = true where id = $1`, [userId]);

	await mirrorStoredRole(userId, always);

	return { userId, revoked: true };
};

/**
 * Re-runs every mirror that has not completed. Users whose mark another run
 * cleared first are skipped, and one failing mirror leaves its mark for the
 * next pass without stopping the others.
 */
export const reconcilePendingRoleMirrors = async (): Promise<{
	scanned: number;
	mirrored: number;
	failed: number;
}> => {
	const rows = await query<{ id: string }>(
		`select id from users where role_mirror_pending order by id`
	);
	let mirrored = 0;
	let failed = 0;

	for (const { id } of rows) {
		try {
			if (await mirrorStoredRole(id, whilePending)) {
				mirrored += 1;
			}
		} catch (err) {
			failed += 1;
			logger.error(`role mirror for user ${id} failed:`, err);
		}
	}

	return { scanned: rows.length, mirrored, failed };
};
