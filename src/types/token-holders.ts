/** Token holder (basic) */
export interface TokenHolder {
  rank: number;
  address: string;
  label: string | null;
  amount: string;
  percentage: string;
  value: string;
  average_buy_price_usd?: string | null;
  total_buy_count?: number | null;
  total_sell_count?: number | null;
  unrealized_pnl_usd?: string | null;
  unrealized_pnl_percentage?: string | null;
  realized_pnl_usd?: string | null;
  realized_pnl_percentage?: string | null;
  explorer_url?: string;
}

/** Top holders response (JSON:API style with attributes.holders) */
export interface TokenHoldersResponse {
  data: {
    id: string;
    type: string;
    attributes: {
      last_updated_at?: string;
      holders: TokenHolder[];
    };
  };
}

export interface GetTokenHoldersOptions {
  /** Default 10, max 50 (40 for Solana) */
  holders?: number;
  include_pnl_details?: boolean;
}

/** Historical holders chart: [timestamp_ms, count] */
export type TokenHoldersChartPoint = [number, number];

export interface TokenHoldersChartResponse {
  holders?: TokenHoldersChartPoint[];
  holding_value_in_usd?: TokenHoldersChartPoint[];
}

export interface GetTokenHoldersChartOptions {
  days?: number;
  from?: number;
  to?: number;
}
