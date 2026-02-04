import { describe, it, expect } from "vitest";
import {
  normalizeNetworksList,
  normalizeDexesList,
  normalizeSimpleTokenPrice,
  normalizeOhlcv,
  normalizeTrades,
} from "./normalize.js";
import type { NetworksList } from "../types/networks.js";
import type { DexesList } from "../types/dexes.js";
import type { SimpleTokenPrice } from "../types/simple.js";
import type { Ohlcv } from "../types/ohlcv.js";
import type { TradesResponse } from "../types/trades.js";

describe("normalize", () => {
  it("normalizeNetworksList", () => {
    const res: NetworksList = {
      data: [
        { id: "eth", type: "network", attributes: { name: "Ethereum", coingecko_asset_platform_id: "ethereum" } },
      ],
    };
    const rows = normalizeNetworksList(res);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({ id: "eth", name: "Ethereum", coingecko_asset_platform_id: "ethereum" });
  });

  it("normalizeDexesList", () => {
    const res: DexesList = {
      data: [
        { id: "uniswap_v2", type: "dex", attributes: { name: "Uniswap V2" } },
      ],
    };
    const rows = normalizeDexesList(res);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({ id: "uniswap_v2", name: "Uniswap V2" });
  });

  it("normalizeSimpleTokenPrice", () => {
    const res: SimpleTokenPrice = {
      data: {
        id: "1",
        type: "simple_token_price",
        attributes: {
          token_prices: { "0xabc": "1.5" },
          market_cap_usd: { "0xabc": "1000000" },
        },
      },
    };
    const rows = normalizeSimpleTokenPrice(res);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ address: "0xabc", price_usd: "1.5", market_cap_usd: "1000000" });
  });

  it("normalizeOhlcv", () => {
    const res: Ohlcv = {
      data: {
        id: "1",
        type: "ohlcv",
        attributes: {
          ohlcv_list: [[1712534400, 100, 110, 95, 105, 1000]],
        },
      },
      meta: { base: { symbol: "WETH" }, quote: { symbol: "USDT" } },
    };
    const rows = normalizeOhlcv(res);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({
      timestamp: 1712534400,
      open: 100,
      high: 110,
      low: 95,
      close: 105,
      volume: 1000,
      base_symbol: "WETH",
      quote_symbol: "USDT",
    });
  });

  it("normalizeTrades", () => {
    const res: TradesResponse = {
      data: [
        {
          id: "1",
          type: "trade",
          attributes: {
            block_number: 123,
            tx_hash: "0xdef",
            kind: "buy",
            volume_in_usd: "1000",
          },
        },
      ],
    };
    const rows = normalizeTrades(res);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ block_number: 123, kind: "buy", volume_in_usd: "1000" });
  });
});
