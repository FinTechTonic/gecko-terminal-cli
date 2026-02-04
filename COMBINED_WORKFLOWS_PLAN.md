# GeckoTerminal CLI — Combined Workflows & Batch Operations Plan

**Purpose:** Use combinations of existing CLI commands (and programmatic API) to produce richer datasets, batch exports, and repeatable workflows. All outputs as **data frames** (table/JSON/CSV) with optional save to configurable file location (`-f`, `--output-dir`, `GECKO_OUTPUT_DIR`).

**Verified functioning commands (tested):**

| Command | Status | Notes |
|---------|--------|--------|
| `networks` | OK | CSV/JSON/table, `-f` works |
| `dexes <network>` | OK | |
| `pool <network> <address>` | OK | |
| `pools-multi <network> <addr...>` | OK | Max 30 |
| `pools-top <network>` | OK | |
| `pools-by-dex <network> <dex>` | OK | |
| `pools-trending [network]` | OK | |
| `pools-new [network]` | OK | |
| `pools-search <query>` | OK | |
| `token <network> <address>` | OK | |
| `tokens-multi <network> <addr...>` | OK | Max 30 |
| `token-pools <network> <tokenAddress>` | OK | |
| `token-info <network> <address>` | OK | |
| `pool-info <network> <poolAddress>` | OK | |
| `tokens-recent [network]` | OK | |
| `price <network> <addr...>` | OK | Max 30 |
| `ohlcv <network> <poolAddress> <timeframe>` | OK | day \| hour \| minute |
| `trades <network> <poolAddress>` | OK | |
| `-f, --output-file`, `--output-dir` | OK | Creates dirs, respects `GECKO_OUTPUT_DIR` |

### Built-in batch / multi-resource CLI commands (no scripts)

| Command | Description |
|---------|-------------|
| `pools-trending [networks...]` | No args: all networks. One arg: that network. Multiple args: fetch each, add `network` column, merge. Rate-limited. |
| `pools-new [networks...]` | Same pattern as pools-trending. |
| `dexes-multi <networks...>` | DEXes for each network; merged output with `network` column. Rate-limited. |
| `price <network> [addr...] --from-file <path>` | Addresses from args (or from file, one per line). Auto-chunked (30/call), rate-limited, merged output. |

See **README § Batch and multi-network workflows** for usage. No shell or PowerShell scripts required.

---

## Project W2 — Node.js workflow runner (programmatic)

A small runner that chains API calls and merges/writes data frames.

### Activity W2.1 — Workflow definitions and runner core

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W2.1.1 | **src/workflows/types.ts** | Define `WorkflowStep` { id, type: 'networks' \| 'dexes' \| 'pools-top' \| ... }, params (network?, address?, ...), outputKey?: string }; `WorkflowDef` { steps: WorkflowStep[], outputDir?: string }; `WorkflowContext` { client, outputs: Record<string, Row[] \| Row> } |
| W2.1.2 | **src/workflows/runner.ts** | Export `runWorkflow(def: WorkflowDef): Promise<WorkflowContext>`; loop steps; switch on step.type, call appropriate API (getNetworks, getDexes, getTopPoolsByNetwork, ...); normalize result; assign to context.outputs[step.outputKey ?? step.id]; return context |
| W2.1.3 | **src/workflows/runner.ts** (cont.) | For steps that depend on previous (e.g. "for each network get dexes"), support step.inputFrom: outputKey, iterate over that output and run step per item; merge results into one array under outputKey |
| W2.1.4 | **src/workflows/runner.ts** (cont.) | Optional: step.saveToFile?: string (path under outputDir); after step, if set, call toCsv(normalized) and writeFile |

### Activity W2.2 — Predefined workflow definitions

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W2.2.1 | **src/workflows/presets.ts** | Export `workflowNetworksAndDexes`: step1 networks → outputKey 'networks'; step2 type 'dexes', inputFrom 'networks', param network from row.id, outputKey 'dexes', merge arrays |
| W2.2.2 | **src/workflows/presets.ts** | Export `workflowTrendingPoolsPerNetwork`: step1 networks (limit 5); step2 pools-trending per network from step1, outputKey 'trending_pools' |
| W2.2.3 | **src/workflows/presets.ts** | Export `workflowTopPoolsAndOhlcv`: input network + pool addresses; step1 pools-multi → outputKey 'pools'; step2 for each pool get ohlcv day limit 7, outputKey 'ohlcv', merge rows with pool address column |
| W2.2.4 | **src/workflows/presets.ts** | Export `workflowTokenPricesBatch`: input network + addresses (chunk 30); step getTokenPrice per chunk; merge normalizeSimpleTokenPrice results into one array |

### Activity W2.3 — CLI entry for workflows

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W2.3.1 | **src/cli/workflows.ts** (or in index) | Command `workflow <name>` with names: networks-dexes, trending-per-network, top-pools-ohlcv, batch-prices; optional `--output-dir`, `--network`, `--addresses` (comma-separated) where needed |
| W2.3.2 | **src/cli/index.ts** | Register `workflow` command; pass client and options; run runWorkflow(preset); print or save each output key (toTable/toCsv/toJson and/or -f) |

---

## Project W3 — Composite CLI commands (single command = multiple API calls)

New CLI commands that internally call several APIs and return one combined data frame.

### Activity W3.1 — Pool detail + OHLCV + trades

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W3.1.1 | **src/api/combined.ts** | Export `getPoolWithOhlcvAndTrades(client, network, poolAddress, ohlcvLimit?, timeframe?)`: call getPool, getPoolOhlcv, getPoolTrades; return { pool: SinglePoolDetail, ohlcv: Ohlcv, trades: TradesResponse } |
| W3.1.2 | **src/frames/normalize.ts** | Export `normalizePoolWithOhlcvAndTrades(combined)`: return one Row per pool with embedded or flattened ohlcv/trades; or return { poolRow, ohlcvRows, tradeRows } for multi-frame output |
| W3.1.3 | **src/cli/index.ts** | Command `pool-full <network> <address>`: call getPoolWithOhlcvAndTrades; output option: single JSON with pool+ohlcv+trades, or three tables (pool, ohlcv, trades); support `-f` with prefix (e.g. out/pool-full → pool.json, ohlcv.csv, trades.csv) |

### Activity W3.2 — Token + top pools + price

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W3.2.1 | **src/api/combined.ts** | Export `getTokenWithPoolsAndPrice(client, network, tokenAddress)`: getToken(include top_pools), getTokenPrice([address]); return { token, price } (pools already in token) |
| W3.2.2 | **src/cli/index.ts** | Command `token-full <network> <address>`: call getTokenWithPoolsAndPrice; normalize token + price into one row or two frames; output table/json/csv and `-f` |

### Activity W3.3 — Multi-network summary

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W3.3.1 | **src/api/combined.ts** | Export `getNetworksWithDexCounts(client, networkIds?: string[])`: getNetworks; for each network getDexes (page 1); return list of { networkId, networkName, dexCount }; respect rate limit (delay between dexes calls) |
| W3.3.2 | **src/frames/normalize.ts** | Export `normalizeNetworksWithDexCounts(result)`: Row[] with id, name, dex_count |
| W3.3.3 | **src/cli/index.ts** | Command `networks-summary [network...]`: optional list of networks (default first 10 from getNetworks); output table/csv/json with network id, name, dex_count; `-f` supported |

---

## Project W4 — Data frame merge and join helpers

Utilities to merge/join two data frames (e.g. pools + prices) in process.

### Activity W4.1 — Merge utilities

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W4.1.1 | **src/frames/merge.ts** | Export `mergeLeft(rowsA: Row[], rowsB: Row[], keyA: string, keyB: string, keysFromB: string[])`: for each row in A, find row in B where rowA[keyA] === rowB[keyB]; add keysFromB columns to row; return new Row[] |
| W4.1.2 | **src/frames/merge.ts** | Export `concatFrames(rowsArray: Row[][]): Row[]`: concatenate arrays; ensure consistent columns (union of all keys, fill missing with undefined) |
| W4.1.3 | **src/frames/merge.ts** | Export `selectColumns(rows: Row[], columns: string[]): Row[]`: return rows with only those keys; drop others |
| W4.1.4 | **src/index.ts** | Re-export mergeLeft, concatFrames, selectColumns from frames/merge |

### Activity W4.2 — Example: pools + token prices

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W4.2.1 | **examples/pools-with-prices.js** | Example script: getTopPoolsByNetwork('eth'); extract base/quote token addresses from included or relationships; getTokenPrice(eth, uniqueAddresses); mergeLeft(poolRows, priceRows, 'base_address', 'address', ['price_usd']); write merged CSV; document in README or docs |

---

## Project W5 — Testing and documentation for workflows

| # | File-level task | Line-level subtasks |
|---|-----------------|---------------------|
| W5.1.1 | **src/workflows/runner.test.ts** | Test runWorkflow with a single-step workflow (e.g. networks only); assert context.outputs.networks length > 0 |
| W5.1.2 | **src/api/combined.test.ts** | Test getPoolWithOhlcvAndTrades with mock client; test getTokenWithPoolsAndPrice |
| W5.1.3 | **README** | User-facing doc: what are combined workflows; list composite commands (pool-full, token-full, networks-summary); list workflow names (workflow trending-per-network); list script examples (scripts/*.sh, scripts/*.ps1); rate limit reminder |
| W5.1.4 | **README.md** | Add section "Combined workflows and batch export" with link to COMBINED_WORKFLOWS.md and one example (e.g. gecko workflow trending-per-network --output-dir ./export) |

---

## Execution order (suggested)

1. **W1** — Scripts and docs (no code change to package; optional repo scripts).
2. **W4** — Merge helpers (used by W2/W3 and examples).
3. **W2** — Workflow runner and presets; then CLI workflow command.
4. **W3** — Composite API and CLI commands (pool-full, token-full, networks-summary).
5. **W5** — Tests and final documentation.

---

## Quick reference: command combinations for more information

| Goal | Combination | Output |
|------|-------------|--------|
| All dexes per network | `networks` → for each row run `dexes <id>` | One CSV per network or merged |
| Trending pools on N networks | `pools-trending eth`; `pools-trending bsc`; … | CSV per network |
| Pool + chart + trades | `pool` + `ohlcv` + `trades` (same pool) | pool-full (composite) |
| Token + price + top pools | `token` (include top_pools) + `price` | token-full (composite) |
| Price many tokens | Chunk addresses (30); `price <net> <chunk>` | Merged CSV |
| Network summary | `networks` + for each `dexes` (count) | networks-summary (composite) |
| Top pools then OHLCV | `pools-top` → take address column → for each `ohlcv` | Workflow or script |
