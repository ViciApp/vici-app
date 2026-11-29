// The open orders an account delete cancels on the server: every resting
// order of the account once the soft-delete commits, past a refused cancel
// or a failed read, and none when the delete is refused.

import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { fakeEngineActorProvider } from '../e2e/fake-engine';
import { deleteMyAccount } from '../src/account/lifecycle';
import { setEngineActorProvider, type EngineActorProvider } from '../src/engine/actors';
import { createLeague } from '../src/leagues/leagues';
import { joinLeagueByInvite } from '../src/leagues/members';
import { userIcPrincipalText } from '../src/lib/keys';
import { ensureMigrated } from './helpers/auth';
import { createTestProfile } from './helpers/profiles';
import { dbAvailable } from './helpers/setup';

interface OrderBook {
	/** Resting order ids per engine principal. */
	orders: Map<string, string[]>;
	/** Every cancel the delete asked for, in call order. */
	cancels: { principal: string; orderId: string }[];
	/** Order ids whose cancel clearing refuses. */
	refused: Set<string>;
	/** When set, the order read itself fails. */
	readFails: boolean;
}

const newBook = (): OrderBook => ({
	orders: new Map(),
	cancels: [],
	refused: new Set(),
	readFails: false
});

/** The fake engine with a book of resting orders per principal that records
 * each cancel the delete makes. */
const engineWithOrders = (book: OrderBook): EngineActorProvider => ({
	...fakeEngineActorProvider,
	clearing: async (identity, certified) => {
		const actor = await fakeEngineActorProvider.clearing(identity, certified);
		const principal = identity.getPrincipal().toText();
		const methods: Record<string, unknown> = {
			get_orders: () =>
				book.readFails
					? Promise.reject(new Error('clearing unavailable'))
					: Promise.resolve((book.orders.get(principal) ?? []).map((order_id) => ({ order_id }))),
			cancel_limit_order: ({ order_id }: { order_id: string }) => {
				book.cancels.push({ principal, orderId: order_id });

				return Promise.resolve(
					book.refused.has(order_id) ? { Err: { OrderNotFound: null } } : { Ok: true }
				);
			}
		};

		return new Proxy(actor, {
			get: (target, property) =>
				typeof property === 'string' && property in methods
					? methods[property]
					: Reflect.get(target, property)
		});
	}
});

describe.if(dbAvailable)('account delete: open orders', () => {
	let restoreEngine: () => void = () => undefined;

	beforeAll(async () => {
		await ensureMigrated();
	});

	afterAll(() => {
		restoreEngine();
	});

	const deleteWith = async (
		book: OrderBook,
		userId: string
	): Promise<Awaited<ReturnType<typeof deleteMyAccount>>> => {
		restoreEngine = setEngineActorProvider(engineWithOrders(book));

		return await deleteMyAccount({ userId, reason: 'other', note: '' });
	};

	test('cancels every open order, and one refused cancel stops neither the rest nor the delete', async () => {
		const book = newBook();
		const { userId } = await createTestProfile();
		const principal = userIcPrincipalText(userId);

		book.orders.set(principal, ['o-1', 'o-2', 'o-3']);
		book.refused.add('o-2');

		expect(await deleteWith(book, userId)).toEqual({ ok: true, softDeleted: true });
		expect(book.cancels).toEqual(['o-1', 'o-2', 'o-3'].map((orderId) => ({ principal, orderId })));
	});

	test('a repeated delete retries what is left and is a no-op once the book is empty', async () => {
		const book = newBook();
		const { userId } = await createTestProfile();
		const principal = userIcPrincipalText(userId);

		book.orders.set(principal, ['o-left']);
		book.refused.add('o-left');

		expect(await deleteWith(book, userId)).toEqual({ ok: true, softDeleted: true });

		book.refused.clear();

		expect(await deleteWith(book, userId)).toEqual({ ok: true, softDeleted: true });

		book.orders.set(principal, []);

		expect(await deleteWith(book, userId)).toEqual({ ok: true, softDeleted: true });
		expect(book.cancels).toEqual([
			{ principal, orderId: 'o-left' },
			{ principal, orderId: 'o-left' }
		]);
	});

	test('a refused delete cancels nothing', async () => {
		const book = newBook();
		const { userId: owner } = await createTestProfile();
		const { userId: member } = await createTestProfile();
		const league = await createLeague({
			id: `lg-${crypto.randomUUID().slice(0, 12)}`,
			name: 'Orders Stay League',
			ownerUserId: owner
		});

		await joinLeagueByInvite({ inviteCode: league.inviteCode, userId: member });
		book.orders.set(userIcPrincipalText(owner), ['o-kept']);

		expect((await deleteWith(book, owner)).ok).toBe(false);
		expect(book.cancels).toEqual([]);
	});

	test('an order read that fails still completes the delete', async () => {
		const book = newBook();
		const { userId } = await createTestProfile();

		book.readFails = true;

		expect(await deleteWith(book, userId)).toEqual({ ok: true, softDeleted: true });
		expect(book.cancels).toEqual([]);
	});
});
