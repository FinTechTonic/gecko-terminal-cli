# GeckoTerminal API Updates Inventory

Comprehensive inventory of new returns, methods, and breaking changes for the GeckoTerminal DEX API (based on CoinGecko changelog through February 2026).

---

## 1. NEW ENDPOINTS (Not Currently Implemented)

### 1.1 Token OHLCV by Token Address
- **Endpoint**: `GET /networks/{network}/tokens/{token_address}/ohlcv/{timeframe}`
- **CLI Command Needed**: `token-ohlcv <network> <tokenAddress> <timeframe>`
- **New Types**: `TokenOhlcv`, `TokenOhlcvTimeframe`
- **Options**:
  - `aggregate`: number (day: 1; hour: 1|4|12; minute: 1|5|15; second: 1|15|30)
  - `before_timestamp`: number
  - `limit`: number (max 1000)
  - `currency`: 'usd' | 'token'
  - `include_empty_intervals`: boolean
- **Notes**: Returns OHLCV data for a token based on its most liquid pool

### 1.2 Token Trades by Token Address
- **Endpoint**: `GET /networks/{network}/tokens/{token_address}/trades`
- **CLI Command Needed**: `token-trades <network> <tokenAddress>`
- **New Types**: `TokenTradesResponse`, `TokenTradesOptions`
- **Options**:
  - `trade_volume_in_usd_greater_than`: number
- **Notes**: Retrieves last 300 trades across different pools for a token

### 1.3 Top Token Holders by Token Address
- **Endpoint**: `GET /networks/{network}/tokens/{token_address}/holders`
- **CLI Command Needed**: `token-holders <network> <tokenAddress>`
- **New Types**: `TokenHoldersResponse`, `TokenHolder`
- **Options**:
  - `holders`: number (default 10, max 50 - 40 for Solana)
  - `include_pnl_details`: boolean (NEW February 2026)
- **Response Fields** (when `include_pnl_details=true`):
  - `average_buy_price_usd`: string | null
  - `total_buy_count`: number | null
  - `total_sell_count`: number | null
  - `unrealized_pnl_usd`: string | null
  - `unrealized_pnl_percentage`: string | null
  - `realized_pnl_usd`: string | null
  - `realized_pnl_percentage`: string | null
  - `explorer_url`: string

### 1.4 Top Token Traders by Token Address
- **Endpoint**: `GET /networks/{network}/tokens/{token_address}/traders`
- **CLI Command Needed**: `token-traders <network> <tokenAddress>`
- **New Types**: `TokenTradersResponse`, `TokenTrader`
- **Response Fields**:
  - `address`: string
  - `name`: string | null
  - `label`: string | null
  - `type`: string
  - `realized_pnl_usd`: string
  - `unrealized_pnl_usd`: string
  - `token_balance`: string
  - `average_buy_price_usd`: string
  - `average_sell_price_usd`: string
  - `total_buy_count`: number
  - `total_sell_count`: number
  - `total_buy_token_amount`: string
  - `total_sell_token_amount`: string
  - `total_buy_usd`: string
  - `total_sell_usd`: string
  - `explorer_url`: string

### 1.5 Historical Token Holders Chart
- **Endpoint**: `GET /networks/{network}/tokens/{token_address}/holders/chart`
- **CLI Command Needed**: `token-holders-chart <network> <tokenAddress>`
- **New Types**: `TokenHoldersChartResponse`
- **Options**:
  - `days`: number
  - `from`: timestamp
  - `to`: timestamp
- **Notes**: Historical holder count data

### 1.6 Pools Megafilter
- **Endpoint**: `GET /onchain/pools/megafilter` (note: different base path)
- **CLI Command Needed**: `pools-megafilter`
- **New Types**: `MegafilterOptions`, `MegafilterResponse`
- **Options**:
  - `page`: number
  - `networks`: string (comma-separated network IDs)
  - `dexes`: string (comma-separated DEX IDs)
  - `sort`: MegafilterSort
  - `min_volume_usd`: number
  - `min_liquidity_usd`: number
  - `min_tx_count`: number
  - `max_fdv_usd`: number
  - `min_fdv_usd`: number
  - `include_gt_community_data`: boolean
  - `checks`: string (e.g., 'no_honeypot')
  - `include_unknown_honeypot_tokens`: boolean
  - `price_change_percentage_min`: number
  - `price_change_percentage_max`: number
  - `price_change_percentage_duration`: '5m' | '1h' | '6h' | '24h'
- **New Sort Options**:
  - `h6_trending`
  - `pool_created_at_desc`
  - `m5_price_change_percentage_desc`
  - `h1_price_change_percentage_desc`
  - `h6_price_change_percentage_desc`
  - `h24_price_change_percentage_desc`
  - `m5_price_change_percentage_asc` (NEW February 2026)
  - `h1_price_change_percentage_asc` (NEW February 2026)
  - `h6_price_change_percentage_asc` (NEW February 2026)
  - `h24_price_change_percentage_asc` (NEW February 2026)
  - `fdv_usd_asc`
  - `fdv_usd_desc`
  - `reserve_in_usd_asc`
  - `reserve_in_usd_desc`
  - `price_asc` (NEW February 2026)
  - `price_desc` (NEW February 2026)
  - `h24_tx_count_asc` (NEW February 2026)
  - `h24_volume_usd_asc` (NEW February 2026)

### 1.7 Categories List
- **Endpoint**: `GET /categories/list`
- **CLI Command Needed**: `categories`
- **New Types**: `CategoriesListResponse`
- **Notes**: Returns all categories supported on GeckoTerminal (e.g., 'Pump Fun', 'Animal')

### 1.8 Pools by Category ID
- **Endpoint**: `GET /categories/{category_id}/pools`
- **CLI Command Needed**: `pools-by-category <categoryId>`
- **New Types**: `PoolsByCategoryOptions`
- **Options**:
  - `page`: number
  - `include`: string
  - `include_gt_community_data`: boolean

### 1.9 Trending Search Pools
- **Endpoint**: `GET /search/trending_pools`
- **CLI Command Needed**: `pools-trending-search`
- **New Types**: `TrendingSearchPoolsOptions`
- **Options**:
  - `pools`: number (default 4, max 10)
  - `include`: string (e.g., 'base_token')

---

## 2. NEW PARAMETERS FOR EXISTING ENDPOINTS

### 2.1 Pool OHLCV (`ohlcv` command)
**Current**: Supports `day`, `hour`, `minute`
**New**: Add `second` timeframe support
- **New Aggregate Options**: `1`, `15`, `30` (for second timeframe)

### 2.2 Simple Token Price (`price` command)
**Current Options**:
- `include_market_cap`
- `mcap_fdv_fallback`
- `include_24hr_vol`
- `include_24hr_price_change`
- `include_total_reserve_in_usd`
- `include_inactive_source`

**No new options** - already up to date.

### 2.3 Token Info (`token-info` command)
**New Response Fields to Add**:
- `farcaster_url`: string | null (NEW November 2025)
- `zora_url`: string | null (NEW November 2025)

### 2.4 Trades (`trades` command)
Already supports `token` parameter (added January 2025).

### 2.5 Top Pools by Token (`token-pools` command)
Already supports `include_inactive_source`.

### 2.6 Pool Detail (`pool` command)
Already supports `include_volume_breakdown` and `include_composition`.

---

## 3. NEW RESPONSE FIELDS (Type Updates Needed)

### 3.1 Pool Resource (`PoolResource` in `src/types/pools.ts`)
**Current Fields**: Already has price_change_percentage, transactions, volume_usd

**Verify These Fields Exist**:
- `price_change_percentage.m15`: string (added March 2025)
- `price_change_percentage.m30`: string (added March 2025)
- `transactions.h6`: { buys, sells, buyers, sellers } (added March 2025)
- `volume_usd.m15`: string (added March 2025)
- `volume_usd.m30`: string (added March 2025)
- `sentiment_vote_positive_percentage`: number (added November 2025)
- `sentiment_vote_negative_percentage`: number (added November 2025)
- `community_sus_report`: number (added November 2025)

### 3.2 Pool Details (`PoolDetails` in `src/types/pools.ts`)
**Verify These Fields Exist**:
- `pool_name`: string (added May 2025)
- `pool_fee_percentage`: string (added May 2025)

### 3.3 Token Info (`TokenInfo` in `src/types/tokens.ts`)
**Current Fields**: Already has gt_score, gt_score_details, mint_authority, freeze_authority, is_honeypot, categories, gt_category_ids, holders

**Add Missing Fields**:
- `farcaster_url`: string | null
- `zora_url`: string | null

### 3.4 Trades (`TradeResource` in `src/types/trades.ts`)
**Verify All Fields Exist** - Current implementation appears complete.

### 3.5 Simple Token Price (`SimpleTokenPrice` in `src/types/simple.ts`)
**Current Fields**: Already has market_cap_usd, h24_volume_usd, h24_price_change_percentage, total_reserve_in_usd

**Status**: Up to date.

---

## 4. ENHANCEMENTS TO EXISTING ENDPOINTS

### 4.1 Multi-Address Limit Increase
- **Current**: 30 addresses per request
- **New**: 50 addresses per request (paid plans only)
- **Files to Update**:
  - `src/api/pools.ts`: `getPoolsMulti()` - change slice from 30 to 50
  - `src/api/tokens.ts`: `getTokensMulti()` - change slice from 30 to 50
  - `src/api/simple.ts`: `getTokenPrice()` - change slice from 30 to 50
  - `src/cli/index.ts`: Update chunk size in `price` command

### 4.2 OHLCV Second Timeframe Support
- **Update File**: `src/types/ohlcv.ts`
- **Change**: `OhlcvTimeframe` type to include `'second'`
- **Update File**: `src/api/ohlcv.ts`
- **Change**: Add second aggregates (1, 15, 30) to comments/docs

### 4.3 Extended Historical OHLCV Data
- **New Behavior**: Access data from September 2021 to present (paid plans)
- **Implementation**: Already supported via `before_timestamp` parameter

### 4.4 Token OHLCV Fix
- **Note**: Endpoint now correctly returns data for the requested token (not base token)
- **Implementation**: No CLI changes needed - behavior fix on API side

---

## 5. BREAKING CHANGES & DEPRECATIONS

### 5.1 Ticker Trust Score Deprecation (March 2026)
- **Effective**: March 3, 2026
- **Change**: `trust_score` field will return `null` instead of 'green'/'yellow'/'red'
- **Affected Endpoints**: CoinGecko endpoints (not GeckoTerminal DEX API)
- **CLI Impact**: None - this affects CoinGecko API, not GeckoTerminal API

### 5.2 Starknet Address Format Update (January 2026)
- **Effective**: February 10, 2026
- **Change**: Starknet addresses now padded to 66 characters (0x0...)
- **Impact**: Users doing string comparisons on Starknet addresses need to normalize
- **CLI Impact**: Document this for users; no code changes needed

### 5.3 Rehypothecated Tokens Market Cap Rank (February 2026)
- **Effective**: February 4, 2026
- **Change**: `market_cap_rank` returns `null` for rehypothecated tokens
- **New Field**: `market_cap_rank_with_rehypothecated`
- **CLI Impact**: None - affects CoinGecko endpoints, not GeckoTerminal

### 5.4 Twitter Followers Removal (April 2025)
- **Effective**: May 15, 2025
- **Change**: `twitter_followers` field removed from community_data
- **CLI Impact**: None - affects CoinGecko endpoints, not GeckoTerminal

### 5.5 Normalized Volume BTC Removal (May 2025)
- **Effective**: June 16, 2025
- **Change**: `trade_volume_24h_btc_normalized` field removed
- **CLI Impact**: None - affects CoinGecko exchange endpoints

### 5.6 Category Removals (January 2025)
- **Effective**: February 12, 2025
- **Removed Categories**: us-election-2020, governance, cryptocurrency, etc. (17 total)
- **CLI Impact**: None - affects CoinGecko endpoints

---

## 6. LAUNCHPAD DATA SUPPORT

### 6.1 Launchpad Details in Pool Responses
**Field**: `launchpad_details` (already in `PoolDetails` as `unknown`)

**Update Type Definition**:
```typescript
interface LaunchpadDetails {
  graduation_percentage: number;
  completed: boolean;
  completed_at: string | null;
  migrated_destination_pool_address: string | null;
}
```

**Affected Endpoints** (already implemented):
- `pool` command
- `pools-multi` command

**New Supported Launchpads** (September 2025):
- Pump.fun (solana/pump-fun)
- Meteora DBC (solana/meteora-dbc)
- Raydium Launchpad (solana/raydium-launchlab)
- Boop.fun (solana/boop-fun)
- Virtuals (base/virtuals-base)

---

## 7. WEBSOCKET ENHANCEMENTS (Not Applicable to REST CLI)

The following WebSocket improvements are noted but not applicable to this REST API CLI:
- 15-minute, 12-hour, and daily intervals for OnchainOHLCV (January 2025)
- Quote token amount field (`toq`) in OnchainTrade (January 2025)
- WebSocket available for paid plans (October 2024)

---

## 8. IMPLEMENTATION PRIORITY

### HIGH PRIORITY (Core Functionality)
1. **Token OHLCV Endpoint** - Frequently requested feature
2. **Token Trades Endpoint** - Frequently requested feature
3. **Top Token Holders** - Popular analytics feature
4. **Top Token Traders** - Popular analytics feature
5. **Megafilter Endpoint** - Powerful filtering capability
6. **Address Limit Increase** (30 → 50) - Performance improvement

### MEDIUM PRIORITY (Enhanced Functionality)
7. **Categories List** - Discovery feature
8. **Pools by Category** - Discovery feature
9. **Token Holders Chart** - Historical data
10. **Trending Search Pools** - Discovery feature

### LOW PRIORITY (Minor Updates)
11. **New Social URLs** (Farcaster, Zora) - Metadata addition
12. **Second Timeframe in OHLCV** - Granularity enhancement
13. **New Sort Options** - Various new sort parameters for existing endpoints

### DOCUMENTATION ONLY (No Code Changes)
14. **Starknet Address Format** - User guidance needed
15. **All CoinGecko-only changes** - Breaking changes that don't affect this DEX CLI

---

## 9. FILES REQUIRING UPDATES

### Type Definition Files
- `src/types/pools.ts` - Add new pool fields, update launchpad_details type
- `src/types/tokens.ts` - Add farcaster_url, zora_url to TokenInfo
- `src/types/ohlcv.ts` - Add 'second' to timeframe
- `src/types/simple.ts` - Verify all fields present
- `src/types/trades.ts` - Verify all fields present
- `src/types/index.ts` - Export new types

### New Type Definition Files (Create)
- `src/types/token-ohlcv.ts` - Token OHLCV types
- `src/types/token-holders.ts` - Token holders types
- `src/types/token-traders.ts` - Token traders types
- `src/types/token-trades.ts` - Token trades types
- `src/types/categories.ts` - Categories types
- `src/types/megafilter.ts` - Megafilter types

### API Function Files
- `src/api/ohlcv.ts` - Add `getTokenOhlcv()` function
- `src/api/trades.ts` - Add `getTokenTrades()` function
- `src/api/tokens.ts` - Add `getTokenHolders()`, `getTokenTraders()`, `getTokenHoldersChart()`
- `src/api/pools.ts` - Add `getMegafilterPools()`, `getCategories()`, `getPoolsByCategory()`
- `src/api/simple.ts` - Update address limit comment

### CLI Command File
- `src/cli/index.ts` - Add new commands for all new endpoints

### Normalizer File
- `src/frames/normalize.ts` - Add normalizers for new response types

---

## 10. SUMMARY OF CHANGES COUNT

| Category | Count |
|----------|-------|
| New Endpoints | 9 |
| New CLI Commands | 9 |
| New Type Definitions | 6 files + updates |
| New API Functions | 7+ |
| New Sort Options | 8+ |
| New Response Fields | 15+ |
| Breaking Changes | 6 (mostly CoinGecko-only) |
| Address Limit Updates | 4 locations |

---

*Document generated from CoinGecko API Changelog analysis*
*Last updated: February 27, 2026*
