export type VxpMilestonePayoutStatus = 'none' | 'owed' | 'processing' | 'paid';

export interface VxpMilestoneState {
	status: VxpMilestonePayoutStatus;
	/**
	 * Amount owed or paid, in ICRC base units (smallest indivisible).
	 */
	amountBaseUnits: string;
	/**
	 * ICRC ledger block index of the successful transfer. Present only when
	 * `status === 'paid'`.
	 */
	blockIndex?: string;
	/**
	 * Last ledger error when status is `owed` (retry on next trade).
	 */
	lastError?: string;
}
