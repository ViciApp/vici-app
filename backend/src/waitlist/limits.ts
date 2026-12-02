// The waitlist routes' per-address limits, in a module of their own with no
// imports, so the E2E suite asserts the same figures the routes enforce.

/** Reservations one client address may make in ten minutes, shared across machines. */
export const WAITLIST_RESERVE_LIMIT_PER_TEN_MINUTES = 5;

/** Status reads one client address may make in ten minutes. */
export const WAITLIST_STATUS_LIMIT_PER_TEN_MINUTES = 30;

/** Remove-link presses one client address may make in ten minutes. */
export const WAITLIST_REMOVE_LIMIT_PER_TEN_MINUTES = 10;
