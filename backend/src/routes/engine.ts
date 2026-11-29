// Engine surface: public market reads (signed by the engine reader identity,
// cached server-side) and session-gated account operations (orders,
// collateral). The signing identity for gated calls is the caller's derived
// custodial IC identity, so the engine sees the same principal that owns the
// user's positions.

import { isNullish, toNullable } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import { cancelOrderIfDeleted, isAccountDeleted } from '../account/lifecycle';
import { requireUser, unauthenticated } from '../auth/guard';
import {
	claimCollateralOperation,
	completeCollateralOperation,
	releaseCollateralOperation,
	type CollateralOperationKind
} from '../custody/collateral-operations';
import type { ClearingDid } from '../declarations';
import * as clearing from '../engine/clearing';
import { INVALID_CALL_SIZE, OrderRejectedError } from '../engine/order-rejections';
import * as registry from '../engine/registry';
import { toJson } from '../engine/serialize';
import { ZERO } from '../lib/constants';
import { badRequest, clientIp, type StatusContext } from '../lib/http';
import { logger } from '../lib/logger';
import { enforceLimit } from '../lib/rate-limit';
import { MINUTE_IN_MS, SECOND_IN_MS } from '../lib/time';
import { getMarketActivity, MARKET_ACTIVITY_TTL_MS } from '../markets/activity';
import { limitOrderCallSizeRefused, marketLegCallSizeRefused } from '../vxp/call-size';

/** Runs a collateral call under its id's claim. A finished id answers without
 * touching the chain and a held one answers 409. A refusal, or a failure before
 * anything was signed, releases the claim for a retry; any other failure leaves
 * the outcome unknown, so the claim stays until its lease proves the call
 * cannot still be executing. */
const runCollateralOperation = async ({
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
		if (err instanceof clearing.CollateralRejectedError) {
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

/** Answers a refused order with its stable code. A fault keeps propagating to
 * the app's error mapping, which answers 500 without the engine's text. */
/** A soft-deleted account places no order while it waits out its recovery
 * window: the delete cancelled its book, and nothing new may rest there. */
const accountDeleted = (set: StatusContext): { error: string } => {
	set.status = 403;

	return { error: 'account_deleted' };
};

const runOrderCall = async <T>({
	set,
	run
}: {
	set: StatusContext;
	run: () => Promise<T>;
}): Promise<T | { error: string }> => {
	try {
		return await run();
	} catch (err: unknown) {
		if (err instanceof OrderRejectedError) {
			logger.info('order refused:', err.message);

			set.status = err.status;

			return { ...err.details, error: err.code };
		}

		throw err;
	}
};

// The activity read is anonymous and, on a cache miss, drains a series' trade
// tape and counts holders over every account, so it is limited per client IP.
// A visitor opens one market detail at a time and the answer is cached for a
// minute; the budget leaves room for a class on one network browsing markets.
const MARKET_ACTIVITY_LIMIT_PER_MINUTE = 120;

const INTERVALS: Record<string, ClearingDid.PriceHistoryInterval> = {
	hour: { Hour: null },
	day: { Day: null }
};

const WINDOWS: Record<string, ClearingDid.LeaderboardWindow> = {
	week: { Week: null },
	month: { Month: null },
	all_time: { AllTime: null }
};

const BALANCE_DOMAINS = new Map<string, ClearingDid.BalanceDomain>([
	['Settlement', { Settlement: null }],
	['ViciXp', { ViciXp: null }],
	['Playground', { Playground: null }],
	['Social', { Social: null }]
]);

// Total parse: a malformed query value degrades to "not provided" instead of
// a thrown BigInt error surfacing as a 500.
const optionalBigInt = (value: string | undefined): bigint | undefined =>
	isNullish(value) || !/^\d+$/.test(value) ? undefined : BigInt(value);

export const engineRoutes = new Elysia({ prefix: '/api/v1/engine' })
	// Public market catalog + market-wide reads
	.get('/series', async ({ query: qs }) => {
		const tradeableNow = qs.tradeable_now === 'true';
		const series = await registry.listSeries(
			tradeableNow
				? {
						strike: toNullable(),
						creator: toNullable(),
						payoff_type: toNullable(),
						payout_unit: toNullable(),
						tradeable_now: toNullable(true),
						pagination: toNullable(),
						underlying: toNullable(),
						only_unexpired: toNullable(),
						search_term: toNullable(),
						balance_domain: toNullable(),
						oracle_source: toNullable(),
						due: toNullable()
					}
				: undefined
		);

		return { series: toJson(series) };
	})
	.get('/series/:id', async ({ params, set }) => {
		const series = await registry.getSeries(params.id);

		if (isNullish(series)) {
			set.status = 404;

			return { error: 'not_found' };
		}

		return { series: toJson(series) };
	})
	.get('/series/:id/settlement', async ({ params }) => {
		const settlement = await clearing.getSettlementStatus(params.id);

		return { settlement: toJson(settlement ?? null) };
	})
	.get('/series/:id/price-history', async ({ params, query: qs, set }) => {
		const interval = INTERVALS[qs.interval ?? 'hour'];

		if (isNullish(interval)) {
			return badRequest(set, 'invalid_interval');
		}

		const candles = await clearing.getSeriesPriceHistory({
			seriesId: params.id,
			interval,
			startTimeNs: optionalBigInt(qs.start_ns),
			endTimeNs: optionalBigInt(qs.end_ns)
		});

		return { candles: toJson(candles) };
	})
	.get('/series/:id/activity', async ({ request, params, set }) => {
		const limited = enforceLimit({
			set,
			name: 'market_activity',
			ip: clientIp(request),
			limit: MARKET_ACTIVITY_LIMIT_PER_MINUTE,
			windowMs: MINUTE_IN_MS
		});

		if (limited) {
			return limited;
		}

		if (isNullish(await registry.getSeries(params.id))) {
			set.status = 404;

			return { error: 'not_found' };
		}

		const activity = await getMarketActivity(params.id);

		set.headers['cache-control'] = `public, max-age=${MARKET_ACTIVITY_TTL_MS / SECOND_IN_MS}`;

		return { activity: toJson(activity) };
	})
	.get('/series/:id/trades', async ({ params, query: qs }) => {
		const page = await clearing.listSeriesTradeHistory({
			seriesId: params.id,
			startAfter: optionalBigInt(qs.start_after),
			limit: optionalBigInt(qs.limit)
		});

		return { page: toJson(page) };
	})
	.post(
		'/series/volumes',
		async ({ body }) => {
			const volumes = await clearing.listSeriesTradedVolumes(body.seriesIds);

			return { volumes: toJson(volumes) };
		},
		{ body: t.Object({ seriesIds: t.Array(t.String(), { maxItems: 100 }) }) }
	)
	.post(
		'/series/settlements',
		async ({ body }) => {
			const settlements = await clearing.listSettlementStatuses(body.seriesIds);

			return { settlements: toJson(settlements) };
		},
		{ body: t.Object({ seriesIds: t.Array(t.String(), { maxItems: 100 }) }) }
	)
	.get('/settled-series', async () => {
		const settled = await clearing.listSettledSeries();

		return { settled };
	})
	.get('/collateral-assets', async () => {
		const assets = await clearing.listCollateralAssets();

		return { assets: toJson(assets) };
	})
	.get('/leaderboard', async ({ query: qs, set }) => {
		const window = WINDOWS[qs.window ?? 'all_time'];

		if (isNullish(window)) {
			return badRequest(set, 'invalid_window');
		}

		const { items, total } = await clearing.listLeaderboard({
			window,
			pageLimit: optionalBigInt(qs.limit),
			maxPages: 5
		});

		return { items: toJson(items), total: total.toString() };
	})
	// Session-gated account surface
	.get('/account', async ({ request, set, query: qs }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		if (isNullish(qs.domain)) {
			const state = await clearing.getAccountStateQuery({ userId: user.id });

			return { account: toJson(state) };
		}

		const domain = BALANCE_DOMAINS.get(qs.domain);

		if (isNullish(domain)) {
			return badRequest(set, 'invalid_domain');
		}

		// The query always computes equity and margin for Settlement, so the
		// reserved figures of any other domain need this update call. `refresh`
		// stays off: it only pings the ledgers and rewrites nothing.
		const state = await clearing.getAccountState({
			userId: user.id,
			params: { refresh: toNullable(false), domain: toNullable(domain) }
		});

		return { account: toJson(state) };
	})
	.get('/positions', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const positions = await clearing.getPositions({ userId: user.id });

		return { positions: toJson(positions) };
	})
	.get('/orders', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const orders = await clearing.getOrders({ userId: user.id });

		return { orders: toJson(orders) };
	})
	.get('/trade-history', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const events = await clearing.getTradeHistory({ userId: user.id });

		return { events: toJson(events) };
	})
	.post(
		'/orders/limit',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			if (await isAccountDeleted(user.id)) {
				return accountDeleted(set);
			}

			const qty = BigInt(body.qty);
			const decimal = { value: BigInt(body.priceValue), decimals: body.priceDecimals };

			if (
				await limitOrderCallSizeRefused({
					seriesId: body.seriesId,
					buys: body.side === 'buy',
					qty,
					price: decimal,
					callSize: body.callSize
				})
			) {
				return badRequest(set, INVALID_CALL_SIZE);
			}

			return await runOrderCall({
				set,
				run: async () => {
					const filled = await clearing.submitLimitOrder({
						userId: user.id,
						params: {
							order_id: body.orderId,
							series_id: body.seriesId,
							outcome_id: toNullable(body.outcomeId),
							side: body.side === 'buy' ? { Buy: null } : { Sell: null },
							qty,
							price: { timestamp: toNullable(), oracle_id: toNullable(), decimal }
						}
					});

					// A delete that committed while this order was on its way
					// may have read the book before it landed.
					await cancelOrderIfDeleted({ userId: user.id, orderId: body.orderId });

					return { filled };
				}
			});
		},
		{
			body: t.Object({
				orderId: t.String({ minLength: 1, maxLength: 128 }),
				seriesId: t.String({ minLength: 1 }),
				outcomeId: t.Optional(t.String()),
				side: t.Union([t.Literal('buy'), t.Literal('sell')]),
				qty: t.String({ pattern: '^\\d+$' }),
				/** Fixed-point price: mantissa + decimals, matching the engine's
				 * DecimalValue encoding. */
				priceValue: t.String({ pattern: '^\\d+$' }),
				priceDecimals: t.Integer({ minimum: 0, maximum: 18 }),
				/** The ViciXp call size in whole VXP the order is sized on. A
				 * number, not an integer schema, so a fraction answers
				 * `invalid_call_size` like any other size outside the set. */
				callSize: t.Optional(t.Number())
			})
		}
	)
	.post(
		'/orders/market',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			if (await isAccountDeleted(user.id)) {
				return accountDeleted(set);
			}

			const qty = optionalBigInt(body.qty);

			if (
				await marketLegCallSizeRefused({
					seriesId: body.seriesId,
					matchingOrderId: body.matchingOrderId,
					qty,
					callSize: body.callSize
				})
			) {
				return badRequest(set, INVALID_CALL_SIZE);
			}

			return await runOrderCall({
				set,
				run: async () => ({
					filled: await clearing.submitMarketOrder({
						userId: user.id,
						params: {
							trade_id: body.tradeId,
							matching_order_id: body.matchingOrderId,
							qty: toNullable(qty)
						}
					})
				})
			});
		},
		{
			body: t.Object({
				tradeId: t.String({ minLength: 1, maxLength: 128 }),
				/** The series of the resting order, whose book prices the take. */
				seriesId: t.Optional(t.String({ minLength: 1 })),
				matchingOrderId: t.String({ minLength: 1 }),
				qty: t.Optional(t.String({ pattern: '^\\d+$' })),
				/** The ViciXp call size in whole VXP the take must stay within. */
				callSize: t.Optional(t.Number())
			})
		}
	)
	.post(
		'/orders/cancel',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			return await runOrderCall({
				set,
				run: async () => ({
					cancelled: await clearing.cancelLimitOrder({
						userId: user.id,
						params: { order_id: body.orderId }
					})
				})
			});
		},
		{ body: t.Object({ orderId: t.String({ minLength: 1 }) }) }
	)
	.post(
		'/collateral/deposit',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const amount = BigInt(body.amount);

			if (amount <= ZERO) {
				return badRequest(set, 'invalid_amount');
			}

			return await runCollateralOperation({
				set,
				userId: user.id,
				kind: 'deposit',
				operationId: body.depositId,
				run: ({ resumed }) =>
					clearing.depositCollateral({
						userId: user.id,
						depositId: body.depositId,
						assetId: body.assetId,
						amount,
						resumed
					})
			});
		},
		{
			body: t.Object({
				depositId: t.String({ minLength: 1, maxLength: 128 }),
				assetId: t.String({ minLength: 1 }),
				amount: t.String({ pattern: '^\\d+$' })
			})
		}
	)
	.post(
		'/collateral/withdraw',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const amount = BigInt(body.amount);

			if (amount <= ZERO) {
				return badRequest(set, 'invalid_amount');
			}

			return await runCollateralOperation({
				set,
				userId: user.id,
				kind: 'withdraw',
				operationId: body.withdrawalId,
				run: () =>
					clearing.withdrawCollateral({
						userId: user.id,
						withdrawalId: body.withdrawalId,
						assetId: body.assetId,
						amount
					})
			});
		},
		{
			body: t.Object({
				withdrawalId: t.String({ minLength: 1, maxLength: 128 }),
				assetId: t.String({ minLength: 1 }),
				amount: t.String({ pattern: '^\\d+$' })
			})
		}
	);
