import type { GeckoClient } from "../client.js";
import type {
  Pool,
  SinglePoolDetail,
  MultiPoolDetails,
} from "../types/pools.js";
import type {
  MegafilterOptions,
  MegafilterResponse,
} from "../types/megafilter.js";
import type {
  CategoriesListResponse,
  GetPoolsByCategoryOptions,
} from "../types/categories.js";

export interface GetPoolOptions {
  include?: string;
  include_volume_breakdown?: boolean;
  include_composition?: boolean;
}

export interface GetPoolsMultiOptions extends GetPoolOptions {
  /** Comma-separated addresses (max 50) */
}

export type PoolSort = "h24_volume_usd_desc" | "h24_tx_count_desc";
export type TrendingDuration = "5m" | "1h" | "6h" | "24h";

export interface GetTopPoolsOptions {
  include?: string;
  include_gt_community_data?: boolean;
  page?: number;
  sort?: PoolSort;
}

export interface GetTrendingPoolsOptions {
  include?: string;
  include_gt_community_data?: boolean;
  page?: number;
  duration?: TrendingDuration;
}

export interface GetNewPoolsOptions {
  include?: string;
  include_gt_community_data?: boolean;
  page?: number;
}

export interface SearchPoolsOptions {
  network?: string;
  include?: string;
  page?: number;
}

export async function getPool(
  client: GeckoClient,
  network: string,
  address: string,
  options: GetPoolOptions = {}
): Promise<SinglePoolDetail> {
  const { include, include_volume_breakdown, include_composition } = options;
  return client.request<SinglePoolDetail>(
    `/networks/${network}/pools/${address}`,
    {
      ...(include && { include }),
      ...(include_volume_breakdown != null && {
        include_volume_breakdown: String(include_volume_breakdown),
      }),
      ...(include_composition != null && {
        include_composition: String(include_composition),
      }),
    }
  );
}

export async function getPoolsMulti(
  client: GeckoClient,
  network: string,
  addresses: string[],
  options: GetPoolOptions = {}
): Promise<MultiPoolDetails> {
  const addressesStr = addresses.slice(0, 50).join(",");
  const { include, include_volume_breakdown, include_composition } = options;
  return client.request<MultiPoolDetails>(
    `/networks/${network}/pools/multi/${addressesStr}`,
    {
      ...(include && { include }),
      ...(include_volume_breakdown != null && {
        include_volume_breakdown: String(include_volume_breakdown),
      }),
      ...(include_composition != null && {
        include_composition: String(include_composition),
      }),
    }
  );
}

export async function getTopPoolsByNetwork(
  client: GeckoClient,
  network: string,
  options: GetTopPoolsOptions = {}
): Promise<Pool> {
  const { include, include_gt_community_data, page, sort } = options;
  return client.request<Pool>(`/networks/${network}/pools`, {
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(page != null && { page: String(page) }),
    ...(sort && { sort }),
  });
}

export async function getTopPoolsByDex(
  client: GeckoClient,
  network: string,
  dex: string,
  options: GetTopPoolsOptions = {}
): Promise<Pool> {
  const { include, include_gt_community_data, page, sort } = options;
  return client.request<Pool>(`/networks/${network}/dexes/${dex}/pools`, {
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(page != null && { page: String(page) }),
    ...(sort && { sort }),
  });
}

export async function getTrendingPools(
  client: GeckoClient,
  options: GetTrendingPoolsOptions = {}
): Promise<Pool> {
  const { include, include_gt_community_data, page, duration } = options;
  return client.request<Pool>("/networks/trending_pools", {
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(page != null && { page: String(page) }),
    ...(duration && { duration }),
  });
}

export async function getTrendingPoolsByNetwork(
  client: GeckoClient,
  network: string,
  options: GetTrendingPoolsOptions = {}
): Promise<Pool> {
  const { include, include_gt_community_data, page, duration } = options;
  return client.request<Pool>(`/networks/${network}/trending_pools`, {
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(page != null && { page: String(page) }),
    ...(duration && { duration }),
  });
}

export async function getNewPools(
  client: GeckoClient,
  options: GetNewPoolsOptions = {}
): Promise<Pool> {
  const { include, include_gt_community_data, page } = options;
  return client.request<Pool>("/networks/new_pools", {
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(page != null && { page: String(page) }),
  });
}

export async function getNewPoolsByNetwork(
  client: GeckoClient,
  network: string,
  options: GetNewPoolsOptions = {}
): Promise<Pool> {
  const { include, include_gt_community_data, page } = options;
  return client.request<Pool>(`/networks/${network}/new_pools`, {
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(page != null && { page: String(page) }),
  });
}

export async function searchPools(
  client: GeckoClient,
  query: string,
  options: SearchPoolsOptions = {}
): Promise<Pool> {
  const { network, include, page } = options;
  return client.request<Pool>("/search/pools", {
    query,
    ...(network && { network }),
    ...(include && { include }),
    ...(page != null && { page: String(page) }),
  });
}

export async function getMegafilterPools(
  client: GeckoClient,
  options: MegafilterOptions = {}
): Promise<MegafilterResponse> {
  const {
    page,
    networks,
    dexes,
    sort,
    min_volume_usd,
    min_liquidity_usd,
    min_tx_count,
    max_fdv_usd,
    min_fdv_usd,
    include_gt_community_data,
    checks,
    include_unknown_honeypot_tokens,
    price_change_percentage_min,
    price_change_percentage_max,
    price_change_percentage_duration,
    include,
  } = options;
  return client.request<MegafilterResponse>("/onchain/pools/megafilter", {
    ...(page != null && { page: String(page) }),
    ...(networks && { networks }),
    ...(dexes && { dexes }),
    ...(sort && { sort }),
    ...(min_volume_usd != null && {
      min_volume_usd: String(min_volume_usd),
    }),
    ...(min_liquidity_usd != null && {
      min_liquidity_usd: String(min_liquidity_usd),
    }),
    ...(min_tx_count != null && { min_tx_count: String(min_tx_count) }),
    ...(max_fdv_usd != null && { max_fdv_usd: String(max_fdv_usd) }),
    ...(min_fdv_usd != null && { min_fdv_usd: String(min_fdv_usd) }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
    ...(checks && { checks }),
    ...(include_unknown_honeypot_tokens != null && {
      include_unknown_honeypot_tokens: String(
        include_unknown_honeypot_tokens
      ),
    }),
    ...(price_change_percentage_min != null && {
      price_change_percentage_min: String(price_change_percentage_min),
    }),
    ...(price_change_percentage_max != null && {
      price_change_percentage_max: String(price_change_percentage_max),
    }),
    ...(price_change_percentage_duration && {
      price_change_percentage_duration,
    }),
    ...(include && { include }),
  });
}

export async function getCategories(
  client: GeckoClient
): Promise<CategoriesListResponse> {
  return client.request<CategoriesListResponse>("/categories/list");
}

export async function getPoolsByCategory(
  client: GeckoClient,
  categoryId: string,
  options: GetPoolsByCategoryOptions = {}
): Promise<Pool> {
  const { page, include, include_gt_community_data } = options;
  return client.request<Pool>(`/categories/${categoryId}/pools`, {
    ...(page != null && { page: String(page) }),
    ...(include && { include }),
    ...(include_gt_community_data != null && {
      include_gt_community_data: String(include_gt_community_data),
    }),
  });
}

export interface GetTrendingSearchPoolsOptions {
  /** Default 4, max 10 */
  pools?: number;
  include?: string;
}

export async function getTrendingSearchPools(
  client: GeckoClient,
  options: GetTrendingSearchPoolsOptions = {}
): Promise<Pool> {
  const { pools, include } = options;
  return client.request<Pool>("/search/trending_pools", {
    ...(pools != null && { pools: String(pools) }),
    ...(include && { include }),
  });
}
