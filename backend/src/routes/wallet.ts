// Custody wallet surface: balances, per-chain deposit addresses and
// withdrawals (including the self-custody exit). Session-gated throughout; a
// chain whose adapter is unconfigured answers a stable 503 body.

import { isNullish, nonNullish } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import { requireUser, unauthenticated } from '../auth/guard';
import { getAdapter, isChain } from '../chains/registry';
import { ChainDisabledError, type ChainAdapter } from '../chains/types';
import { executeWithdrawal } from '../chains/withdrawal-execution';
import { ensureUserAccount, listUserAccounts } from '../custody/accounts';
import { getAssetById, isWithdrawable, listEnabledAssets, type Asset } from '../custody/assets';
import { listUserBookBalances, type AssetBalanceRow } from '../custody/ledger';
import {
	AssetNotWithdrawableError,
	IdempotencyKeyReusedError,
	InsufficientBalanceError,
	listUserWithdrawals,
	requestWithdrawal,
	type Withdrawal
} from '../custody/withdrawals';
import { cached } from '../engine/cache';
import { UUID_RE, ZERO } from '../lib/constants';
import { badRequest, serviceUnavailable, type StatusContext } from '../lib/http';
import { userIcPrincipalText } from '../lib/keys';
import { logger } from '../lib/logger';
import { MINUTE_IN_MS } from '../lib/time';

const chainUnavailable = (set: StatusContext): { error: string } =>
	serviceUnavailable(set, 'chain_unavailable');

/** A chain open for deposits may still refuse withdrawals: its own switch. */
const acceptsWithdrawals = (adapter: ChainAdapter): boolean =>
	adapter.enabled && adapter.withdrawalsEnabled;

const shapeWithdrawal = (withdrawal: Withdrawal): Record<string, unknown> => ({
	id: withdrawal.id,
	assetId: withdrawal.asset_id,
	amount: withdrawal.amount,
	fee: withdrawal.fee,
	destination: withdrawal.destination,
	selfCustody: withdrawal.self_custody,
	state: withdrawal.state,
	txRef: withdrawal.tx_ref,
	failureReason: withdrawal.failure_reason
});

/** The stable answer to a withdrawal the domain refused; undefined for any
 * other error, which the caller rethrows. */
const refusedWithdrawal = ({
	set,
	err
}: {
	set: StatusContext;
	err: unknown;
}): { error: string } | undefined => {
	if (err instanceof AssetNotWithdrawableError) {
		return badRequest(set, 'asset_not_withdrawable');
	}

	if (err instanceof InsufficientBalanceError) {
		return badRequest(set, 'insufficient_balance');
	}

	if (err instanceof IdempotencyKeyReusedError) {
		set.status = 409;

		return { error: 'idempotency_key_reused' };
	}

	if (err instanceof ChainDisabledError) {
		return chainUnavailable(set);
	}
};

/** Tabs share the session cookie: a sign-in in another tab moves it to another
 * account while the request was built for the one on screen. A client that
 * names no account is not checked. */
const isForAnotherAccount = ({
	userId,
	expectedUserId
}: {
	userId: string;
	expectedUserId: string | undefined;
}): boolean => nonNullish(expectedUserId) && expectedUserId !== userId;

/** The ic balances straight from the ledgers: awards land there with no ledger
 * entry and sweeps into clearing post none, so the internal books can neither
 * see these funds nor see them leave. Uncached on purpose: the sweep sizes its
 * deposit from this read and re-reads right after one, so any TTL long enough
 * to spare its 10s poll would hand it a balance already spent. An unreadable
 * asset is left out rather than reported as an empty one. */
const liveIcBalances = async (address: string): Promise<AssetBalanceRow[]> => {
	const adapter = getAdapter('ic');
	const assets = (await listEnabledAssets()).filter(({ chain }) => chain === 'ic');

	const reads = await Promise.all(
		assets.map(async (asset): Promise<AssetBalanceRow | undefined> => {
			try {
				const balance = await adapter.getBalance({ address, asset });

				return {
					asset_id: asset.id,
					symbol: asset.symbol,
					chain: asset.chain,
					decimals: asset.decimals,
					balance: balance.toString()
				};
			} catch (err: unknown) {
				logger.error(`wallet balance read failed for ${asset.symbol} of ${address}:`, err);
			}
		})
	);

	return reads.filter(nonNullish);
};

/** The fee the asset's chain charges a transfer out, read once a minute per
 * asset: on the IC it is the ledger's transfer fee, which both the withdrawal
 * quote and the sweep's reserve show, so the two share one read. Null when
 * the read fails. */
const cachedChainFee = async ({
	asset,
	label
}: {
	asset: Asset;
	label: string;
}): Promise<string | null> => {
	try {
		const fee = await cached({
			key: `withdrawal-fee:${asset.id}`,
			ttlMs: MINUTE_IN_MS,
			load: () => getAdapter(asset.chain).withdrawalFee({ asset })
		});

		return fee.toString();
	} catch (err: unknown) {
		logger.error(`${label} fee read failed for ${asset.chain}:${asset.symbol}:`, err);

		return null;
	}
};

/** For display only: a withdrawal reads its own fee when it is requested.
 * Cached because the catalog is a public read. Null for an asset that cannot
 * be withdrawn now, or whose fee could not be read. */
const displayedWithdrawalFee = async (asset: Asset): Promise<string | null> => {
	if (!acceptsWithdrawals(getAdapter(asset.chain)) || !isWithdrawable(asset)) {
		return null;
	}

	return await cachedChainFee({ asset, label: 'withdrawal' });
};

/** The ICRC transfer fee of an IC asset's ledger, for the app's VXP sweep,
 * which leaves a reserve of it behind. Null for another chain, a disabled
 * one, or a read that failed. */
const icTransferFee = async (asset: Asset): Promise<string | null> => {
	if (asset.chain !== 'ic' || !getAdapter(asset.chain).enabled) {
		return null;
	}

	return await cachedChainFee({ asset, label: 'transfer' });
};

export const walletRoutes = new Elysia({ prefix: '/api/v1/wallet' })
	.get('/assets', async () => {
		const assets = await listEnabledAssets();

		return {
			assets: await Promise.all(
				assets.map(async (asset) => ({
					id: asset.id,
					chain: asset.chain,
					symbol: asset.symbol,
					decimals: asset.decimals,
					chainEnabled: getAdapter(asset.chain).enabled,
					withdrawable: isWithdrawable(asset) && acceptsWithdrawals(getAdapter(asset.chain)),
					withdrawalFee: await displayedWithdrawalFee(asset),
					transferFee: await icTransferFee(asset)
				}))
			)
		};
	})
	.get('/balances', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const address = userIcPrincipalText(user.id);

		await ensureUserAccount({ userId: user.id, chain: 'ic', address });

		const [accounts, internalBalances, icBalances] = await Promise.all([
			listUserAccounts(user.id),
			listUserBookBalances(user.id),
			liveIcBalances(address)
		]);

		return {
			accounts: accounts.map((account) => ({ chain: account.chain, address: account.address })),
			balances: [...internalBalances, ...icBalances].map((row) => ({
				assetId: row.asset_id,
				symbol: row.symbol,
				chain: row.chain,
				decimals: row.decimals,
				balance: row.balance
			}))
		};
	})
	.get('/deposit-address/:chain', async ({ request, set, params }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		if (!isChain(params.chain)) {
			return badRequest(set, 'unknown_chain');
		}

		const adapter = getAdapter(params.chain);

		if (!adapter.enabled) {
			return chainUnavailable(set);
		}

		const account = await ensureUserAccount({
			userId: user.id,
			chain: params.chain,
			address: adapter.deriveAddress(user.id)
		});

		return { chain: account.chain, address: account.address };
	})
	.get('/withdrawals', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const withdrawals = await listUserWithdrawals(user.id);

		return { withdrawals: withdrawals.map(shapeWithdrawal) };
	})
	.post(
		'/withdrawals',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			if (isForAnotherAccount({ userId: user.id, expectedUserId: body.expectedUserId })) {
				set.status = 409;

				return { error: 'session_changed' };
			}

			// Assets are keyed by uuid: any other id names no asset, and would
			// fail the uuid bind in the lookup as a 500.
			const asset = UUID_RE.test(body.assetId) ? await getAssetById(body.assetId) : null;

			if (isNullish(asset) || !asset.enabled) {
				return badRequest(set, 'unknown_asset');
			}

			const adapter = getAdapter(asset.chain);

			if (!acceptsWithdrawals(adapter)) {
				return chainUnavailable(set);
			}

			if (!/^\d+$/.test(body.amount)) {
				return badRequest(set, 'invalid_amount');
			}

			const amount = BigInt(body.amount);

			if (amount <= ZERO) {
				return badRequest(set, 'invalid_amount');
			}

			// Refused before the fee read: an asset that never leaves the platform
			// has no fee worth asking its chain for.
			if (!isWithdrawable(asset)) {
				return badRequest(set, 'asset_not_withdrawable');
			}

			if (!adapter.isValidAddress(body.destination)) {
				return badRequest(set, 'invalid_destination');
			}

			let fee: bigint;

			try {
				// Read fresh, not from the catalog's cache: this is the fee the hold
				// covers and every send of the withdrawal carries.
				fee = await adapter.withdrawalFee({ asset });
			} catch (err: unknown) {
				logger.error(`withdrawal fee read failed for ${asset.chain}:${asset.symbol}:`, err);

				return chainUnavailable(set);
			}

			try {
				const withdrawal = await requestWithdrawal({
					userId: user.id,
					asset,
					amount,
					fee,
					destination: body.destination,
					selfCustody: body.selfCustody ?? false,
					userAddress: adapter.deriveAddress(user.id),
					idempotencyKey: body.idempotencyKey
				});
				// Best-effort first attempt: whatever it leaves unsettled, the
				// withdrawal-recovery job picks up. The hold is already committed, so
				// a throw here must still answer with the row: a 500 invites the
				// client to file a second withdrawal. A retry that got an existing
				// row back runs this too: only one claim of the row wins, so it
				// sends nothing the first request already sent.
				const executed = await executeWithdrawal({ withdrawal, asset, adapter }).catch(
					(err: unknown) => {
						logger.error(`withdrawal ${withdrawal.id} first attempt failed:`, err);

						return withdrawal;
					}
				);

				set.status = 201;

				return { withdrawal: shapeWithdrawal(executed) };
			} catch (err) {
				const refused = refusedWithdrawal({ set, err });

				if (nonNullish(refused)) {
					return refused;
				}

				throw err;
			}
		},
		{
			body: t.Object({
				assetId: t.String(),
				/** Base-unit amount as a decimal string. */
				amount: t.String(),
				destination: t.String({ minLength: 1, maxLength: 256 }),
				selfCustody: t.Optional(t.Boolean()),
				/** Client-chosen, one per withdrawal the user asks for and resent on
				 * every retry of it. Optional so older clients keep working. */
				idempotencyKey: t.Optional(t.String({ minLength: 1, maxLength: 128 })),
				/** The account the client's screen shows. Optional so older clients
				 * keep working. */
				expectedUserId: t.Optional(t.String({ minLength: 1, maxLength: 128 }))
			})
		}
	);
