// Engine surface: public market reads (signed by the engine reader identity,
// cached server-side) and session-gated account operations (orders,
// collateral). The signing identity for gated calls is the caller's derived
// custodial IC identity, so the engine sees the same principal that owns the
// user's positions.

import { isNullish, nonNullish, toNullable } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import type { ClearingDid } from '../../../declarations';
import { cancelOrderIfDeleted, isAccountDeleted } from '../account/lifecycle';
import { requireUser, unauthenticated } from '../auth/guard';
import { runCollateralOperation } from '../custody/collateral-operations';
import * as clearing from '../engine/clearing';
import { INVALID_CALL_SIZE, OrderRejectedError } from '../engine/order-rejections';
import * as registry from '../engine/registry';
import { toJson } from '../engine/serialize';
import { MARKET_SERIES_ID_MAX_LENGTH, ZERO } from '../lib/constants';
import { badRequest, clientIp, type StatusContext } from '../lib/http';
import { logger } from '../lib/logger';
import { enforceLimit, type LimitContext } from '../lib/rate-limit';
import { MINUTE_IN_MS } from '../lib/time';
import { limitOrderCallSizeRefused, marketLegCallSizeRefused } from '../vxp/call-size';

// Every order call is an update clearing executes and pays for, signed by the
// caller's own identity, so the order routes share one budget per account. A
// market order takes one call per book level it fills; a person predicting by
// hand, Flow swipes included, stays far below it.
const ENGINE_ORDER_LIMIT_PER_MINUTE = 120;

// Collateral moves are updates too. The app's busiest caller, the Playground
// auto-deposit, polls every 10 seconds.
const ENGINE_COLLATERAL_LIMIT_PER_MINUTE = 30;

// The domain-scoped account read is an update call. The app makes it when a
// page loads, when the domain changes, when the trade sheet opens and after
// every order, so a person stays well under one a second.
const ENGINE_ACCOUNT_STATE_LIMIT_PER_MINUTE = 60;

// Public reads whose engine work follows the request (an id, a time range, a
// page, an id set) are limited per client address. One active visitor makes
// about 40 a minute: a candle read per Flow card, the volume and settlement
// chunks of each market list load, the detail page's tape and its 30 second
// refresh. The budget leaves room for a class sharing one school network. The
// catalog, the settled set, the collateral list and the standings are cached
// under keys no request can vary, so they need no budget.
const ENGINE_PUBLIC_READ_LIMIT_PER_MINUTE = 1200;

/** The longest trade tape page a request may ask for; the app reads 1000. */
const SERIES_TRADES_PAGE_LIMIT_MAX = 1000;

const seriesIdSchema = t.String({ minLength: 1, maxLength: MARKET_SERIES_ID_MAX_LENGTH });

const seriesParams = t.Object({ id: seriesIdSchema });

const seriesIdsBody = t.Object({ seriesIds: t.Array(seriesIdSchema, { maxItems: 100 }) });

const limitPublicRead = ({
	request,
	set
}: {
	request: Request;
	set: LimitContext;
}): { error: string } | undefined =>
	enforceLimit({
		set,
		name: 'engine_public_read',
		ip: clientIp(request),
		limit: ENGINE_PUBLIC_READ_LIMIT_PER_MINUTE,
		windowMs: MINUTE_IN_MS
	});

const limitAccount = ({
	set,
	name,
	userId,
	limit
}: {
	set: LimitContext;
	name: string;
	userId: string;
	limit: number;
}): { error: string } | undefined =>
	enforceLimit({ set, name, ip: userId, limit, windowMs: MINUTE_IN_MS });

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
		const series =
			qs.tradeable_now === 'true'
				? await registry.listTradeableSeries()
				: await registry.listSeries();

		return { series: toJson(series) };
	})
	.get(
		'/series/:id',
		async ({ params, set }) => {
			const series = await registry.getSeries(params.id);

			if (isNullish(series)) {
				set.status = 404;

				return { error: 'not_found' };
			}

			return { series: toJson(series) };
		},
		{ params: seriesParams, beforeHandle: limitPublicRead }
	)
	.get(
		'/series/:id/settlement',
		async ({ params }) => {
			const settlement = await clearing.getSettlementStatus(params.id);

			return { settlement: toJson(settlement ?? null) };
		},
		{ params: seriesParams, beforeHandle: limitPublicRead }
	)
	.get(
		'/series/:id/price-history',
		async ({ params, query: qs, set }) => {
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
		},
		{ params: seriesParams, beforeHandle: limitPublicRead }
	)
	.get(
		'/series/:id/trades',
		async ({ params, query: qs }) => {
			const page = await clearing.listSeriesTradeHistory({
				seriesId: params.id,
				startAfter: optionalBigInt(qs.start_after),
				limit: BigInt(qs.limit ?? SERIES_TRADES_PAGE_LIMIT_MAX)
			});

			return { page: toJson(page) };
		},
		{
			params: seriesParams,
			beforeHandle: limitPublicRead,
			query: t.Object({
				start_after: t.Optional(t.String()),
				limit: t.Optional(t.Integer({ minimum: 1, maximum: SERIES_TRADES_PAGE_LIMIT_MAX }))
			})
		}
	)
	// The public book of one series: what the app prices a market from.
	// `fresh=true` reads past the cache, for a signed-in trader walking the
	// book to take an order (a resting order may have filled since); a
	// signed-out read always gets the cached book, so it cannot add load.
	.get(
		'/series/:id/orders',
		async ({ params, query: qs, request }) => {
			const fresh = qs.fresh === 'true' && nonNullish(await requireUser(request));
			const orders = await clearing.listSeriesOrders({ seriesId: params.id, fresh });

			return { orders: toJson(orders) };
		},
		{ params: seriesParams, beforeHandle: limitPublicRead }
	)
	.post(
		'/series/volumes',
		async ({ body }) => {
			const volumes = await clearing.listSeriesTradedVolumes(body.seriesIds);

			return { volumes: toJson(volumes) };
		},
		{ body: seriesIdsBody, beforeHandle: limitPublicRead }
	)
	.post(
		'/series/settlements',
		async ({ body }) => {
			const settlements = await clearing.listSettlementStatuses(body.seriesIds);

			return { settlements: toJson(settlements) };
		},
		{ body: seriesIdsBody, beforeHandle: limitPublicRead }
	)
	.get('/settled-series', async () => {
		const settled = await clearing.listSettledSeries();

		return { settled };
	})
	.get('/collateral-assets', async () => {
		const assets = await clearing.listCollateralAssets();

		return { assets: toJson(assets) };
	})
	.get(
		'/leaderboard',
		async ({ query: qs, set }) => {
			const window = WINDOWS[qs.window ?? 'all_time'];

			if (isNullish(window)) {
				return badRequest(set, 'invalid_window');
			}

			const { items, total } = await clearing.listGlobalLeaderboard({
				window,
				pageLimit: qs.limit ?? clearing.GLOBAL_LEADERBOARD_PAGE_LIMIT_MAX
			});

			return { items: toJson(items), total: total.toString() };
		},
		{
			query: t.Object({
				window: t.Optional(t.String()),
				limit: t.Optional(
					t.Integer({ minimum: 1, maximum: clearing.GLOBAL_LEADERBOARD_PAGE_LIMIT_MAX })
				)
			})
		}
	)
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

		const limited = limitAccount({
			set,
			name: 'engine_account_state',
			userId: user.id,
			limit: ENGINE_ACCOUNT_STATE_LIMIT_PER_MINUTE
		});

		if (limited) {
			return limited;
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

			const limited = limitAccount({
				set,
				name: 'engine_order',
				userId: user.id,
				limit: ENGINE_ORDER_LIMIT_PER_MINUTE
			});

			if (limited) {
				return limited;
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
				seriesId: seriesIdSchema,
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

			const limited = limitAccount({
				set,
				name: 'engine_order',
				userId: user.id,
				limit: ENGINE_ORDER_LIMIT_PER_MINUTE
			});

			if (limited) {
				return limited;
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
				seriesId: t.Optional(seriesIdSchema),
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

			const limited = limitAccount({
				set,
				name: 'engine_order',
				userId: user.id,
				limit: ENGINE_ORDER_LIMIT_PER_MINUTE
			});

			if (limited) {
				return limited;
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

			const limited = limitAccount({
				set,
				name: 'engine_collateral',
				userId: user.id,
				limit: ENGINE_COLLATERAL_LIMIT_PER_MINUTE
			});

			if (limited) {
				return limited;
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

			const limited = limitAccount({
				set,
				name: 'engine_collateral',
				userId: user.id,
				limit: ENGINE_COLLATERAL_LIMIT_PER_MINUTE
			});

			if (limited) {
				return limited;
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
