// Per-id claims on the clearing collateral calls. A claim serializes the same
// id across API machines without holding a database connection through the
// on-chain round trips, and a finished id answers a replay with no ledger work,
// so a retry never pays a second approval fee.

import { nonNullish } from '@dfinity/utils';
import { query } from '../db/client';
import { CollateralRejectedError } from '../engine/clearing';
import type { StatusContext } from '../lib/http';
import { logger } from '../lib/logger';

export type CollateralOperationKind = 'deposit' | 'withdraw';

/**
 * - `fresh`: first attempt, the caller runs the whole operation.
 * - `resumed`: an earlier attempt ended with an unknown outcome and its lease
 *   elapsed, so nothing of it can still be executing.
 * - `done`: already finished, nothing to do.
 * - `in_flight`: another attempt holds the id.
 */
export type CollateralClaim = 'fresh' | 'resumed' | 'done' | 'in_flight';

/** An update whose outcome is unknown can sit in the ingress queue for 5
 * minutes and then wait 5 more on clearing's bounded ledger call. The lease
 * outlives both, so a retry never overlaps the call it is retrying. */
const CLAIM_LEASE_MINUTES = 15;

interface OperationKey {
	userId: string;
	kind: CollateralOperationKind;
	operationId: string;
}

export const claimCollateralOperation = async ({
	userId,
	kind,
	operationId
}: OperationKey): Promise<CollateralClaim> => {
	const claimed = await query<{ fresh: boolean }>(
		`insert into collateral_operations (user_id, kind, operation_id)
		 values ($1, $2, $3)
		 on conflict (user_id, kind, operation_id) do update
		 set claimed_at = now()
		 where collateral_operations.state = 'pending'
			 and collateral_operations.claimed_at < now() - make_interval(mins => $4)
		 returning (xmax = 0) as fresh`,
		[userId, kind, operationId, CLAIM_LEASE_MINUTES]
	);
	const [claim] = claimed;

	if (nonNullish(claim)) {
		return claim.fresh ? 'fresh' : 'resumed';
	}

	const held = await query<{ state: string }>(
		`select state from collateral_operations
		 where user_id = $1 and kind = $2 and operation_id = $3`,
		[userId, kind, operationId]
	);

	return held[0]?.state === 'done' ? 'done' : 'in_flight';
};

export const completeCollateralOperation = async ({
	userId,
	kind,
	operationId
}: OperationKey): Promise<void> => {
	await query(
		`update collateral_operations set state = 'done'
		 where user_id = $1 and kind = $2 and operation_id = $3`,
		[userId, kind, operationId]
	);
};

/** Drops the claim after a definitive refusal, so a retry runs from scratch. */
export const releaseCollateralOperation = async ({
	userId,
	kind,
	operationId
}: OperationKey): Promise<void> => {
	await query(
		`delete from collateral_operations
		 where user_id = $1 and kind = $2 and operation_id = $3`,
		[userId, kind, operationId]
	);
};

/** Runs a collateral call under its id's claim. A finished id answers without
 * touching the chain and a held one answers 409. A refusal, or a failure before
 * anything was signed, releases the claim for a retry; any other failure leaves
 * the outcome unknown, so the claim stays until its lease proves the call
 * cannot still be executing. */
export const runCollateralOperation = async ({
	set,
	run,
	...operation
}: {
	set: StatusContext;
	userId: string;
	kind: CollateralOperationKind;
	operationId: string;
	run: (attempt: { resumed: boolean }) => Promise<void>;
}): Promise<{ ok: true } | { error: string }> => {
	const claim = await claimCollateralOperation(operation);

	if (claim === 'done') {
		return { ok: true };
	}

	if (claim === 'in_flight') {
		set.status = 409;

		return { error: 'operation_in_progress' };
	}

	try {
		await run({ resumed: claim === 'resumed' });
	} catch (err: unknown) {
		if (err instanceof CollateralRejectedError) {
			logger.warn(`collateral ${operation.kind} refused:`, err.message);

			await releaseCollateralOperation(operation);

			set.status = err.status;

			return { error: err.code };
		}

		throw err;
	}

	await completeCollateralOperation(operation);

	return { ok: true };
};
