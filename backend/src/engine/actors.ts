// Actor construction for the on-chain engine (clearing + registry). The one
// module that touches @icp-sdk actor plumbing; the typed wrappers in
// clearing.ts / registry.ts talk to the provider below, and tests swap the
// provider to mock at exactly this boundary.
//
// Three caller kinds:
//   - reader: public reads (list/get series, price history, ...), cached.
//     Signed by a dedicated service principal because clearing rejects the
//     anonymous caller even on its read-only queries.
//   - per-user: the caller's derived custodial identity signs the call, so
//     the engine sees the same principal that owns the user's positions.
//   - admin: the service identity for privileged methods (engine role
//     management). Writes go through the certified factories so every update
//     call gets a certified response.
//
// ICRC ledgers join the same provider: clearing pulls collateral from a ledger
// allowance, so the two only make sense faked together.

import { nonNullish } from '@dfinity/utils';
import { IcrcLedgerCanister } from '@icp-sdk/canisters/ledger/icrc';
import { Actor, type Identity } from '@icp-sdk/core/agent';
import { Principal } from '@icp-sdk/core/principal';
import {
	idlFactoryCertifiedClearing,
	idlFactoryCertifiedRegistry,
	idlFactoryClearing,
	idlFactoryRegistry,
	type ClearingService,
	type RegistryService
} from '../../../declarations';
import { env } from '../env';
import { buildAgent } from '../lib/ic-agent';
import { adminIcIdentity, engineReaderIcIdentity, userIcIdentity } from '../lib/keys';

/** The slice of an ICRC ledger the balance reads and collateral moves use. */
export type IcrcLedgerActor = Pick<IcrcLedgerCanister, 'balance' | 'transactionFee' | 'approve'>;

export interface EngineActorProvider {
	clearing(identity: Identity, certified: boolean): Promise<ClearingService>;
	registry(identity: Identity, certified: boolean): Promise<RegistryService>;
	ledger(identity: Identity, ledgerCanisterId: string): Promise<IcrcLedgerActor>;
}

const defaultProvider: EngineActorProvider = {
	clearing: async (identity, certified) => {
		const agent = await buildAgent(identity);

		return Actor.createActor<ClearingService>(
			certified ? idlFactoryCertifiedClearing : idlFactoryClearing,
			{ agent, canisterId: Principal.fromText(env.ic.clearingCanisterId) }
		);
	},
	registry: async (identity, certified) => {
		const agent = await buildAgent(identity);

		return Actor.createActor<RegistryService>(
			certified ? idlFactoryCertifiedRegistry : idlFactoryRegistry,
			{ agent, canisterId: Principal.fromText(env.ic.registryCanisterId) }
		);
	},
	ledger: async (identity, ledgerCanisterId) => {
		const agent = await buildAgent(identity);

		return IcrcLedgerCanister.create({ agent, canisterId: Principal.fromText(ledgerCanisterId) });
	}
};

let provider: EngineActorProvider = defaultProvider;

// An agent caches the subnet keys that verify query responses, so a reader
// built per read pays a read_state round trip and a BLS certificate check on
// every read: on a shared vCPU that check is most of the process's CPU. The
// engine reader's actors are built once per canister and kept.
const readers = new Map<string, Promise<unknown>>();

const heldReader = <T>({ key, build }: { key: string; build: () => Promise<T> }): Promise<T> => {
	const cached = readers.get(key);

	if (nonNullish(cached)) {
		return cached as Promise<T>;
	}

	const reader = build();

	readers.set(key, reader);
	// A build that failed must not answer every later read from the cache. It
	// drops only itself: after a provider swap the key may hold a newer reader.
	reader.catch(() => {
		if (readers.get(key) === reader) {
			readers.delete(key);
		}
	});

	return reader;
};

/** Swap the actor provider (tests only). Returns a restore function that
 * puts back the provider this swap replaced, so a suite's stub restores the
 * test run's offline engine rather than the network one. */
export const setEngineActorProvider = (
	next: Omit<EngineActorProvider, 'ledger'> & Partial<Pick<EngineActorProvider, 'ledger'>>
): (() => void) => {
	const previous = provider;

	provider = { ...defaultProvider, ...next };
	readers.clear();

	return () => {
		provider = previous;
		readers.clear();
	};
};

export const readerClearing = (): Promise<ClearingService> =>
	heldReader({ key: 'clearing', build: () => provider.clearing(engineReaderIcIdentity(), false) });

export const userClearing = (userId: string): Promise<ClearingService> =>
	provider.clearing(userIcIdentity(userId), true);

export const readerRegistry = (): Promise<RegistryService> =>
	heldReader({ key: 'registry', build: () => provider.registry(engineReaderIcIdentity(), false) });

export const adminRegistry = (): Promise<RegistryService> =>
	provider.registry(adminIcIdentity(), true);

// Keyed per ledger: the keys that verify it are its subnet's.
export const readerLedger = (ledgerCanisterId: string): Promise<IcrcLedgerActor> =>
	heldReader({
		key: `ledger:${ledgerCanisterId}`,
		build: () => provider.ledger(engineReaderIcIdentity(), ledgerCanisterId)
	});

export const userLedger = ({
	userId,
	ledgerCanisterId
}: {
	userId: string;
	ledgerCanisterId: string;
}): Promise<IcrcLedgerActor> => provider.ledger(userIcIdentity(userId), ledgerCanisterId);
