import type { GeckoClient } from "../client.js";
import type {
  TokenDetail,
  MultiTokenDetail,
  TokenInfo,
  PoolTokensInfo,
  TokenInfoRecentlyUpdated,
} from "../types/tokens.js";
import type { Pool } from "../types/pools.js";
import type {
  TokenHoldersResponse,
  GetTokenHoldersOptions,
  TokenHoldersChartResponse,
  GetTokenHoldersChartOptions,
} from "../types/token-holders.js";
import type { TokenTradersResponse } from "../types/token-traders.js";

export type TokenPoolsSort =
  | "h24_volume_usd_desc"
  | "h24_tx_count_desc"
  | "h24_volume_usd_liquidity_desc";

export interface GetTokenOptions {
  include?: "top_pools";
  include_composition?: boolean;
  include_inactive_source?: boolean;
}

export interface GetTokensMultiOptions extends GetTokenOptions {}

export interface GetTopPoolsByTokenOptions {
  include?: string;
  include_inactive_source?: boolean;
  page?: number;
  sort?: TokenPoolsSort;
}

export interface GetPoolTokensInfoOptions {
  include?: "pool";
}

export interface GetTokensInfoRecentlyUpdatedOptions {
  include?: "network";
  network?: string;
}

export async function getToken(
  client: GeckoClient,
  network: string,
  address: string,
  options: GetTokenOptions = {}
): Promise<TokenDetail> {
  const { include, include_composition, include_inactive_source } = options;
  return client.request<TokenDetail>(
    `/networks/${network}/tokens/${address}`,
    {
      ...(include && { include }),
      ...(include_composition != null && {
        include_composition: String(include_composition),
      }),
      ...(include_inactive_source != null && {
        include_inactive_source: String(include_inactive_source),
      }),
    }
  );
}

export async function getTokensMulti(
  client: GeckoClient,
  network: string,
  addresses: string[],
  options: GetTokensMultiOptions = {}
): Promise<MultiTokenDetail> {
  const addressesStr = addresses.slice(0, 50).join(",");
  const { include, include_composition, include_inactive_source } = options;
  return client.request<MultiTokenDetail>(
    `/networks/${network}/tokens/multi/${addressesStr}`,
    {
      ...(include && { include }),
      ...(include_composition != null && {
        include_composition: String(include_composition),
      }),
      ...(include_inactive_source != null && {
        include_inactive_source: String(include_inactive_source),
      }),
    }
  );
}

export async function getTopPoolsByToken(
  client: GeckoClient,
  network: string,
  tokenAddress: string,
  options: GetTopPoolsByTokenOptions = {}
): Promise<Pool> {
  const { include, include_inactive_source, page, sort } = options;
  return client.request<Pool>(
    `/networks/${network}/tokens/${tokenAddress}/pools`,
    {
      ...(include && { include }),
      ...(include_inactive_source != null && {
        include_inactive_source: String(include_inactive_source),
      }),
      ...(page != null && { page: String(page) }),
      ...(sort && { sort }),
    }
  );
}

export async function getTokenInfo(
  client: GeckoClient,
  network: string,
  address: string
): Promise<TokenInfo> {
  return client.request<TokenInfo>(
    `/networks/${network}/tokens/${address}/info`
  );
}

export async function getPoolTokensInfo(
  client: GeckoClient,
  network: string,
  poolAddress: string,
  options: GetPoolTokensInfoOptions = {}
): Promise<PoolTokensInfo> {
  const { include } = options;
  return client.request<PoolTokensInfo>(
    `/networks/${network}/pools/${poolAddress}/info`,
    { ...(include && { include }) }
  );
}

export async function getTokensInfoRecentlyUpdated(
  client: GeckoClient,
  options: GetTokensInfoRecentlyUpdatedOptions = {}
): Promise<TokenInfoRecentlyUpdated> {
  const { include, network } = options;
  return client.request<TokenInfoRecentlyUpdated>(
    "/tokens/info_recently_updated",
    {
      ...(include && { include }),
      ...(network && { network }),
    }
  );
}

export async function getTokenHolders(
  client: GeckoClient,
  network: string,
  tokenAddress: string,
  options: GetTokenHoldersOptions = {}
): Promise<TokenHoldersResponse> {
  const { holders, include_pnl_details } = options;
  return client.request<TokenHoldersResponse>(
    `/networks/${network}/tokens/${tokenAddress}/holders`,
    {
      ...(holders != null && { holders: String(holders) }),
      ...(include_pnl_details != null && {
        include_pnl_details: String(include_pnl_details),
      }),
    }
  );
}

export async function getTokenTraders(
  client: GeckoClient,
  network: string,
  tokenAddress: string
): Promise<TokenTradersResponse> {
  return client.request<TokenTradersResponse>(
    `/networks/${network}/tokens/${tokenAddress}/traders`
  );
}

export async function getTokenHoldersChart(
  client: GeckoClient,
  network: string,
  tokenAddress: string,
  options: GetTokenHoldersChartOptions = {}
): Promise<TokenHoldersChartResponse> {
  const { days, from, to } = options;
  return client.request<TokenHoldersChartResponse>(
    `/networks/${network}/tokens/${tokenAddress}/holders/chart`,
    {
      ...(days != null && { days: String(days) }),
      ...(from != null && { from: String(from) }),
      ...(to != null && { to: String(to) }),
    }
  );
}
