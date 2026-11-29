/**
 * Role stored on the account (the API's `users.role` column). The API's default `user`
 * value is the canonical "regular user" state and reaches the app as no role at all: there
 * is deliberately no `USER` variant here. If a capability is shared by all authenticated
 * users, encode it as "role missing" at the call site.
 *
 * `CONTROLLER` is listed for completeness but is never grantable from the admin UI: it
 * refers to canister controllers, which are managed at the IC level.
 */
export enum UserRole {
	CONTROLLER = 'controller',
	ADMIN = 'admin',
	SOLVER = 'solver',
	CREATOR = 'creator'
}
