import type { Pool } from "./pools.js";

/** Megafilter sort options (all supported values) */
export type MegafilterSort =
  | "h6_trending"
  | "pool_created_at_desc"
  | "m5_price_change_percentage_desc"
  | "h1_price_change_percentage_desc"
  | "h6_price_change_percentage_desc"
  | "h24_price_change_percentage_desc"
  | "m5_price_change_percentage_asc"
  | "h1_price_change_percentage_asc"
  | "h6_price_change_percentage_asc"
  | "h24_price_change_percentage_asc"
  | "fdv_usd_asc"
  | "fdv_usd_desc"
  | "reserve_in_usd_asc"
  | "reserve_in_usd_desc"
  | "price_asc"
  | "price_desc"
  | "h24_tx_count_asc"
  | "h24_volume_usd_asc"
  | "h24_volume_usd_desc"
  | "h24_tx_count_desc";

export type PriceChangeDuration = "5m" | "1h" | "6h" | "24h";

export interface MegafilterOptions {
  page?: number;
  /** Comma-separated network IDs */
  networks?: string;
  /** Comma-separated DEX IDs */
  dexes?: string;
  sort?: MegafilterSort;
  min_volume_usd?: number;
  min_liquidity_usd?: number;
  min_tx_count?: number;
  max_fdv_usd?: number;
  min_fdv_usd?: number;
  include_gt_community_data?: boolean;
  /** e.g. no_honeypot */
  checks?: string;
  include_unknown_honeypot_tokens?: boolean;
  price_change_percentage_min?: number;
  price_change_percentage_max?: number;
  price_change_percentage_duration?: PriceChangeDuration;
  include?: string;
}

/** Megafilter returns same Pool list shape */
export type MegafilterResponse = Pool;
