/** Top trader for a token */
export interface TokenTrader {
  address: string;
  name: string | null;
  label: string | null;
  type: string;
  realized_pnl_usd: string;
  unrealized_pnl_usd: string;
  token_balance: string;
  average_buy_price_usd: string;
  average_sell_price_usd: string;
  total_buy_count: number;
  total_sell_count: number;
  total_buy_token_amount: string;
  total_sell_token_amount: string;
  total_buy_usd: string;
  total_sell_usd: string;
  explorer_url: string;
}

/** Top traders response (JSON:API style with attributes.traders) */
export interface TokenTradersResponse {
  data: {
    id: string;
    type: string;
    attributes: {
      traders: TokenTrader[];
    };
  };
}
