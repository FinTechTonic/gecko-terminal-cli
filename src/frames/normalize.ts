import type { NetworksList } from "../types/networks.js";
import type { DexesList } from "../types/dexes.js";
import type { Pool, SinglePoolDetail, MultiPoolDetails, PoolIncludedItem } from "../types/pools.js";
import type { TokenDetail, MultiTokenDetail, TokenInfo, PoolTokensInfo, TokenInfoRecentlyUpdated } from "../types/tokens.js";
import type { SimpleTokenPrice } from "../types/simple.js";
import type { Ohlcv } from "../types/ohlcv.js";
import type { TradesResponse } from "../types/trades.js";
import type { TokenOhlcv } from "../types/token-ohlcv.js";
import type { TokenTradesResponse } from "../types/token-trades.js";
import type { TokenHoldersResponse, TokenHoldersChartResponse } from "../types/token-holders.js";
import type { TokenTradersResponse } from "../types/token-traders.js";
import type { CategoriesListResponse } from "../types/categories.js";
import type { Row } from "./types.js";

function poolIncludedMap(included?: PoolIncludedItem[]): Map<string, PoolIncludedItem> {
  const m = new Map<string, PoolIncludedItem>();
  for (const item of included ?? []) {
    m.set(item.id, item);
  }
  return m;
}

function getSymbol(included: Map<string, PoolIncludedItem>, id: string | undefined): string | undefined {
  if (!id) return undefined;
  return included.get(id)?.attributes?.symbol ?? undefined;
}

export function normalizeNetworksList(res: NetworksList): Row[] {
  return (res.data ?? []).map((n) => ({
    id: n.id,
    name: n.attributes?.name,
    coingecko_asset_platform_id: n.attributes?.coingecko_asset_platform_id,
  }));
}

export function normalizeDexesList(res: DexesList): Row[] {
  return (res.data ?? []).map((d) => ({
    id: d.id,
    name: d.attributes?.name,
  }));
}

export function normalizePoolsList(res: Pool): Row[] {
  const included = poolIncludedMap(res.included);
  return (res.data ?? []).map((p) => {
    const baseId = p.relationships?.base_token?.data?.id;
    const quoteId = p.relationships?.quote_token?.data?.id;
    const dexId = p.relationships?.dex?.data?.id;
    const vol = p.attributes?.volume_usd as Record<string, string> | undefined;
    return {
      id: p.id,
      address: p.attributes?.address,
      name: p.attributes?.name,
      reserve_in_usd: p.attributes?.reserve_in_usd,
      volume_h24: vol?.h24,
      base_symbol: getSymbol(included, baseId),
      quote_symbol: getSymbol(included, quoteId),
      dex_id: dexId,
      sentiment_vote_positive_percentage: p.attributes?.sentiment_vote_positive_percentage,
      sentiment_vote_negative_percentage: p.attributes?.sentiment_vote_negative_percentage,
      community_sus_report: p.attributes?.community_sus_report,
    };
  });
}

function poolDetailToRow(p: SinglePoolDetail["data"] | MultiPoolDetails["data"][number], included: Map<string, PoolIncludedItem>): Row {
  const baseId = p.relationships?.base_token?.data?.id;
  const quoteId = p.relationships?.quote_token?.data?.id;
  const dexId = p.relationships?.dex?.data?.id;
  const vol = p.attributes?.volume_usd as Record<string, string> | undefined;
  const row: Row = {
    id: p.id,
    address: p.attributes?.address,
    name: p.attributes?.name,
    reserve_in_usd: p.attributes?.reserve_in_usd,
    volume_h24: vol?.h24,
    base_symbol: getSymbol(included, baseId),
    quote_symbol: getSymbol(included, quoteId),
    dex_id: dexId,
    pool_created_at: p.attributes?.pool_created_at,
    fdv_usd: p.attributes?.fdv_usd,
    market_cap_usd: p.attributes?.market_cap_usd,
  };
  if ("pool_name" in p.attributes) row.pool_name = p.attributes.pool_name;
  if ("pool_fee_percentage" in p.attributes) row.pool_fee_percentage = p.attributes.pool_fee_percentage;
  if ("base_token_balance" in p.attributes) row.base_token_balance = p.attributes.base_token_balance;
  if ("quote_token_balance" in p.attributes) row.quote_token_balance = p.attributes.quote_token_balance;
  return row;
}

export function normalizePoolDetail(res: SinglePoolDetail): Row {
  const included = poolIncludedMap(res.included);
  return poolDetailToRow(res.data, included);
}

export function normalizeMultiPoolDetails(res: MultiPoolDetails): Row[] {
  const included = poolIncludedMap(res.included);
  return (res.data ?? []).map((p) => poolDetailToRow(p, included));
}

export function normalizeTokenDetail(res: TokenDetail): Row {
  const t = res.data?.attributes;
  const vol = t?.volume_usd as Record<string, string> | undefined;
  return {
    id: res.data?.id,
    address: t?.address,
    name: t?.name,
    symbol: t?.symbol,
    decimals: t?.decimals,
    price_usd: t?.price_usd,
    fdv_usd: t?.fdv_usd,
    market_cap_usd: t?.market_cap_usd,
    volume_h24: vol?.h24,
  };
}

export function normalizeMultiTokenDetail(res: MultiTokenDetail): Row[] {
  return (res.data ?? []).map((token) => {
    const t = token.attributes;
    const vol = t?.volume_usd as Record<string, string> | undefined;
    return {
      id: token.id,
      address: t?.address,
      name: t?.name,
      symbol: t?.symbol,
      decimals: t?.decimals,
      price_usd: t?.price_usd,
      fdv_usd: t?.fdv_usd,
      market_cap_usd: t?.market_cap_usd,
      volume_h24: vol?.h24,
    };
  });
}

export function normalizeSimpleTokenPrice(res: SimpleTokenPrice): Row[] {
  const att = res.data?.attributes;
  if (!att?.token_prices) return [];
  const rows: Row[] = [];
  for (const [addr, price] of Object.entries(att.token_prices)) {
    const row: Row = { address: addr, price_usd: price };
    if (att.market_cap_usd?.[addr] != null) row.market_cap_usd = att.market_cap_usd[addr];
    if (att.h24_volume_usd?.[addr] != null) row.h24_volume_usd = att.h24_volume_usd[addr];
    if (att.h24_price_change_percentage?.[addr] != null) row.h24_price_change_percentage = att.h24_price_change_percentage[addr];
    if (att.total_reserve_in_usd?.[addr] != null) row.total_reserve_in_usd = att.total_reserve_in_usd[addr];
    rows.push(row);
  }
  return rows;
}

export function normalizeOhlcv(res: Ohlcv): Row[] {
  const list = res.data?.attributes?.ohlcv_list ?? [];
  const baseSymbol = res.meta?.base?.symbol;
  const quoteSymbol = res.meta?.quote?.symbol;
  return list.map(([timestamp, open, high, low, close, volume]) => ({
    timestamp,
    open,
    high,
    low,
    close,
    volume,
    base_symbol: baseSymbol,
    quote_symbol: quoteSymbol,
  }));
}

export function normalizeTokenOhlcv(res: TokenOhlcv): Row[] {
  const list = res.data?.attributes?.ohlcv_list ?? [];
  const baseSymbol = res.meta?.base?.symbol;
  const quoteSymbol = res.meta?.quote?.symbol;
  return list.map(([timestamp, open, high, low, close, volume]) => ({
    timestamp,
    open,
    high,
    low,
    close,
    volume,
    base_symbol: baseSymbol,
    quote_symbol: quoteSymbol,
  }));
}

export function normalizeTrades(res: TradesResponse): Row[] {
  return (res.data ?? []).map((t) => ({
    block_number: t.attributes?.block_number,
    block_timestamp: t.attributes?.block_timestamp,
    tx_hash: t.attributes?.tx_hash,
    kind: t.attributes?.kind,
    volume_in_usd: t.attributes?.volume_in_usd,
    price_from_in_usd: t.attributes?.price_from_in_usd,
    from_token_amount: t.attributes?.from_token_amount,
    to_token_amount: t.attributes?.to_token_amount,
  }));
}

export function normalizeTokenTrades(res: TokenTradesResponse): Row[] {
  return (res.data ?? []).map((t) => ({
    block_number: t.attributes?.block_number,
    block_timestamp: t.attributes?.block_timestamp,
    tx_hash: t.attributes?.tx_hash,
    kind: t.attributes?.kind,
    volume_in_usd: t.attributes?.volume_in_usd,
    price_from_in_usd: t.attributes?.price_from_in_usd,
    from_token_amount: t.attributes?.from_token_amount,
    to_token_amount: t.attributes?.to_token_amount,
  }));
}

export function normalizeTokenInfo(res: TokenInfo): Row {
  const a = res.data?.attributes;
  return {
    id: res.data?.id,
    address: a?.address,
    name: a?.name,
    symbol: a?.symbol,
    image_url: a?.image_url,
    coingecko_coin_id: a?.coingecko_coin_id,
    websites: a?.websites,
    description: a?.description,
    twitter_handle: a?.twitter_handle,
    discord_url: a?.discord_url,
    telegram_handle: a?.telegram_handle,
    farcaster_url: a?.farcaster_url,
    zora_url: a?.zora_url,
    gt_score: a?.gt_score,
  };
}

export function normalizePoolTokensInfo(res: PoolTokensInfo): Row[] {
  return (res.data ?? []).map((item) => {
    const a = item.attributes;
    return {
      id: item.id,
      address: a?.address,
      name: a?.name,
      symbol: a?.symbol,
      image_url: a?.image_url,
      coingecko_coin_id: a?.coingecko_coin_id,
      description: a?.description,
      gt_score: a?.gt_score,
    };
  });
}

export function normalizeTokenInfoRecentlyUpdated(res: TokenInfoRecentlyUpdated): Row[] {
  return (res.data ?? []).map((item) => ({
    id: item.id,
    address: item.attributes?.address,
    name: item.attributes?.name,
    symbol: item.attributes?.symbol,
    metadata_updated_at: item.attributes?.metadata_updated_at,
  }));
}

export function normalizeTokenHolders(res: TokenHoldersResponse): Row[] {
  const holders = res.data?.attributes?.holders ?? [];
  return holders.map((h) => {
    const row: Row = {
      rank: h.rank,
      address: h.address,
      label: h.label,
      amount: h.amount,
      percentage: h.percentage,
      value: h.value,
    };
    if (h.average_buy_price_usd != null) row.average_buy_price_usd = h.average_buy_price_usd;
    if (h.total_buy_count != null) row.total_buy_count = h.total_buy_count;
    if (h.total_sell_count != null) row.total_sell_count = h.total_sell_count;
    if (h.unrealized_pnl_usd != null) row.unrealized_pnl_usd = h.unrealized_pnl_usd;
    if (h.unrealized_pnl_percentage != null) row.unrealized_pnl_percentage = h.unrealized_pnl_percentage;
    if (h.realized_pnl_usd != null) row.realized_pnl_usd = h.realized_pnl_usd;
    if (h.realized_pnl_percentage != null) row.realized_pnl_percentage = h.realized_pnl_percentage;
    if (h.explorer_url != null) row.explorer_url = h.explorer_url;
    return row;
  });
}

export function normalizeTokenTraders(res: TokenTradersResponse): Row[] {
  const traders = res.data?.attributes?.traders ?? [];
  return traders.map((t) => ({
    address: t.address,
    name: t.name,
    label: t.label,
    type: t.type,
    realized_pnl_usd: t.realized_pnl_usd,
    unrealized_pnl_usd: t.unrealized_pnl_usd,
    token_balance: t.token_balance,
    average_buy_price_usd: t.average_buy_price_usd,
    average_sell_price_usd: t.average_sell_price_usd,
    total_buy_count: t.total_buy_count,
    total_sell_count: t.total_sell_count,
    total_buy_token_amount: t.total_buy_token_amount,
    total_sell_token_amount: t.total_sell_token_amount,
    total_buy_usd: t.total_buy_usd,
    total_sell_usd: t.total_sell_usd,
    explorer_url: t.explorer_url,
  }));
}

export function normalizeTokenHoldersChart(res: TokenHoldersChartResponse): Row[] {
  const holders = res.holders ?? [];
  return holders.map(([timestamp, count]) => ({ timestamp, count }));
}

export function normalizeCategories(res: CategoriesListResponse): Row[] {
  return (res.data ?? []).map((item) => ({
    id: item.id,
    name: item.attributes?.name ?? (item as { name?: string }).name,
  }));
}
