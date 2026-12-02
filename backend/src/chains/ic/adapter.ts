// IC adapter. The custodial deposit address IS the user's derived principal:
// ICRC ledgers hold the balances, so there is no cursor-based scan. The
// watcher reconciles each custodial principal's on-chain balance against the
// internal ledger and credits the positive difference, so re-observing the
// same state is a no-op.

import { isNullish, nonNullish } from '@dfinity/utils';
import { IcrcLedgerCanister } from '@icp-sdk/canisters/ledger/icrc';
import { Principal } from '@icp-sdk/core/principal';
import type { Asset } from '../../custody/assets';
import { readerLedger } from '../../engine/actors';
import { ZERO } from '../../lib/constants';
import { buildAgent } from '../../lib/ic-agent';
import { treasuryIcIdentity, userIcIdentity, userIcPrincipalText } from '../../lib/keys';
import {
	TransferRejectedError,
	TransferUnverifiableError,
	type ChainAdapter,
	type DepositEvent,
	type TransferDedup,
	type TransferParams,
	type TransferStatus,
	type WatchResult
} from '../types';
import { encodeTransferMemo, icrcTransferErrorVariant, transferErrorText } from './icrc';

const ledgerRef = (asset: Asset): string => {
	if (isNullish(asset.ledger_ref)) {
		throw new Error(`ic asset ${asset.symbol} has no ledger canister id`);
	}

	return asset.ledger_ref;
};

const deriveAddress = (userId: string): string => userIcPrincipalText(userId);

/** A principal in its canonical text form; the anonymous principal is
 * refused, since nobody can move what is sent to it. */
const isValidAddress = (address: string): boolean => {
	try {
		const principal = Principal.fromText(address);

		return !principal.isAnonymous() && principal.toText() === address;
	} catch (_: unknown) {
		return false;
	}
};

const getBalance = async ({
	address,
	asset
}: {
	address: string;
	asset: Asset;
}): Promise<bigint> => {
	const ledger = await readerLedger(ledgerRef(asset));

	return await ledger.balance({ owner: Principal.fromText(address), certified: false });
};

/** An ICRC ledger charges its transfer fee from the sender on top of the
 * amount. Uncertified is enough: the transfer sends this fee explicitly, so a
 * wrong read is answered BadFee and refunded, never charged. */
const withdrawalFee = async ({ asset }: { asset: Asset }): Promise<bigint> => {
	const ledger = await readerLedger(ledgerRef(asset));

	return await ledger.transactionFee({ certified: false });
};

/** What a ledger answer other than a block index proves. Duplicate is the
 * original transfer's block. A first send has no earlier twin, so any ledger
 * rejection means nothing moved. A replay is rejected for the window or the
 * fee before the ledger looks for its twin, so only InsufficientFunds (checked
 * after the twin) still proves nothing landed; TooOld means the twin can no
 * longer be looked for. Errors that are not ledger rejections say nothing. */
const settleTransferError = ({
	err,
	dedup
}: {
	err: unknown;
	dedup: TransferDedup | undefined;
}): string => {
	const variant = icrcTransferErrorVariant(err);

	if (isNullish(variant)) {
		throw err;
	}

	if (nonNullish(variant.Duplicate)) {
		return variant.Duplicate.duplicate_of.toString();
	}

	if (dedup?.replay !== true || nonNullish(variant.InsufficientFunds)) {
		throw new TransferRejectedError(transferErrorText(err));
	}

	if ('TooOld' in variant) {
		throw new TransferUnverifiableError(
			`replay past the ledger dedup window (created_at_time ${dedup.created_at_ns})`
		);
	}

	throw err;
};

const transfer = async ({
	fromUserId,
	to,
	amount,
	asset,
	fee,
	dedup
}: TransferParams): Promise<string> => {
	const identity = isNullish(fromUserId) ? treasuryIcIdentity() : userIcIdentity(fromUserId);
	const ledger = IcrcLedgerCanister.create({
		agent: await buildAgent(identity),
		canisterId: Principal.fromText(ledgerRef(asset))
	});

	try {
		const blockIndex = await ledger.transfer({
			to: { owner: Principal.fromText(to), subaccount: [] },
			amount,
			...(nonNullish(fee) ? { fee } : {}),
			...(nonNullish(dedup)
				? { memo: encodeTransferMemo(dedup.memo), created_at_time: dedup.created_at_ns }
				: {})
		});

		return blockIndex.toString();
	} catch (err: unknown) {
		return settleTransferError({ err, dedup });
	}
};

/** An ICRC ledger hands back a block index only for a committed transfer, and
 * a committed IC block is final: there is nothing left to wait for. */
const transferStatus = (): Promise<TransferStatus> => Promise.resolve('confirmed');

const watchDeposits = async ({
	addresses,
	assets
}: {
	addresses: string[];
	assets: Asset[];
}): Promise<WatchResult> => {
	const events: DepositEvent[] = [];

	for (const asset of assets) {
		for (const address of addresses) {
			const balance = await getBalance({ address, asset });

			if (balance > ZERO) {
				// The downstream crediting diffs this against the internal balance
				// and books only the delta, which is what keeps replays idempotent.
				events.push({
					kind: 'balance',
					txRef: `balance:${asset.symbol}:${address}:${balance}`,
					address,
					amount: balance,
					asset,
					confirmations: 1
				});
			}
		}
	}

	return { events };
};

// The IC adapter is enabled by default: IC_HOST carries a mainnet default, so
// no extra env is required for the chain the product launches with.
export const icAdapter: ChainAdapter = {
	chain: 'ic',
	enabled: true,
	withdrawalsEnabled: true,
	replaySafe: true,
	watchScope: 'address',
	deriveAddress,
	isValidAddress,
	getBalance,
	withdrawalFee,
	transfer,
	transferStatus,
	watchDeposits
};
