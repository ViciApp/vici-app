/**
 * ICDC-core Engine identifier for the Vici app.
 *
 * The Vici Engine is the first (and only) engine registered on the icdc-core registry
 * for each network, so its ID is always `eng_0`.
 *
 * If the registry is ever reset or another engine is registered before Vici, update this
 * constant (and re-seed role grants) to match the actual engine ID.
 *
 * The engine declares `Creator` + `OracleAdmin` as `allowed_roles`. Role grants mirror each
 * user's stored role: on every role change the API's `syncRoleToEngine`
 * (`backend/src/admin/engine-sync.ts`) grants and revokes the minimum engine-role diff and keeps
 * the oracle's authorized settlers in step. The API keeps its own copy of this id
 * (`backend/src/engine/registry.ts`), pinned equal by the shared-drift suite.
 */
export const VICI_ENGINE_ID = 'eng_0';
