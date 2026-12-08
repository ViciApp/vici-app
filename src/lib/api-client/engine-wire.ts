import type { ClearingDid, RegistryDid } from '#declarations';
import type { BookOrder } from '#lib/types/order.ts';
import { Principal } from '@icp-sdk/core/principal';

/**
 * Wire shapes and mappers for the HTTP API's public engine reads.
 *
 * The API proxies the registry / clearing canisters and serializes the candid
 * responses to JSON-clean trees: bigints become decimal strings, principals
 * become their text form, and candid optionals stay `[] | [value]` arrays.
 * These mappers convert that wire tree back into the exact `#declarations`
 * candid types the app's utils and stores already consume, so downstream code
 * stays backend-agnostic. Every mapper is explicit per field: a blanket
 * "digits back to bigint" pass could not tell a numeric id string from a
 * serialized bigint.
 */

/** Candid optional as it survives JSON serialization. */
type Opt<W> = [] | [W];

const mapOpt = <W, T>({ value, map }: { value: Opt<W>; map: (wire: W) => T }): [] | [T] =>
	value.length === 0 ? [] : [map(value[0])];

interface ApiDecimalValueWire {
	decimals: number;
	value: string;
}

const mapDecimalValue = (wire: ApiDecimalValueWire): ClearingDid.DecimalValue => ({
	decimals: wire.decimals,
	value: BigInt(wire.value)
});

interface ApiPriceWire {
	timestamp: Opt<string>;
	oracle_id: Opt<string>;
	decimal: ApiDecimalValueWire;
}

const mapPrice = (wire: ApiPriceWire): RegistryDid.Price => ({
	timestamp: mapOpt({ value: wire.timestamp, map: BigInt }),
	oracle_id: wire.oracle_id,
	decimal: mapDecimalValue(wire.decimal)
});

type ApiAssetWire =
	| { Erc20: { decimals: number; token_address: string; chain_id: string } }
	| { Icrc: string }
	| { NativeEvm: { decimals: number; chain_id: string } };

const mapAsset = (wire: ApiAssetWire): RegistryDid.Asset => {
	if ('Icrc' in wire) {
		return { Icrc: Principal.fromText(wire.Icrc) };
	}

	if ('Erc20' in wire) {
		return { Erc20: { ...wire.Erc20, chain_id: BigInt(wire.Erc20.chain_id) } };
	}

	return { NativeEvm: { ...wire.NativeEvm, chain_id: BigInt(wire.NativeEvm.chain_id) } };
};

type ApiPayoutUnitWire =
	| { Fiat: RegistryDid.FiatUnit }
	| { Asset: ApiAssetWire }
	| { NonMonetary: RegistryDid.NonMonetaryUnit };

const mapPayoutUnit = (wire: ApiPayoutUnitWire): RegistryDid.PayoutUnit =>
	'Asset' in wire ? { Asset: mapAsset(wire.Asset) } : wire;

interface ApiOrderSizeRuleWire {
	min: string;
	max: string;
	step: string;
}

const mapOrderSizeRule = (wire: ApiOrderSizeRuleWire): RegistryDid.OrderSizeRule => ({
	min: BigInt(wire.min),
	max: BigInt(wire.max),
	step: BigInt(wire.step)
});

interface ApiTradingRulesWire {
	min_share_cost: Opt<ApiDecimalValueWire>;
	order_size: Opt<ApiOrderSizeRuleWire>;
}

const mapTradingRules = (wire: ApiTradingRulesWire): RegistryDid.TradingRules => ({
	min_share_cost: mapOpt({ value: wire.min_share_cost, map: mapDecimalValue }),
	order_size: mapOpt({ value: wire.order_size, map: mapOrderSizeRule })
});

export interface ApiSeriesWire {
	title: string;
	strike: Opt<ApiPriceWire>;
	creator: string;
	payoff_type: RegistryDid.PayoffType;
	engine_id: Opt<string>;
	payout_unit: ApiPayoutUnitWire;
	expiry_ns: string;
	banner_url: Opt<string>;
	start_ns: Opt<string>;
	series_id: string;
	underlying: string;
	locale: Opt<string>;
	description: RegistryDid.Description;
	resolution: RegistryDid.Resolution;
	outcomes: Opt<RegistryDid.Outcome[]>;
	created_at_ns: string;
	icon_url: Opt<string>;
	trading_access: RegistryDid.TradingAccess[];
	price_precision: number;
	balance_domain: RegistryDid.BalanceDomain;
	oracle_source: string;
	forked_from: Opt<string>;
	settlement_cap: Opt<ApiPriceWire>;
	trading_rules: Opt<ApiTradingRulesWire>;
}

export const mapSeries = (wire: ApiSeriesWire): RegistryDid.Series => ({
	title: wire.title,
	strike: mapOpt({ value: wire.strike, map: mapPrice }),
	creator: Principal.fromText(wire.creator),
	payoff_type: wire.payoff_type,
	engine_id: wire.engine_id,
	payout_unit: mapPayoutUnit(wire.payout_unit),
	expiry_ns: BigInt(wire.expiry_ns),
	banner_url: wire.banner_url,
	start_ns: mapOpt({ value: wire.start_ns, map: BigInt }),
	series_id: wire.series_id,
	underlying: wire.underlying,
	locale: wire.locale,
	description: wire.description,
	resolution: wire.resolution,
	outcomes: wire.outcomes,
	created_at_ns: BigInt(wire.created_at_ns),
	icon_url: wire.icon_url,
	trading_access: wire.trading_access,
	price_precision: wire.price_precision,
	balance_domain: wire.balance_domain,
	oracle_source: wire.oracle_source,
	forked_from: wire.forked_from,
	settlement_cap: mapOpt({ value: wire.settlement_cap, map: mapPrice }),
	trading_rules: mapOpt({ value: wire.trading_rules, map: mapTradingRules })
});

type ApiSettlementInputWire = { Price: ApiPriceWire } | { Outcome: string };

const mapSettlementInput = (wire: ApiSettlementInputWire): ClearingDid.SettlementInput =>
	'Price' in wire ? { Price: mapPrice(wire.Price) } : wire;

export interface ApiSettlementStatusWire {
	status: ClearingDid.PlanStatus;
	series_id: string;
	fee_usd: string;
	accounting_cursor: string;
	insurance_fee_usd: string;
	accounting_applied: boolean;
	balance_domain: ClearingDid.BalanceDomain;
	oracle_source: string;
	total_positions: string;
	settlement: ApiSettlementInputWire;
}

export const mapSettlementStatus = (
	wire: ApiSettlementStatusWire
): ClearingDid.SettlementStatusView => ({
	status: wire.status,
	series_id: wire.series_id,
	fee_usd: BigInt(wire.fee_usd),
	accounting_cursor: BigInt(wire.accounting_cursor),
	insurance_fee_usd: BigInt(wire.insurance_fee_usd),
	accounting_applied: wire.accounting_applied,
	balance_domain: wire.balance_domain,
	oracle_source: wire.oracle_source,
	total_positions: BigInt(wire.total_positions),
	settlement: mapSettlementInput(wire.settlement)
});

export interface ApiPriceCandleWire {
	low: ApiPriceWire;
	high: ApiPriceWire;
	close: ApiPriceWire;
	open: ApiPriceWire;
	volume: string;
	trade_count: string;
	bucket_start_ns: string;
}

export const mapPriceCandle = (wire: ApiPriceCandleWire): ClearingDid.SeriesPriceCandle => ({
	low: mapPrice(wire.low),
	high: mapPrice(wire.high),
	close: mapPrice(wire.close),
	open: mapPrice(wire.open),
	volume: BigInt(wire.volume),
	trade_count: BigInt(wire.trade_count),
	bucket_start_ns: BigInt(wire.bucket_start_ns)
});

export interface ApiSeriesTradePageWire {
	next_cursor: Opt<string>;
	items: {
		qty: string;
		timestamp: string;
		event_id: string;
		price: ApiPriceWire;
	}[];
}

export const mapSeriesTradePage = (
	wire: ApiSeriesTradePageWire
): ClearingDid.SeriesTradeHistoryPage => ({
	next_cursor: mapOpt({ value: wire.next_cursor, map: BigInt }),
	items: wire.items.map(({ qty, timestamp, event_id, price }) => ({
		qty: BigInt(qty),
		timestamp: BigInt(timestamp),
		event_id: BigInt(event_id),
		price: mapPrice(price)
	}))
});

export interface ApiSeriesTradedVolumeWire {
	series_id: string;
	volume: string;
	trade_count: string;
}

export const mapSeriesTradedVolume = (
	wire: ApiSeriesTradedVolumeWire
): ClearingDid.SeriesTradedVolume => ({
	series_id: wire.series_id,
	volume: BigInt(wire.volume),
	trade_count: BigInt(wire.trade_count)
});

export interface ApiCollateralAssetInfoWire {
	metrics: Opt<{
		haircut_bps: number;
		latest_transfer_fee: Opt<string>;
		insurance_fee_ratio: Opt<number>;
		last_updated_ns: Opt<string>;
		protocol_fee_ratio: Opt<number>;
		price_usd: ApiDecimalValueWire;
	}>;
	config: {
		decimals: number;
		asset: ApiAssetWire;
		is_enabled: boolean;
		allowed_balance_domains: ClearingDid.BalanceDomain[];
		oracle_id: Opt<string>;
		asset_id: string;
		symbol: string;
	};
}

export const mapCollateralAssetInfo = (
	wire: ApiCollateralAssetInfoWire
): ClearingDid.CollateralAssetInfo => ({
	metrics: mapOpt({
		value: wire.metrics,
		map: (metrics) => ({
			haircut_bps: metrics.haircut_bps,
			latest_transfer_fee: mapOpt({ value: metrics.latest_transfer_fee, map: BigInt }),
			insurance_fee_ratio: metrics.insurance_fee_ratio,
			last_updated_ns: mapOpt({ value: metrics.last_updated_ns, map: BigInt }),
			protocol_fee_ratio: metrics.protocol_fee_ratio,
			price_usd: mapDecimalValue(metrics.price_usd)
		})
	}),
	config: {
		...wire.config,
		asset: mapAsset(wire.config.asset)
	}
});

export interface ApiLeaderboardEntryWire {
	principal: string;
	prior_rank: Opt<string>;
	rank: string;
	realized_pnl: string;
	win_count: string;
	settled_count: string;
}

export const mapLeaderboardEntry = (
	wire: ApiLeaderboardEntryWire
): ClearingDid.LeaderboardEntry => ({
	principal: Principal.fromText(wire.principal),
	prior_rank: mapOpt({ value: wire.prior_rank, map: BigInt }),
	rank: BigInt(wire.rank),
	realized_pnl: BigInt(wire.realized_pnl),
	win_count: BigInt(wire.win_count),
	settled_count: BigInt(wire.settled_count)
});

export interface ApiLimitOrderWire {
	qty: string;
	creator: string;
	outcome_id: Opt<string>;
	blocked_margin_usd: string;
	series_id: string;
	side: ClearingDid.Side;
	vetted_by_rules: Opt<boolean>;
	order_id: string;
	price: ApiPriceWire;
	balance_domain: ClearingDid.BalanceDomain;
}

export type ApiBookOrderWire = Pick<ApiLimitOrderWire, 'qty' | 'outcome_id' | 'side' | 'price'>;

export const mapBookOrder = (wire: ApiBookOrderWire): BookOrder => ({
	qty: BigInt(wire.qty),
	outcome_id: wire.outcome_id,
	side: wire.side,
	price: mapPrice(wire.price)
});

export const mapLimitOrder = (wire: ApiLimitOrderWire): ClearingDid.LimitOrder => ({
	qty: BigInt(wire.qty),
	creator: Principal.fromText(wire.creator),
	outcome_id: wire.outcome_id,
	blocked_margin_usd: BigInt(wire.blocked_margin_usd),
	series_id: wire.series_id,
	side: wire.side,
	vetted_by_rules: wire.vetted_by_rules,
	order_id: wire.order_id,
	price: mapPrice(wire.price),
	balance_domain: wire.balance_domain
});

export interface ApiPositionWire {
	outcome_id: Opt<string>;
	series_id: string;
	net_qty: string;
	user: string;
	reserved_margin_usd: string;
}

export const mapPosition = (wire: ApiPositionWire): ClearingDid.Position => ({
	outcome_id: wire.outcome_id,
	series_id: wire.series_id,
	net_qty: BigInt(wire.net_qty),
	user: Principal.fromText(wire.user),
	reserved_margin_usd: BigInt(wire.reserved_margin_usd)
});

export interface ApiEventWire {
	qty: string;
	series_id: string;
	user: string;
	timestamp: string;
	event_id: string;
	price: ApiPriceWire;
	event_type: ClearingDid.EventType;
	clearing_id: string;
}

export const mapEvent = (wire: ApiEventWire): ClearingDid.Event => ({
	qty: BigInt(wire.qty),
	series_id: wire.series_id,
	user: Principal.fromText(wire.user),
	timestamp: BigInt(wire.timestamp),
	event_id: BigInt(wire.event_id),
	price: mapPrice(wire.price),
	event_type: wire.event_type,
	clearing_id: Principal.fromText(wire.clearing_id)
});

interface ApiAssetWorthWire {
	pre_haircut_value_usd: string;
	haircut_bps: number;
	balance: string;
	value_usd: string;
	asset_id: string;
}

/** Domain-keyed candid maps (`vec record { BalanceDomain; nat }`) survive JSON
 * as pair arrays; only the numeric halves need reviving. */
type ApiDomainPairsWire = [ClearingDid.BalanceDomain, string][];

const mapDomainPairs = (wire: ApiDomainPairsWire): Array<[ClearingDid.BalanceDomain, bigint]> =>
	wire.map(([domain, value]) => [domain, BigInt(value)]);

export interface ApiAccountStateResponseWire {
	assets: ApiAssetWorthWire[];
	state: {
		user: string;
		reserved_margins_usd: ApiDomainPairsWire;
		cash_balances_usd: ApiDomainPairsWire;
		balances: [ClearingDid.BalanceDomain, [string, string][]][];
	};
	total_equity_usd: string;
	available_margin_usd: string;
}

export const mapAccountStateResponse = (
	wire: ApiAccountStateResponseWire
): ClearingDid.AccountStateResponse => ({
	assets: wire.assets.map((asset) => ({
		pre_haircut_value_usd: BigInt(asset.pre_haircut_value_usd),
		haircut_bps: asset.haircut_bps,
		balance: BigInt(asset.balance),
		value_usd: BigInt(asset.value_usd),
		asset_id: asset.asset_id
	})),
	state: {
		user: Principal.fromText(wire.state.user),
		reserved_margins_usd: mapDomainPairs(wire.state.reserved_margins_usd),
		cash_balances_usd: mapDomainPairs(wire.state.cash_balances_usd),
		balances: wire.state.balances.map(([domain, entries]) => [
			domain,
			entries.map(([assetId, balance]): [string, bigint] => [assetId, BigInt(balance)])
		])
	},
	total_equity_usd: BigInt(wire.total_equity_usd),
	available_margin_usd: BigInt(wire.available_margin_usd)
});

/** The API selects the candle interval by name; map the candid variant the
 * chart utils produce onto that query value. */
export const intervalToWire = (interval: ClearingDid.PriceHistoryInterval): 'hour' | 'day' =>
	'Hour' in interval ? 'hour' : 'day';

/** The API selects the balance domain by its candid variant name. */
export const balanceDomainToWire = (domain: ClearingDid.BalanceDomain): string =>
	Object.keys(domain)[0];

/** The API selects the leaderboard window by name; map the candid variant the
 * standings service produces onto that query value. */
export const leaderboardWindowToWire = (
	window: ClearingDid.LeaderboardWindow
): 'week' | 'month' | 'all_time' =>
	'Week' in window ? 'week' : 'Month' in window ? 'month' : 'all_time';
