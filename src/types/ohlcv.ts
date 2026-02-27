/** OHLCV response: list of [timestamp, o, h, l, c, v] */
export interface Ohlcv {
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

export type OhlcvTimeframe = "day" | "hour" | "minute" | "second";
