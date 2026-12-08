import {
	ApiError,
	cancelEngineOrder,
	getEngineAccountState,
	getMe,
	getProfileById,
	getUserRankAndCount,
	getWalletBalances,
	listEngineSeriesOrders,
	listEngineSettlementStatuses,
	requestWalletWithdrawal
} from '#lib/api-client/client.ts';
import { defaultPreferences } from '#lib/constants/settings.constants.ts';
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

interface Call {
	url: string;
	method?: string;
	seriesIds: string[];
}

const wireStatus = (seriesId: string): Record<string, unknown> => ({
	status: { Finalised: null },
	series_id: seriesId,
	fee_usd: '1',
	accounting_cursor: '2',
	insurance_fee_usd: '3',
	accounting_applied: true,
	balance_domain: { ViciXp: null },
	oracle_source: 'oracle',
	total_positions: '4',
	settlement: { Outcome: 'YES' }
});

const ok = (settlements: Record<string, unknown>[]): Response =>
	new Response(JSON.stringify({ settlements }), { status: 200 });

const ids = (count: number): string[] => Array.from({ length: count }, (_, i) => `s${i}`);

describe('listEngineSettlementStatuses', () => {
	const originalFetch = globalThis.fetch;
	const originalConsoleError = console.error;

	let calls: Call[];
	let open: number;
	let maxOpen: number;

	/** Answers each request through `respond`, tracking how many overlap. */
	const stubFetch = (respond: (call: Call & { index: number }) => Response): void => {
		globalThis.fetch = async (...[url, init]: Parameters<typeof fetch>): Promise<Response> => {
			const { seriesIds } = JSON.parse(String(init?.body)) as { seriesIds: string[] };
			const call = { url: String(url), method: init?.method, seriesIds };

			calls.push(call);
			open += 1;
			maxOpen = Math.max(maxOpen, open);

			await new Promise((resolve) => setImmediate(resolve));

			open -= 1;

			return respond({ ...call, index: calls.length - 1 });
		};
	};

	beforeEach(() => {
		calls = [];
		open = 0;
		maxOpen = 0;
		console.error = mock.fn();
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
		console.error = originalConsoleError;
	});

	it('sends no request for an empty set', async () => {
		stubFetch(() => ok([]));

		assert.deepEqual(await listEngineSettlementStatuses([]), []);
		assert.equal(calls.length, 0);
	});

	it('splits at the route cap and never overlaps two requests', async () => {
		stubFetch(({ seriesIds }) => ok(seriesIds.map(wireStatus)));

		const seriesIds = ids(1144);
		const statuses = await listEngineSettlementStatuses(seriesIds);

		assert.equal(calls.length, 12);
		assert.deepEqual(
			calls.map((call) => call.seriesIds.length),
			[...new Array<number>(11).fill(100), 44]
		);
		assert.equal(maxOpen, 1);
		assert.deepEqual(
			statuses.map(({ series_id }) => series_id),
			seriesIds
		);
	});

	it('posts to the bulk route', async () => {
		stubFetch(() => ok([]));

		await listEngineSettlementStatuses(['s0']);

		assert.equal(calls[0]?.method, 'POST');
		assert.ok(calls[0]?.url.endsWith('/api/v1/engine/series/settlements'));
	});

	it('maps each wire view back to the candid shape', async () => {
		stubFetch(() => ok([wireStatus('s0')]));

		const [status] = await listEngineSettlementStatuses(['s0']);

		assert.equal(status?.fee_usd, BigInt(1));
		assert.equal(status?.total_positions, BigInt(4));
		assert.deepEqual(status?.settlement, { Outcome: 'YES' });
	});

	it('fails open per request: a failed one costs only its own series', async () => {
		stubFetch(({ seriesIds, index }) =>
			index === 1 ? new Response('{}', { status: 502 }) : ok(seriesIds.map(wireStatus))
		);

		const statuses = await listEngineSettlementStatuses(ids(250));

		assert.equal(calls.length, 3);
		assert.equal(statuses.length, 150);
		assert.equal(statuses[99]?.series_id, 's99');
		assert.equal(statuses[100]?.series_id, 's200');
		assert.equal((console.error as unknown as ReturnType<typeof mock.fn>).mock.callCount(), 1);
	});

	it('survives a request that never reaches the API', async () => {
		stubFetch(() => {
			throw new TypeError('network down');
		});

		assert.deepEqual(await listEngineSettlementStatuses(ids(150)), []);
		assert.equal(calls.length, 2);
	});
});

describe('getEngineAccountState', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('asks for the figures of the requested balance domain', async () => {
		const urls: string[] = [];

		globalThis.fetch = (...[url]: Parameters<typeof fetch>): Promise<Response> => {
			urls.push(String(url));

			return Promise.resolve(
				new Response(
					JSON.stringify({
						account: {
							assets: [],
							state: {
								user: '2vxsx-fae',
								reserved_margins_usd: [],
								cash_balances_usd: [],
								balances: []
							},
							total_equity_usd: '7',
							available_margin_usd: '5'
						}
					}),
					{ status: 200 }
				)
			);
		};

		const account = await getEngineAccountState({ ViciXp: null });

		assert.equal(urls.length, 1);
		assert.ok(urls[0].endsWith('/api/v1/engine/account?domain=ViciXp'));
		assert.equal(account.total_equity_usd, 7n);
		assert.equal(account.available_margin_usd, 5n);
	});
});

describe('listEngineSeriesOrders', () => {
	const originalFetch = globalThis.fetch;

	const wireOrder = {
		qty: '764',
		creator: '2vxsx-fae',
		outcome_id: [],
		blocked_margin_usd: '3361600',
		series_id: 's1',
		side: { Buy: null },
		vetted_by_rules: [true],
		order_id: 'MM_1',
		price: { timestamp: [], oracle_id: [], decimal: { value: '44', decimals: 2 } },
		balance_domain: { ViciXp: null }
	};

	let urls: string[] = [];

	beforeEach(() => {
		urls = [];

		globalThis.fetch = (...[url]: Parameters<typeof fetch>): Promise<Response> => {
			urls.push(String(url));

			return Promise.resolve(
				new Response(JSON.stringify({ orders: [wireOrder] }), { status: 200 })
			);
		};
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('reads the cached book by default and the fresh one when asked', async () => {
		await listEngineSeriesOrders({ seriesId: 's1' });
		await listEngineSeriesOrders({ seriesId: 's1', fresh: true });

		assert.ok(urls[0].endsWith('/api/v1/engine/series/s1/orders'));
		assert.ok(urls[1].endsWith('/api/v1/engine/series/s1/orders?fresh=true'));
	});

	it('maps the wire order back to the clearing shape', async () => {
		const [order] = await listEngineSeriesOrders({ seriesId: 's1' });

		assert.equal(order.qty, 764n);
		assert.equal(order.blocked_margin_usd, 3361600n);
		assert.equal(order.creator.toText(), '2vxsx-fae');
		assert.equal(order.price.decimal.value, 44n);
		assert.deepEqual(order.side, { Buy: null });
		assert.deepEqual(order.vetted_by_rules, [true]);
		assert.deepEqual(order.balance_domain, { ViciXp: null });
	});
});

describe('ApiError', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	const refusal = async ({ status, body }: { status: number; body: string }): Promise<ApiError> => {
		globalThis.fetch = () => Promise.resolve(new Response(body, { status }));

		const err: unknown = await cancelEngineOrder({ orderId: 'o1' }).catch((e: unknown) => e);

		assert.ok(err instanceof ApiError);

		return err;
	};

	it('carries the code and amounts of an order refusal', async () => {
		const { status, code, amounts } = await refusal({
			status: 400,
			body: JSON.stringify({ error: 'insufficient_balance', available: '15', required: '20' })
		});

		assert.equal(status, 400);
		assert.equal(code, 'insufficient_balance');
		assert.deepEqual(amounts, { available: '15', required: '20' });
	});

	it('drops amounts that are not wire bigints', async () => {
		for (const available of ['1.5', 'abc', 15, undefined]) {
			const { amounts } = await refusal({
				status: 400,
				body: JSON.stringify({ error: 'insufficient_balance', available, required: '20' })
			});

			assert.equal(amounts, undefined);
		}
	});

	it('keeps the generic code for a body that is not the envelope', async () => {
		const { code } = await refusal({ status: 502, body: '<html>bad gateway</html>' });

		assert.equal(code, 'unknown_error');
	});
});

describe('requestWalletWithdrawal', () => {
	const originalFetch = globalThis.fetch;

	const withdrawalRow: Record<string, unknown> = {
		id: 'w1',
		assetId: 'a1',
		amount: '250',
		fee: '10000',
		destination: 'aaaaa-aa',
		selfCustody: true,
		state: 'submitted',
		txRef: null,
		failureReason: null
	};

	const answer = (withdrawal: Record<string, unknown>): void => {
		globalThis.fetch = () =>
			Promise.resolve(new Response(JSON.stringify({ withdrawal }), { status: 201 }));
	};

	const withdraw = (): ReturnType<typeof requestWalletWithdrawal> =>
		requestWalletWithdrawal({
			assetId: 'a1',
			amount: BigInt(250),
			destination: 'aaaaa-aa',
			idempotencyKey: 'k1'
		});

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('sends the idempotency key with the withdrawal', async () => {
		let sent: unknown;

		globalThis.fetch = (...[, init]: Parameters<typeof fetch>): Promise<Response> => {
			sent = JSON.parse(String(init?.body));

			return Promise.resolve(
				new Response(JSON.stringify({ withdrawal: withdrawalRow }), { status: 201 })
			);
		};

		await requestWalletWithdrawal({
			assetId: 'a1',
			amount: BigInt(250),
			destination: 'aaaaa-aa',
			selfCustody: true,
			idempotencyKey: 'k1'
		});

		assert.deepEqual(sent, {
			assetId: 'a1',
			amount: '250',
			destination: 'aaaaa-aa',
			selfCustody: true,
			idempotencyKey: 'k1'
		});
	});

	it('returns the row the API filed', async () => {
		answer(withdrawalRow);

		assert.deepEqual(await withdraw(), withdrawalRow);
	});

	const malformed: [string, Record<string, unknown>][] = [
		['no state', { ...withdrawalRow, state: undefined }],
		['a state the API does not have', { ...withdrawalRow, state: 'done' }],
		['an amount that is not base units', { ...withdrawalRow, amount: '2.5' }],
		['an empty row', {}]
	];

	for (const [label, row] of malformed) {
		it(`refuses a row with ${label} as an unknown outcome`, async () => {
			answer(row);

			const err: unknown = await withdraw().catch((e: unknown) => e);

			assert.ok(err instanceof ApiError);
			assert.equal(err.status, 201);
			assert.equal(err.code, 'invalid_response');
		});
	}
});

describe('getMe', () => {
	const originalFetch = globalThis.fetch;

	const me = {
		id: 'user-1',
		role: 'user',
		displayName: null,
		avatarUrl: null,
		createdAt: '2026-01-01T00:00:00.000Z',
		identities: [{ provider: 'email', email: 'a@example.com' }],
		legacyPrincipals: []
	};

	const answer = (body: unknown): void => {
		globalThis.fetch = () => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
	};

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('returns the signed-in user', async () => {
		answer({ user: me });

		assert.deepEqual(await getMe(), me);
	});

	it('refuses a body without a user id', async () => {
		answer({ user: { ...me, id: undefined } });

		const err: unknown = await getMe().catch((e: unknown) => e);

		assert.ok(err instanceof ApiError);
		assert.equal(err.code, 'invalid_response');
	});
});

describe('getWalletBalances', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('reads each balance as a bigint', async () => {
		const row = { assetId: 'a1', symbol: 'ICP', chain: 'ic', decimals: 8 };

		globalThis.fetch = () =>
			Promise.resolve(
				new Response(
					JSON.stringify({
						accounts: [{ chain: 'ic', address: 'aaaaa-aa' }],
						balances: [{ ...row, balance: '123456789012345678901' }]
					}),
					{ status: 200 }
				)
			);

		assert.deepEqual(await getWalletBalances(), {
			accounts: [{ chain: 'ic', address: 'aaaaa-aa' }],
			balances: [{ ...row, balance: BigInt('123456789012345678901') }]
		});
	});
});

describe('getUserRankAndCount', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	const stubRank = ({ body, urls }: { body: Record<string, unknown>; urls: string[] }): void => {
		globalThis.fetch = (...[url]: Parameters<typeof fetch>): Promise<Response> => {
			urls.push(String(url));

			return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
		};
	};

	it("reads the account's rank and the ranked population", async () => {
		const urls: string[] = [];

		stubRank({ body: { rank: 3, count: 40 }, urls });

		assert.deepEqual(await getUserRankAndCount({ userId: 'user-1' }), { rank: 3, count: 40 });
		assert.equal(urls.length, 1);
		assert.ok(urls[0].endsWith('/api/v1/leaderboard/rank/user-1'));
	});

	it('leaves the rank absent for an unranked account', async () => {
		stubRank({ body: { rank: null, count: 40 }, urls: [] });

		assert.deepEqual(await getUserRankAndCount({ userId: 'user-2' }), { count: 40 });
	});
});

describe('getProfileById', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it("fills the preferences another user's public profile leaves out with the defaults", async () => {
		globalThis.fetch = (): Promise<Response> =>
			Promise.resolve(
				new Response(
					JSON.stringify({
						profile: {
							userId: 'user-3',
							nickname: 'someone',
							visibility: 'public',
							preferences: { sharing: { leaderboardOptIn: false } }
						}
					}),
					{ status: 200 }
				)
			);

		const profile = await getProfileById('user-3');

		assert.equal(profile?.owner, 'user-3');
		assert.deepEqual(profile?.preferences, {
			...defaultPreferences(),
			sharing: { ...defaultPreferences().sharing, leaderboardOptIn: false }
		});
	});
});
