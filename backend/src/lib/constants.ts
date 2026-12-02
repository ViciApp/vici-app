/** Shared bigint zero (the `0n` literal is lint-restricted repo-wide). */
export const ZERO = BigInt(0);

/** Canonical UUID text in any case. No `g` flag: `test` stays stateless
 * across the callers that share this instance. */
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The longest address SMTP delivers (RFC 5321 path limit less the angle
 * brackets); a longer one cannot be a real mailbox. */
export const EMAIL_MAX_LENGTH = 254;
