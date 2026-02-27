import type { GeckoClient } from "../client.js";
import type { SimpleTokenPrice } from "../types/simple.js";

export interface GetTokenPriceOptions {
  include_market_cap?: boolean;
  mcap_fdv_fallback?: boolean;
  include_24hr_vol?: boolean;
  include_24hr_price_change?: boolean;
  include_total_reserve_in_usd?: boolean;
  include_inactive_source?: boolean;
}

export async function getTokenPrice(
  client: GeckoClient,
  network: string,
  addresses: string[],
  options: GetTokenPriceOptions = {}
): Promise<SimpleTokenPrice> {
  const addressesStr = addresses.slice(0, 50).join(",");
  const {
    include_market_cap,
    mcap_fdv_fallback,
    include_24hr_vol,
    include_24hr_price_change,
    include_total_reserve_in_usd,
    include_inactive_source,
  } = options;
  return client.request<SimpleTokenPrice>(
    `/simple/networks/${network}/token_price/${addressesStr}`,
    {
      ...(include_market_cap != null && {
        include_market_cap: String(include_market_cap),
      }),
      ...(mcap_fdv_fallback != null && {
        mcap_fdv_fallback: String(mcap_fdv_fallback),
      }),
      ...(include_24hr_vol != null && {
        include_24hr_vol: String(include_24hr_vol),
      }),
      ...(include_24hr_price_change != null && {
        include_24hr_price_change: String(include_24hr_price_change),
      }),
      ...(include_total_reserve_in_usd != null && {
        include_total_reserve_in_usd: String(include_total_reserve_in_usd),
      }),
      ...(include_inactive_source != null && {
        include_inactive_source: String(include_inactive_source),
      }),
    }
  );
}
