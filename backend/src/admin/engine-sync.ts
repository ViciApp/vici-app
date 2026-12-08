// Mirrors an app role assignment onto the on-chain engine registry: every
// engine role the stored role maps to is granted and every other managed one
// is revoked, plus the oracle authorized-principals set for roles that
// settle. The mirror converges on the target role instead of diffing from
// the previous one, so a run after a half-applied transition completes it.
// Calls sign with the service admin identity; the target principal is the
// user's derived custodial identity, the same principal the engine sees on
// that user's own calls. Idempotent by construction: an already-granted /
// not-granted answer from the registry is a success.

import { nonNullish } from '@dfinity/utils';
import { Principal } from '@icp-sdk/core/principal';
import type { RegistryDid } from '../../../declarations';
import { adminRegistry } from '../engine/actors';
import { VICI_ENGINE_ID } from '../engine/registry';
import { logger } from '../lib/logger';

/** The single oracle whose authorized principals mirror settling roles. */
export const VICI_ORACLE_V1 = 'VICI_ORACLE_V1';

/** Grantable app roles; 'user' is the canonical no-role state. */
export type GrantableRole = 'admin' | 'solver' | 'creator';

export const GRANTABLE_ROLES: readonly GrantableRole[] = ['admin', 'solver', 'creator'];

export const isGrantableRole = (value: string): value is GrantableRole =>
	(GRANTABLE_ROLES as readonly string[]).includes(value);

type EngineRoleVariant = RegistryDid.EngineRole;

/** App role to the set of engine roles that principal should hold. */
const ROLE_TO_ENGINE_ROLES: Record<GrantableRole, EngineRoleVariant[]> = {
	admin: [{ Creator: null }, { OracleAdmin: null }],
	solver: [{ OracleAdmin: null }],
	creator: [{ Creator: null }]
};

const engineRoleKey = (role: EngineRoleVariant): string => Object.keys(role)[0] ?? '';

const mappedRoles = (role: GrantableRole | undefined): EngineRoleVariant[] =>
	nonNullish(role) ? ROLE_TO_ENGINE_ROLES[role] : [];

/** Every engine role some app role maps to: the set the mirror manages. */
const MANAGED_ENGINE_ROLES: EngineRoleVariant[] = [
	...new Map(
		Object.values(ROLE_TO_ENGINE_ROLES)
			.flat()
			.map((role) => [engineRoleKey(role), role])
	).values()
];

const planRoles = (
	role: GrantableRole | undefined
): { toGrant: EngineRoleVariant[]; toRevoke: EngineRoleVariant[] } => {
	const targetKeys = new Set(mappedRoles(role).map(engineRoleKey));

	return {
		toGrant: MANAGED_ENGINE_ROLES.filter((r) => targetKeys.has(engineRoleKey(r))),
		toRevoke: MANAGED_ENGINE_ROLES.filter((r) => !targetKeys.has(engineRoleKey(r)))
	};
};

/**
 * Whether the role should also be an authorized settler on the oracle.
 * Derived from OracleAdmin membership: anyone who can manage oracles in the
 * single-oracle setup is also expected to settle.
 */
const shouldBeOracleSettler = (role: GrantableRole | undefined): boolean =>
	mappedRoles(role).some((r) => engineRoleKey(r) === 'OracleAdmin');

/** Whether a stored role may settle markets, and so record the settlement
 * activity that follows an on-chain settle. */
export const isSettlingRole = (role: string): boolean =>
	isGrantableRole(role) && shouldBeOracleSettler(role);

const errToString = (err: RegistryDid.EngineError | RegistryDid.OracleError): string =>
	Object.keys(err)[0] ?? 'unknown';

const isIdempotentEngineError = ({
	method,
	err
}: {
	method: 'grant' | 'revoke';
	err: RegistryDid.EngineError;
}): boolean =>
	(method === 'grant' && 'RoleAlreadyGranted' in err) ||
	(method === 'revoke' && 'RoleNotGranted' in err);

const applyEngineRole = async ({
	method,
	principal,
	role
}: {
	method: 'grant' | 'revoke';
	principal: Principal;
	role: EngineRoleVariant;
}): Promise<void> => {
	const actor = await adminRegistry();
	const params: RegistryDid.GrantEngineRoleParams = {
		grantee: principal,
		engine_id: VICI_ENGINE_ID,
		role
	};
	const result =
		method === 'grant'
			? await actor.grant_engine_role(params)
			: await actor.revoke_engine_role(params);

	if ('Ok' in result) {
		logger.info(
			`engine role ${method}: ${engineRoleKey(role)} for ${principal.toText()} on ${VICI_ENGINE_ID}`
		);

		return;
	}

	if (isIdempotentEngineError({ method, err: result.Err })) {
		logger.info(
			`engine role ${method} idempotent: ${engineRoleKey(role)} for ${principal.toText()}`
		);

		return;
	}

	throw new Error(`${method}_engine_role failed: ${errToString(result.Err)}`);
};

const manageOraclePrincipal = async ({
	principal,
	action
}: {
	principal: Principal;
	action: 'add' | 'remove';
}): Promise<void> => {
	const actor = await adminRegistry();
	const result = await actor.manage_oracle_principals({
		oracle_id: VICI_ORACLE_V1,
		add_principals: action === 'add' ? [principal] : [],
		remove_principals: action === 'remove' ? [principal] : []
	});

	if ('Ok' in result) {
		logger.info(`oracle settler ${action}: ${principal.toText()} on ${VICI_ORACLE_V1}`);

		return;
	}

	// A fresh install may not have registered the oracle yet: the role grant
	// still succeeded, so log and keep going; an operator can reconcile by
	// bootstrapping the oracle and setting the role again.
	if ('OracleNotFound' in result.Err) {
		logger.error(
			`oracle settler ${action} skipped, oracle ${VICI_ORACLE_V1} missing (principal ${principal.toText()})`
		);

		return;
	}

	throw new Error(`manage_oracle_principals failed: ${errToString(result.Err)}`);
};

/**
 * Brings the engine in line with a stored role: grants every engine role it
 * maps to, revokes every other managed one, then adds or removes settler
 * membership on the oracle's authorized set (a BTreeSet upstream, so
 * duplicate adds and missing removes are no-ops). Revokes run before grants.
 */
export const syncRoleToEngine = async ({
	principalText,
	role
}: {
	principalText: string;
	role: GrantableRole | undefined;
}): Promise<void> => {
	const principal = Principal.fromText(principalText);
	const { toGrant, toRevoke } = planRoles(role);

	for (const engineRole of toRevoke) {
		await applyEngineRole({ method: 'revoke', principal, role: engineRole });
	}

	for (const engineRole of toGrant) {
		await applyEngineRole({ method: 'grant', principal, role: engineRole });
	}

	await manageOraclePrincipal({
		principal,
		action: shouldBeOracleSettler(role) ? 'add' : 'remove'
	});
};

/** Exposed for unit testing: the mapping + plan internals. */
export const __testOnly = {
	ROLE_TO_ENGINE_ROLES,
	planRoles,
	engineRoleKey,
	shouldBeOracleSettler
};
