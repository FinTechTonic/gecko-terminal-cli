import type { GeckoClient } from "../client.js";
import type { TradesResponse } from "../types/trades.js";

export interface GetPoolTradesOptions {
  trade_volume_in_usd_greater_than?: number;
  /** 'base' | 'quote' | token address */
  token?: string;
}

export async function getPoolTrades(
  client: GeckoClient,
  network: string,
  poolAddress: string,
  options: GetPoolTradesOptions = {}
): Promise<TradesResponse> {
  const { trade_volume_in_usd_greater_than, token } = options;
  return client.request<TradesResponse>(
    `/networks/${network}/pools/${poolAddress}/trades`,
    {
      ...(trade_volume_in_usd_greater_than != null && {
        trade_volume_in_usd_greater_than: String(
          trade_volume_in_usd_greater_than
        ),
      }),
      ...(token && { token }),
    }
  );
}
