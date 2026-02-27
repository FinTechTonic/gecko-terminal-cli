/** Token OHLCV response: same structure as pool OHLCV */
export interface TokenOhlcv {
  data: {
    id: string;
    type: string;
    attributes: {
      ohlcv_list: Array<[number, number, number, number, number, number]>;
    };
  };
  meta?: {
    base?: { address?: string; name?: string; symbol?: string; coingecko_coin_id?: string | null };
    quote?: { address?: string; name?: string; symbol?: string; coingecko_coin_id?: string | null };
  };
}

export type TokenOhlcvTimeframe = "day" | "hour" | "minute" | "second";

export interface GetTokenOhlcvOptions {
  /** day: 1; hour: 1|4|12; minute: 1|5|15; second: 1|15|30 */
  aggregate?: number;
  /** Return OHLCV before this timestamp (seconds since epoch) */
  before_timestamp?: number;
  /** Max 1000 */
  limit?: number;
  currency?: "usd" | "token";
  include_empty_intervals?: boolean;
}
