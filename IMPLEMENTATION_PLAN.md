# GeckoTerminal DEX API — Complete Implementation Plan

**Goal:** npm CLI package in TypeScript that wraps [GeckoTerminal API v2](https://api.geckoterminal.com/api/v2), exposes all endpoints, and returns **usable data frames** (tabular JSON, CSV, and optional in-memory DataFrame).

**Base URL:** `https://api.geckoterminal.com/api/v2`  
**Version header:** `Accept: application/json;version=20230203`  
**Rate limit:** ~10 calls/minute (public); respect caching (1 min).

---

## Prioritized implementation checklist

| Priority | Task | Status |
|----------|------|--------|
| P1 | Bootstrap & client (config, client, errors) | Done |
| P2a | Types — pools, tokens, simple, ohlcv, trades | Done |
| P2b | API — pools.ts (all 9 pool endpoints) | Done |
| P2c | API — tokens.ts, simple.ts, ohlcv.ts, trades.ts | Done |
| P3 | Frames — all normalizers | Done |
| P4 | CLI — wire all commands | Done |
| P5 | DX — validate.ts, index exports, README/examples | Done |
| P6 | Tests & release prep | Done |
| W1–W5 | Combined workflows & batch (script + runner + composite CLI) | See [COMBINED_WORKFLOWS_PLAN.md](./COMBINED_WORKFLOWS_PLAN.md) |

---

## Project 1 — Project bootstrap and core client

### Activity 1.1 — Package and build setup

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 1.1.1 | **package.json** | Add `name`, `version`, `description`, `bin.gecko` / `bin.gecko-terminal`, `main`, `types`, `exports`; dependencies: `commander`, `chalk`, `node-fetch` (or native fetch), `zod`; devDependencies: `typescript`, `@types/node`, `tsup` or `tsc`; scripts: `build`, `dev`, `start`, `test`, `lint` |
| 1.1.2 | **tsconfig.json** | Set `target: "ES2022"`, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `strict: true`, `outDir: "dist"`, `rootDir: "src"`, `declaration: true` |
| 1.1.3 | **.gitignore** | Ignore `dist/`, `node_modules/`, `*.log`, `.env`, `coverage/` |
| 1.1.4 | **.npmignore** (optional) | Exclude `src/`, `*.test.ts`, `IMPLEMENTATION_PLAN.md` from publish |

### Activity 1.2 — HTTP client and config

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 1.2.1 | **src/config.ts** | Export `BASE_URL = "https://api.geckoterminal.com/api/v2"`; `API_VERSION = "20230203"`; `DEFAULT_HEADERS` with Accept version; optional `RATE_LIMIT_CALLS`, `RATE_LIMIT_WINDOW_MS`; read `GECKO_API_BASE_URL` from env for override |
| 1.2.2 | **src/client.ts** | Create `GeckoClient` class; constructor accepts optional baseURL and headers; method `request<T>(path: string, params?: Record<string, string \| number \| boolean>)` that builds URL, sets Accept header, uses fetch; return typed `Promise<T>`; throw on non-2xx with parsed error body |
| 1.2.3 | **src/client.ts** (cont.) | Add simple in-memory rate limiter: track last N request timestamps, sleep or reject if over 10/min; optional retry with backoff for 429/5xx (e.g. 1 retry after 60s) |
| 1.2.4 | **src/errors.ts** | Define `GeckoApiError` extending Error with `status`, `title`, optional `body`; export helper `throwOnError(response, body)` used from client |

---

## Project 2 — API client methods (all endpoints)

### Activity 2.1 — Networks and Dexes

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 2.1.1 | **src/api/networks.ts** | Export `getNetworks(client, options?)`; options: `page?: number` (max 10); call `GET /networks`; return raw API response type `NetworksList` |
| 2.1.2 | **src/api/dexes.ts** | Export `getDexes(client, network, options?)`; options: `page?: number`; call `GET /networks/{network}/dexes`; return `DexesList` |

### Activity 2.2 — Pools (all pool endpoints)

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 2.2.1 | **src/api/pools.ts** | `getPool(client, network, address, options?)` — GET pool by address; options: `include?`, `include_volume_breakdown?`, `include_composition?`; return `SinglePoolDetail` |
| 2.2.2 | **src/api/pools.ts** | `getPoolsMulti(client, network, addresses, options?)` — addresses comma-separated (max 30); same include options; return `MultiPoolDetails` |
| 2.2.3 | **src/api/pools.ts** | `getTopPoolsByNetwork(client, network, options?)` — options: `include?`, `include_gt_community_data?`, `page?`, `sort?: "h24_volume_usd_desc" \| "h24_tx_count_desc"`; return `Pool` (list) |
| 2.2.4 | **src/api/pools.ts** | `getTopPoolsByDex(client, network, dex, options?)` — same options as 2.2.3; return `Pool` |
| 2.2.5 | **src/api/pools.ts** | `getTrendingPools(client, options?)` — global; options: `include?`, `include_gt_community_data?`, `page?`, `duration?: "5m" \| "1h" \| "6h" \| "24h"`; return `Pool` |
| 2.2.6 | **src/api/pools.ts** | `getTrendingPoolsByNetwork(client, network, options?)` — same options as 2.2.5; return `Pool` |
| 2.2.7 | **src/api/pools.ts** | `getNewPools(client, options?)` — global; options: `include?`, `include_gt_community_data?`, `page?`; return `Pool` |
| 2.2.8 | **src/api/pools.ts** | `getNewPoolsByNetwork(client, network, options?)` — same; return `Pool` |
| 2.2.9 | **src/api/pools.ts** | `searchPools(client, query, options?)` — options: `network?`, `include?`, `page?`; return `Pool` |

### Activity 2.3 — Tokens

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 2.3.1 | **src/api/tokens.ts** | `getToken(client, network, address, options?)` — options: `include?: "top_pools"`, `include_composition?`, `include_inactive_source?`; return `TokenDetail` |
| 2.3.2 | **src/api/tokens.ts** | `getTokensMulti(client, network, addresses, options?)` — up to 30 addresses; same include options; return `MultiTokenDetail` |
| 2.3.3 | **src/api/tokens.ts** | `getTopPoolsByToken(client, network, tokenAddress, options?)` — options: `include?`, `include_inactive_source?`, `page?`, `sort?: "h24_volume_usd_desc" \| "h24_tx_count_desc" \| "h24_volume_usd_liquidity_desc"`; return `Pool` |
| 2.3.4 | **src/api/tokens.ts** | `getTokenInfo(client, network, address)` — GET token metadata (name, symbol, image, socials, etc.); return `TokenInfo` |
| 2.3.5 | **src/api/tokens.ts** | `getPoolTokensInfo(client, network, poolAddress, options?)` — options: `include?: "pool"`; return `PoolTokensInfo` |
| 2.3.6 | **src/api/tokens.ts** | `getTokensInfoRecentlyUpdated(client, options?)` — options: `include?: "network"`, `network?`; return `TokenInfoRecentlyUpdated` |

### Activity 2.4 — Simple (prices)

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 2.4.1 | **src/api/simple.ts** | `getTokenPrice(client, network, addresses, options?)` — addresses comma-separated (max 30); options: `include_market_cap?`, `mcap_fdv_fallback?`, `include_24hr_vol?`, `include_24hr_price_change?`, `include_total_reserve_in_usd?`, `include_inactive_source?`; return `SimpleTokenPrice` |

### Activity 2.5 — OHLCV and Trades

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 2.5.1 | **src/api/ohlcv.ts** | `getPoolOhlcv(client, network, poolAddress, timeframe, options?)` — timeframe: `"day" \| "hour" \| "minute"`; options: `aggregate?` (1 for day; 1,4,12 for hour; 1,5,15 for minute), `before_timestamp?`, `limit?` (max 1000), `currency?: "usd" \| "token"`, `include_empty_intervals?`, `token?: "base" \| "quote" \| <address>`; return `Ohlcv` |
| 2.5.2 | **src/api/trades.ts** | `getPoolTrades(client, network, poolAddress, options?)` — options: `trade_volume_in_usd_greater_than?`, `token?: "base" \| "quote" \| <address>`; return `Trade` (array in response) |

### Activity 2.6 — Types (schemas)

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 2.6.1 | **src/types/index.ts** | Re-export all types from `networks`, `dexes`, `pools`, `tokens`, `simple`, `ohlcv`, `trades`, `errors` |
| 2.6.2 | **src/types/networks.ts** | Define `NetworkResource`, `NetworksList` (data array of network id, type, attributes: name, coingecko_asset_platform_id) |
| 2.6.3 | **src/types/dexes.ts** | Define `DexResource`, `DexesList` (data array of dex id, type, attributes: name) |
| 2.6.4 | **src/types/pools.ts** | Define `PoolResource`, `PoolDetails`, `Pool` (data + included), `SinglePoolDetail`, `MultiPoolDetails`, `PoolsIncluded` (token/dex includes); align with Swagger pool_resource, pool_details, relationships |
| 2.6.5 | **src/types/tokens.ts** | Define `Token`, `TokenDetail`, `MultiTokenDetail`, `TokenInfo`, `PoolTokensInfo`, `TokenInfoRecentlyUpdated`; attributes per Swagger (address, name, symbol, decimals, image_url, price_usd, fdv_usd, volume_usd, etc.) |
| 2.6.6 | **src/types/simple.ts** | Define `SimpleTokenPrice` (data.attributes: token_prices, market_cap_usd?, h24_volume_usd?, h24_price_change_percentage?, total_reserve_in_usd?) |
| 2.6.7 | **src/types/ohlcv.ts** | Define `Ohlcv` (data.attributes.ohlcv_list: array of [timestamp, o, h, l, c, v]; meta.base, meta.quote) |
| 2.6.8 | **src/types/trades.ts** | Define `Trade` resource (block_number, tx_hash, kind, volume_in_usd, etc.); response wrapper with data array |
| 2.6.9 | **src/types/errors.ts** | Define `ErrorsObject` (errors: { status, title }[]) |

---

## Project 3 — Data frame layer (usable output)

### Activity 3.1 — Normalizers (API → flat rows)

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 3.1.1 | **src/frames/normalize.ts** | Export `normalizeNetworksList(res): Row[]` — one row per network: id, name, coingecko_asset_platform_id |
| 3.1.2 | **src/frames/normalize.ts** | Export `normalizeDexesList(res): Row[]` — one row per dex: id, name |
| 3.1.3 | **src/frames/normalize.ts** | Export `normalizePoolsList(res): Row[]` — flatten pool list: pool id, address, name, reserve_in_usd, volume_usd.h24, base/quote symbol from included, dex id; handle included tokens/dex |
| 3.1.4 | **src/frames/normalize.ts** | Export `normalizePoolDetail(res): Row` (single) and `normalizeMultiPoolDetails(res): Row[]` — same flat schema with extra fields (pool_fee_percentage, base_token_balance, etc.) |
| 3.1.5 | **src/frames/normalize.ts** | Export `normalizeTokenDetail(res): Row`, `normalizeMultiTokenDetail(res): Row[]` — address, name, symbol, price_usd, fdv_usd, market_cap_usd, volume_usd.h24 |
| 3.1.6 | **src/frames/normalize.ts** | Export `normalizeSimpleTokenPrice(res): Row[]` — one row per token address: address, price_usd, market_cap_usd?, h24_volume_usd?, h24_price_change_percentage?, total_reserve_in_usd? |
| 3.1.7 | **src/frames/normalize.ts** | Export `normalizeOhlcv(res): Row[]` — one row per candle: timestamp, open, high, low, close, volume; add base/quote symbol from meta |
| 3.1.8 | **src/frames/normalize.ts** | Export `normalizeTrades(res): Row[]` — one row per trade: block_number, tx_hash, kind, volume_in_usd, price_from_in_usd, block_timestamp, etc. |
| 3.1.9 | **src/frames/normalize.ts** | Export `normalizeTokenInfo(res): Row`, `normalizePoolTokensInfo(res): Row[]` for token/pool info metadata |

### Activity 3.2 — Output formats

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 3.2.1 | **src/frames/output.ts** | Export `toTable(rows: Row[], columns?: string[]): string` — ASCII table with column widths; columns default to Object.keys(rows[0]) if rows.length; handle empty rows |
| 3.2.2 | **src/frames/output.ts** | Export `toJson(rows: Row[]): string` — JSON.stringify with indentation when not TTY or when --pretty |
| 3.2.3 | **src/frames/output.ts** | Export `toCsv(rows: Row[]): string` — header row + escape commas/quotes in values; consistent column order from first row |
| 3.2.4 | **src/frames/output.ts** | Export `toDataFrame(rows: Row[])` — return object `{ columns: string[], rows: Row[] }` for programmatic use (or optional dependency `dataframe-js` / custom type); document as “data frame” in README |

### Activity 3.3 — Frame type

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 3.3.1 | **src/frames/types.ts** | Define `Row = Record<string, unknown>`, `DataFrame = { columns: string[]; rows: Row[] }`; optional `InMemoryDataFrame` interface if using a library |

---

## Project 4 — CLI (commands for every feature)

### Activity 4.1 — CLI entry and global options

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 4.1.1 | **src/cli/index.ts** | Parse with Commander; create `GeckoClient` from env; global options: `--output, -o (json \| table \| csv)`, `--pretty` (for JSON), `--raw` (skip normalizer, output API response as JSON) |
| 4.1.2 | **src/cli/index.ts** | If `--output table` (default when TTY), use `toTable`; if `json`, use `toJson`; if `csv`, use `toCsv`; if `--raw`, print API response only |
| 4.1.3 | **src/cli/index.ts** | Handle process exit: on error print to stderr and exit(1); on success print to stdout |

### Activity 4.2 — Commands: networks and dexes

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 4.2.1 | **src/cli/networks.ts** | Command `networks`; option `--page`; call `getNetworks`; normalize → output frame |
| 4.2.2 | **src/cli/dexes.ts** | Command `dexes <network>`; option `--page`; call `getDexes`; normalize → output frame |

### Activity 4.3 — Commands: pools

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 4.3.1 | **src/cli/pools.ts** | Command `pool <network> <address>`; options: `--include`, `--volume-breakdown`, `--composition`; get pool → normalize → output |
| 4.3.2 | **src/cli/pools.ts** | Command `pools-multi <network> <addresses...>`; addresses as rest args (max 30); same include options; normalize multi → output |
| 4.3.3 | **src/cli/pools.ts** | Command `pools-top <network>`; options: `--include`, `--gt-community`, `--page`, `--sort`; get top pools by network → normalize → output |
| 4.3.4 | **src/cli/pools.ts** | Command `pools-by-dex <network> <dex>`; same options as 4.3.3; get top pools by dex → output |
| 4.3.5 | **src/cli/pools.ts** | Command `pools-trending [network]`; if network omitted, global trending; options: `--include`, `--gt-community`, `--page`, `--duration`; normalize → output |
| 4.3.6 | **src/cli/pools.ts** | Command `pools-new [network]`; optional network; options: `--include`, `--gt-community`, `--page`; normalize → output |
| 4.3.7 | **src/cli/pools.ts** | Command `pools-search <query>`; options: `--network`, `--include`, `--page`; normalize → output |

### Activity 4.4 — Commands: tokens

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 4.4.1 | **src/cli/tokens.ts** | Command `token <network> <address>`; options: `--include top_pools`, `--composition`, `--inactive`; get token → normalize → output |
| 4.4.2 | **src/cli/tokens.ts** | Command `tokens-multi <network> <addresses...>`; up to 30; same options; normalize multi → output |
| 4.4.3 | **src/cli/tokens.ts** | Command `token-pools <network> <tokenAddress>`; options: `--include`, `--inactive`, `--page`, `--sort`; get top pools by token → normalize pools → output |
| 4.4.4 | **src/cli/tokens.ts** | Command `token-info <network> <address>`; get token info (metadata) → normalize → output |
| 4.4.5 | **src/cli/tokens.ts** | Command `pool-info <network> <poolAddress>`; option `--include pool`; get pool tokens info → normalize → output |
| 4.4.6 | **src/cli/tokens.ts** | Command `tokens-recent [network]`; options: `--include network`, `--network`; get recently updated token info → normalize → output |

### Activity 4.5 — Commands: simple and OHLCV/trades

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 4.5.1 | **src/cli/simple.ts** | Command `price <network> <addresses...>`; options: `--market-cap`, `--mcap-fdv-fallback`, `--24hr-vol`, `--24hr-change`, `--total-reserve`, `--inactive`; normalize simple token price → output |
| 4.5.2 | **src/cli/ohlcv.ts** | Command `ohlcv <network> <poolAddress> <timeframe>`; timeframe: day \| hour \| minute; options: `--aggregate`, `--before`, `--limit`, `--currency`, `--empty-intervals`, `--token`; normalize OHLCV → output |
| 4.5.3 | **src/cli/trades.ts** | Command `trades <network> <poolAddress>`; options: `--volume-greater-than`, `--token`; normalize trades → output |

### Activity 4.6 — CLI wiring

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 4.6.1 | **src/cli/index.ts** | Register all subcommands (networks, dexes, pool, pools-multi, pools-top, pools-by-dex, pools-trending, pools-new, pools-search, token, tokens-multi, token-pools, token-info, pool-info, tokens-recent, price, ohlcv, trades); pass shared client and output options to each handler |
| 4.6.2 | **src/cli/index.ts** | Add `--version` and `help`; set `allowExcessArguments(false)` where appropriate; validate required args (e.g. network, address) and show usage on error |

---

## Project 5 — Programmatic API and DX

### Activity 5.1 — Public API surface

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 5.1.1 | **src/index.ts** | Export `GeckoClient`, `createClient(baseURL?, headers?)`; export all api methods (getNetworks, getDexes, getPool, …) and all normalizers; export `toTable`, `toJson`, `toCsv`, `DataFrame` type |
| 5.1.2 | **src/index.ts** | Export types: `NetworksList`, `DexesList`, `Pool`, `SinglePoolDetail`, `TokenDetail`, `SimpleTokenPrice`, `Ohlcv`, `Trade`, etc. |
| 5.1.3 | **bin/cli.js** (or dist) | Shebang `#!/usr/bin/env node`; require/import compiled `src/cli/index.js` and run; ensure package.json `bin` points to this file |

### Activity 5.2 — Documentation and examples

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 5.2.1 | **README.md** | Title, description, install (`npm i -g gecko-terminal-api` or npx); list all CLI commands with one-line description; document `--output`, `--raw`, `--pretty`; document env: `GECKO_API_BASE_URL`; link to GeckoTerminal API docs; example: `gecko pools-trending eth -o csv` |
| 5.2.2 | **README.md** | Section “Programmatic use”: create client, call e.g. `getPool(client, 'eth', address)`, then `normalizePoolDetail(res)` and `toCsv(rows)` or use returned data frame |
| 5.2.3 | **examples/trending-pools.js** | Example script: create client, get trending pools for eth, normalize, print table (or CSV) |
| 5.2.4 | **examples/ohlcv-candles.js** | Example: get OHLCV for a pool (day, limit 30), normalize, output as JSON or table |

### Activity 5.3 — Validation and robustness

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 5.3.1 | **src/validate.ts** | Export `validateNetwork(id: string)`, `validateAddress(addr: string)` (0x or base58), `validateTimeframe(t: string)`, `validateDuration(d: string)`; use in CLI and optionally in client |
| 5.3.2 | **src/client.ts** | On response, parse JSON safely; if body is errors_object, throw GeckoApiError with status and title from first error |

---

## Project 6 — Testing and release

### Activity 6.1 — Unit tests

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 6.1.1 | **src/__tests__/normalize.test.ts** | Test each normalizer with fixture JSON (e.g. one pool, one networks list, one OHLCV response); assert row count and presence of key columns |
| 6.1.2 | **src/__tests__/output.test.ts** | Test `toCsv` with special chars and commas; test `toTable` with empty rows and single row; test `toJson` shape |
| 6.1.3 | **src/__tests__/client.test.ts** | Mock fetch; test that request URL and Accept header are correct; test throw on 404/400 with error body |
| 6.1.4 | **src/__tests__/validate.test.ts** | Test validateNetwork, validateAddress, validateTimeframe for valid/invalid inputs |

### Activity 6.2 — Integration and CLI tests

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 6.2.1 | **src/__tests__/cli.test.ts** | Run CLI with `--help`; run `networks --output json` and assert valid JSON and presence of "data"; run `price eth <weth_address> --output csv` and assert CSV header and one row (optional, skip if no key) |
| 6.2.2 | **vitest.config.ts** or **jest.config.js** | Configure test runner; set up path aliases if used |

### Activity 6.3 — Release and publish

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| 6.3.1 | **package.json** | Add `files: ["dist", "README.md"]`; set `engines.node: ">=18"`; add `repository`, `keywords` (geckoterminal, dex, api, cli), `license` |
| 6.3.2 | **CHANGELOG.md** | Initial version entry; document all commands and output formats |
| 6.3.3 | **npm publish** | Run `npm run build`; `npm pack` and verify contents; publish (manual or CI) |

---

## Summary: File and folder structure

```
gecko-terminal-api/
├── package.json
├── tsconfig.json
├── IMPLEMENTATION_PLAN.md
├── README.md
├── CHANGELOG.md
├── .gitignore
├── bin/
│   └── cli.js              # or cli.cjs, entry for bin
├── src/
│   ├── index.ts            # public API + re-exports
│   ├── config.ts
│   ├── client.ts
│   ├── errors.ts
│   ├── validate.ts
│   ├── api/
│   │   ├── networks.ts
│   │   ├── dexes.ts
│   │   ├── pools.ts
│   │   ├── tokens.ts
│   │   ├── simple.ts
│   │   ├── ohlcv.ts
│   │   └── trades.ts
│   ├── types/
│   │   ├── index.ts
│   │   ├── networks.ts
│   │   ├── dexes.ts
│   │   ├── pools.ts
│   │   ├── tokens.ts
│   │   ├── simple.ts
│   │   ├── ohlcv.ts
│   │   ├── trades.ts
│   │   └── errors.ts
│   ├── frames/
│   │   ├── types.ts
│   │   ├── normalize.ts
│   │   └── output.ts
│   ├── cli/
│   │   ├── index.ts
│   │   ├── networks.ts
│   │   ├── dexes.ts
│   │   ├── pools.ts
│   │   ├── tokens.ts
│   │   ├── simple.ts
│   │   ├── ohlcv.ts
│   │   └── trades.ts
│   └── __tests__/
│       ├── normalize.test.ts
│       ├── output.test.ts
│       ├── client.test.ts
│       ├── validate.test.ts
│       └── cli.test.ts
├── examples/
│   ├── trending-pools.js
│   └── ohlcv-candles.js
└── fixtures/               # optional: sample API responses for tests
    ├── networks.json
    ├── pool.json
    └── ohlcv.json
```

---

## Endpoint → command quick reference

| Endpoint | CLI command |
|----------|-------------|
| GET /networks | `networks` |
| GET /networks/{n}/dexes | `dexes <network>` |
| GET /networks/{n}/pools/{addr} | `pool <network> <address>` |
| GET /networks/{n}/pools/multi/{addrs} | `pools-multi <network> <addr1> [addr2...]` |
| GET /networks/{n}/pools | `pools-top <network>` |
| GET /networks/{n}/dexes/{dex}/pools | `pools-by-dex <network> <dex>` |
| GET /networks/trending_pools | `pools-trending` |
| GET /networks/{n}/trending_pools | `pools-trending <network>` |
| GET /networks/new_pools | `pools-new` |
| GET /networks/{n}/new_pools | `pools-new <network>` |
| GET /search/pools | `pools-search <query>` |
| GET /networks/{n}/tokens/{addr} | `token <network> <address>` |
| GET /networks/{n}/tokens/multi/{addrs} | `tokens-multi <network> <addr1> [addr2...]` |
| GET /networks/{n}/tokens/{addr}/pools | `token-pools <network> <tokenAddress>` |
| GET /networks/{n}/tokens/{addr}/info | `token-info <network> <address>` |
| GET /networks/{n}/pools/{addr}/info | `pool-info <network> <poolAddress>` |
| GET /tokens/info_recently_updated | `tokens-recent [network]` |
| GET /simple/networks/{n}/token_price/{addrs} | `price <network> <addr1> [addr2...]` |
| GET /networks/{n}/pools/{addr}/ohlcv/{tf} | `ohlcv <network> <poolAddress> <timeframe>` |
| GET /networks/{n}/pools/{addr}/trades | `trades <network> <poolAddress>` |

---

## Execution order (suggested)

1. **Project 1** — Bootstrap and client (config, client, errors).
2. **Project 2** — Types first (2.6), then API modules (2.1–2.5).
3. **Project 3** — Normalizers and output (frames).
4. **Project 4** — CLI commands, one file per domain then wire in index.
5. **Project 5** — index exports, README, examples, validate.
6. **Project 6** — Tests, then release prep and publish.

This plan covers **all** GeckoTerminal v2 endpoints, **all** query parameters, **typed** responses, **data frame–style** output (table, JSON, CSV, and programmatic rows), and a **full CLI** for every feature.
