/**
 * A school goes public once this many members have email-verified. The API
 * applies it (`backend/src/school/verification.ts`); the shared-drift suite
 * pins the two copies equal.
 */
export const SCHOOL_VERIFIED_PUBLIC_THRESHOLD = 3;
