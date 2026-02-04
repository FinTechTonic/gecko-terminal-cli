/** Simple token price response */
export interface SimpleTokenPrice {
  data: {
    id: string;
    type: string;
    attributes: {
      token_prices: Record<string, string>;
      market_cap_usd?: Record<string, string>;
      h24_volume_usd?: Record<string, string>;
      h24_price_change_percentage?: Record<string, string>;
      total_reserve_in_usd?: Record<string, string>;
    };
  };
}
