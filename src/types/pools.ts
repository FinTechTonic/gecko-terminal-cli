/** Pool list item (pool_resource) */
export interface PoolResource {
  id: string;
  type: string;
  attributes: {
    name?: string;
    address?: string;
    base_token_price_usd?: string | null;
    base_token_price_native_currency?: string | null;
    quote_token_price_usd?: string | null;
    quote_token_price_native_currency?: string | null;
    base_token_price_quote_token?: string | null;
    quote_token_price_base_token?: string | null;
    pool_created_at?: string | null;
    fdv_usd?: string | null;
    market_cap_usd?: string | null;
    price_change_percentage?: Record<string, string>;
    transactions?: Record<string, { buys: number; sells: number; buyers: number; sellers: number }>;
    volume_usd?: Record<string, string>;
    reserve_in_usd?: string | null;
    sentiment_vote_positive_percentage?: number;
    sentiment_vote_negative_percentage?: number;
    community_sus_report?: number;
  };
  relationships?: {
    base_token?: { data: { id: string; type: string } };
    quote_token?: { data: { id: string; type: string } };
    dex?: { data: { id: string; type: string } };
  };
}

/** Pool detail (pool_details) — single pool with extra fields */
export interface PoolDetails {
  id: string;
  type: string;
  attributes: PoolResource["attributes"] & {
    pool_name?: string;
    pool_fee_percentage?: string | null;
    base_token_balance?: string | null;
    base_token_liquidity_usd?: string | null;
    quote_token_balance?: string | null;
    quote_token_liquidity_usd?: string | null;
    net_buy_volume_usd?: Record<string, string>;
    buy_volume_usd?: Record<string, string>;
    sell_volume_usd?: Record<string, string>;
    locked_liquidity_percentage?: string | null;
    launchpad_details?: {
      graduation_percentage: number;
      completed: boolean;
      completed_at: string | null;
      migrated_destination_pool_address: string | null;
    } | null;
  };
  relationships?: PoolResource["relationships"];
}

/** Included token/dex in pool responses */
export interface PoolIncludedItem {
  id: string;
  type: string;
  attributes: {
    address?: string;
    name?: string;
    symbol?: string | null;
    decimals?: number | null;
    image_url?: string | null;
    coingecko_coin_id?: string | null;
  };
}

export interface PoolsIncluded extends Array<PoolIncludedItem> {}

/** List response: data[] + included */
export interface Pool {
  data: PoolResource[];
  included?: PoolIncludedItem[];
}

export interface SinglePoolDetail {
  data: PoolDetails;
  included?: PoolIncludedItem[];
}

export interface MultiPoolDetails {
  data: PoolDetails[];
  included?: PoolIncludedItem[];
}
