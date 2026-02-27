import type { GeckoClient } from "../client.js";
import type { Ohlcv, OhlcvTimeframe } from "../types/ohlcv.js";
import type { TokenOhlcv } from "../types/token-ohlcv.js";
import type { GetTokenOhlcvOptions } from "../types/token-ohlcv.js";

export type OhlcvCurrency = "usd" | "token";

export interface GetPoolOhlcvOptions {
  /** day: 1; hour: 1|4|12; minute: 1|5|15; second: 1|15|30 */
  aggregate?: number;
  /** Return OHLCV before this timestamp (seconds since epoch) */
  before_timestamp?: number;
  /** Max 1000 */
  limit?: number;
  currency?: OhlcvCurrency;
  include_empty_intervals?: boolean;
  /** 'base' | 'quote' | token address */
  token?: string;
}

export async function getPoolOhlcv(
  client: GeckoClient,
  network: string,
  poolAddress: string,
  timeframe: OhlcvTimeframe,
  options: GetPoolOhlcvOptions = {}
): Promise<Ohlcv> {
  const {
    aggregate,
    before_timestamp,
    limit,
    currency,
    include_empty_intervals,
    token,
  } = options;
  return client.request<Ohlcv>(
    `/networks/${network}/pools/${poolAddress}/ohlcv/${timeframe}`,
    {
      ...(aggregate != null && { aggregate: String(aggregate) }),
      ...(before_timestamp != null && {
        before_timestamp: String(before_timestamp),
      }),
      ...(limit != null && { limit: String(limit) }),
      ...(currency && { currency }),
      ...(include_empty_intervals != null && {
        include_empty_intervals: String(include_empty_intervals),
      }),
      ...(token && { token }),
    }
  );
}

export async function getTokenOhlcv(
  client: GeckoClient,
  network: string,
  tokenAddress: string,
  timeframe: OhlcvTimeframe,
  options: GetTokenOhlcvOptions = {}
): Promise<TokenOhlcv> {
  const {
    aggregate,
    before_timestamp,
    limit,
    currency,
    include_empty_intervals,
  } = options;
  return client.request<TokenOhlcv>(
    `/networks/${network}/tokens/${tokenAddress}/ohlcv/${timeframe}`,
    {
      ...(aggregate != null && { aggregate: String(aggregate) }),
      ...(before_timestamp != null && {
        before_timestamp: String(before_timestamp),
      }),
      ...(limit != null && { limit: String(limit) }),
      ...(currency && { currency }),
      ...(include_empty_intervals != null && {
        include_empty_intervals: String(include_empty_intervals),
      }),
    }
  );
}
