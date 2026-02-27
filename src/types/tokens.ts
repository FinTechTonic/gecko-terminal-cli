/** Token (in token detail / list) */
export interface Token {
  id: string;
  type: string;
  attributes: {
    name?: string;
    address?: string;
    symbol?: string;
    decimals?: number;
    image_url?: string | null;
    total_supply?: string | null;
    normalized_total_supply?: string | null;
    coingecko_coin_id?: string | null;
    price_usd?: string | null;
    fdv_usd?: string | null;
    total_reserve_in_usd?: string | null;
    volume_usd?: Record<string, string> | null;
    market_cap_usd?: string | null;
  };
  relationships?: {
    top_pools?: { data: Array<{ id: string; type: string }> };
  };
}

export interface TokenDetail {
  data: Token;
  included?: unknown[];
}

export interface MultiTokenDetail {
  data: Token[];
  included?: unknown[];
}

/** Token info (metadata: name, symbol, image, socials, etc.) */
export interface TokenInfo {
  data: {
    id: string;
    type: string;
    attributes: {
      address?: string;
      name?: string;
      symbol?: string;
      image_url?: string | null;
      image?: { thumb?: string; small?: string; large?: string };
      coingecko_coin_id?: string | null;
      websites?: string[];
      description?: string | null;
      gt_score?: number | null;
      gt_score_details?: Record<string, unknown>;
      discord_url?: string | null;
      farcaster_url?: string | null;
      zora_url?: string | null;
      telegram_handle?: string | null;
      twitter_handle?: string | null;
      categories?: string[] | null;
      gt_categories_id?: string[] | null;
      holders?: Record<string, unknown>;
      mint_authority?: string | null;
      freeze_authority?: string | null;
      is_honeypot?: boolean | string;
    };
  };
}

export interface PoolTokensInfo {
  data: TokenInfo["data"][];
}

export interface TokenInfoRecentlyUpdated {
  data: Array<{
    id: string;
    type: string;
    attributes: TokenInfo["data"]["attributes"] & {
      metadata_updated_at?: string | null;
    };
    relationships?: { network?: { data: { id: string; type: string } } };
  }>;
}
