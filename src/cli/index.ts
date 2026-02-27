#!/usr/bin/env node

import { writeFile, mkdir, readFile } from "fs/promises";
import { join, dirname } from "path";
import { Command } from "commander";
import { createClient } from "../client.js";
import { getNetworks } from "../api/networks.js";
import { getDexes } from "../api/dexes.js";
import * as poolsApi from "../api/pools.js";
import * as tokensApi from "../api/tokens.js";
import { getTokenPrice } from "../api/simple.js";
import { getPoolOhlcv, getTokenOhlcv } from "../api/ohlcv.js";
import { getPoolTrades, getTokenTrades } from "../api/trades.js";
import * as normalize from "../frames/normalize.js";
import { toTable, toJson, toCsv } from "../frames/output.js";
import type { Row } from "../frames/types.js";

const program = new Command();

/** Delay between API calls when batching (respect ~10/min rate limit) */
const BATCH_DELAY_MS = 6500;
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function getOutputOpts() {
  const o = program.opts();
  const outputDir =
    (o.outputDir as string) ??
    (typeof process !== "undefined" && process.env?.GECKO_OUTPUT_DIR) ??
    undefined;
  return {
    format: (o.output as string) ?? "table",
    pretty: !!o.pretty,
    raw: !!o.raw,
    outputFile: o.outputFile as string | undefined,
    outputDir: outputDir as string | undefined,
  };
}

function resolveOutputPath(outputFile: string | undefined, outputDir: string | undefined): string | undefined {
  if (!outputFile) return undefined;
  if (outputDir) {
    return join(outputDir, outputFile);
  }
  return outputFile;
}

async function print(rows: Row[] | Row, rawBody: unknown): Promise<void> {
  const { format, pretty, raw, outputFile, outputDir } = getOutputOpts();
  let content: string;
  if (raw) {
    content = pretty ? JSON.stringify(rawBody, null, 2) : JSON.stringify(rawBody);
  } else {
    const arr = Array.isArray(rows) ? rows : [rows];
    if (format === "json") content = toJson(arr, pretty);
    else if (format === "csv") content = toCsv(arr);
    else content = toTable(arr);
  }
  const path = resolveOutputPath(outputFile, outputDir);
  if (path) {
    const dir = dirname(path);
    await mkdir(dir, { recursive: true });
    await writeFile(path, content, "utf8");
    process.stderr.write(`Written to ${path}\n`);
  } else {
    console.log(content);
  }
}

program
  .name("gecko")
  .description("GeckoTerminal DEX API CLI — networks, pools, tokens, OHLCV, trades")
  .version("0.1.0")
  .option("-o, --output <format>", "Output format: table | json | csv", "table")
  .option("--pretty", "Pretty-print JSON")
  .option("--raw", "Output raw API response (JSON only)")
  .option("-f, --output-file <path>", "Write output to file (path relative to cwd or --output-dir)")
  .option("--output-dir <dir>", "Directory for output file (default: env GECKO_OUTPUT_DIR or cwd)");

program
  .command("networks")
  .description("List supported networks")
  .option("--page <n>", "Page number (max 10)", (v) => parseInt(v, 10))
  .action(async (opts) => {
    const client = createClient();
    const res = await getNetworks(client, { page: opts.page });
    await print(normalize.normalizeNetworksList(res), res);
  });

program
  .command("dexes <network>")
  .description("List DEXes for a network")
  .option("--page <n>", "Page number", (v) => parseInt(v, 10))
  .action(async (network, opts) => {
    const client = createClient();
    const res = await getDexes(client, network, { page: opts.page });
    await print(normalize.normalizeDexesList(res), res);
  });

program
  .command("dexes-multi <networks...>")
  .description("List DEXes for multiple networks (merged output with network column). Rate-limited.")
  .option("--page <n>", "Page number per network", (v) => parseInt(v, 10))
  .action(async (networks: string[], opts) => {
    const client = createClient();
    const allRows: Row[] = [];
    for (let i = 0; i < networks.length; i++) {
      if (i > 0) await delay(BATCH_DELAY_MS);
      const res = await getDexes(client, networks[i]!, { page: opts.page });
      const rows = normalize.normalizeDexesList(res);
      for (const r of rows) allRows.push({ ...r, network: networks[i] });
    }
    await print(allRows, allRows);
  });

program
  .command("pool <network> <address>")
  .description("Get pool by address")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--volume-breakdown", "Include volume breakdown")
  .option("--composition", "Include pool composition")
  .action(async (network, address, opts) => {
    const client = createClient();
    const res = await poolsApi.getPool(client, network, address, {
      include: opts.include,
      include_volume_breakdown: opts.volumeBreakdown ?? undefined,
      include_composition: opts.composition ?? undefined,
    });
    await print(normalize.normalizePoolDetail(res), res);
  });

program
  .command("pools-multi <network> <addresses...>")
  .description("Get multiple pools (max 50 addresses)")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--volume-breakdown", "Include volume breakdown")
  .option("--composition", "Include pool composition")
  .action(async (network, addresses, opts) => {
    const client = createClient();
    const res = await poolsApi.getPoolsMulti(client, network, addresses, {
      include: opts.include,
      include_volume_breakdown: opts.volumeBreakdown ?? undefined,
      include_composition: opts.composition ?? undefined,
    });
    await print(normalize.normalizeMultiPoolDetails(res), res);
  });

program
  .command("pools-top <network>")
  .description("Top pools by network")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--gt-community", "Include GT community data")
  .option("--page <n>", "Page (max 10)", (v) => parseInt(v, 10))
  .option("--sort <s>", "Sort: h24_volume_usd_desc | h24_tx_count_desc")
  .action(async (network, opts) => {
    const client = createClient();
    const res = await poolsApi.getTopPoolsByNetwork(client, network, {
      include: opts.include,
      include_gt_community_data: opts.gtCommunity,
      page: opts.page,
      sort: opts.sort,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program
  .command("pools-by-dex <network> <dex>")
  .description("Top pools by DEX")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--gt-community", "Include GT community data")
  .option("--page <n>", "Page (max 10)", (v) => parseInt(v, 10))
  .option("--sort <s>", "Sort: h24_volume_usd_desc | h24_tx_count_desc")
  .action(async (network, dex, opts) => {
    const client = createClient();
    const res = await poolsApi.getTopPoolsByDex(client, network, dex, {
      include: opts.include,
      include_gt_community_data: opts.gtCommunity,
      page: opts.page,
      sort: opts.sort,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program
  .command("pools-trending [networks...]")
  .description("Trending pools. No args: all networks. One or more networks: fetch each and merge (e.g. eth bsc base)")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--gt-community", "Include GT community data")
  .option("--page <n>", "Page (max 10)", (v) => parseInt(v, 10))
  .option("--duration <d>", "Duration: 5m | 1h | 6h | 24h", "24h")
  .action(async (networks: string[], opts) => {
    const client = createClient();
    if (networks.length === 0) {
      const res = await poolsApi.getTrendingPools(client, {
        include: opts.include,
        include_gt_community_data: opts.gtCommunity,
        page: opts.page,
        duration: opts.duration,
      });
      await print(normalize.normalizePoolsList(res), res);
      return;
    }
    if (networks.length === 1) {
      const res = await poolsApi.getTrendingPoolsByNetwork(client, networks[0]!, {
        include: opts.include,
        include_gt_community_data: opts.gtCommunity,
        page: opts.page,
        duration: opts.duration,
      });
      await print(normalize.normalizePoolsList(res), res);
      return;
    }
    const allRows: Row[] = [];
    for (let i = 0; i < networks.length; i++) {
      if (i > 0) await delay(BATCH_DELAY_MS);
      const res = await poolsApi.getTrendingPoolsByNetwork(client, networks[i]!, {
        include: opts.include,
        include_gt_community_data: opts.gtCommunity,
        page: opts.page,
        duration: opts.duration,
      });
      const rows = normalize.normalizePoolsList(res);
      for (const r of rows) allRows.push({ ...r, network: networks[i] });
    }
    await print(allRows, allRows);
  });

program
  .command("pools-new [networks...]")
  .description("New pools. No args: all networks. One or more networks: fetch each and merge (e.g. eth base)")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--gt-community", "Include GT community data")
  .option("--page <n>", "Page (max 10)", (v) => parseInt(v, 10))
  .action(async (networks: string[], opts) => {
    const client = createClient();
    if (networks.length === 0) {
      const res = await poolsApi.getNewPools(client, {
        include: opts.include,
        include_gt_community_data: opts.gtCommunity,
        page: opts.page,
      });
      await print(normalize.normalizePoolsList(res), res);
      return;
    }
    if (networks.length === 1) {
      const res = await poolsApi.getNewPoolsByNetwork(client, networks[0]!, {
        include: opts.include,
        include_gt_community_data: opts.gtCommunity,
        page: opts.page,
      });
      await print(normalize.normalizePoolsList(res), res);
      return;
    }
    const allRows: Row[] = [];
    for (let i = 0; i < networks.length; i++) {
      if (i > 0) await delay(BATCH_DELAY_MS);
      const res = await poolsApi.getNewPoolsByNetwork(client, networks[i]!, {
        include: opts.include,
        include_gt_community_data: opts.gtCommunity,
        page: opts.page,
      });
      const rows = normalize.normalizePoolsList(res);
      for (const r of rows) allRows.push({ ...r, network: networks[i] });
    }
    await print(allRows, allRows);
  });

program
  .command("pools-search <query>")
  .description("Search pools")
  .option("--network <id>", "Filter by network")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--page <n>", "Page (max 10)", (v) => parseInt(v, 10))
  .action(async (query, opts) => {
    const client = createClient();
    const res = await poolsApi.searchPools(client, query, {
      network: opts.network,
      include: opts.include,
      page: opts.page,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program
  .command("token <network> <address>")
  .description("Get token by address")
  .option("--include <val>", "Include: top_pools")
  .option("--composition", "Include composition")
  .option("--inactive", "Include inactive pools for top pool")
  .action(async (network, address, opts) => {
    const client = createClient();
    const res = await tokensApi.getToken(client, network, address, {
      include: opts.include === "top_pools" ? "top_pools" : undefined,
      include_composition: opts.composition,
      include_inactive_source: opts.inactive,
    });
    await print(normalize.normalizeTokenDetail(res), res);
  });

program
  .command("tokens-multi <network> <addresses...>")
  .description("Get multiple tokens (max 50)")
  .option("--include <val>", "Include: top_pools")
  .option("--composition", "Include composition")
  .option("--inactive", "Include inactive pools")
  .action(async (network, addresses, opts) => {
    const client = createClient();
    const res = await tokensApi.getTokensMulti(client, network, addresses, {
      include: opts.include === "top_pools" ? "top_pools" : undefined,
      include_composition: opts.composition,
      include_inactive_source: opts.inactive,
    });
    await print(normalize.normalizeMultiTokenDetail(res), res);
  });

program
  .command("token-pools <network> <tokenAddress>")
  .description("Top pools for a token")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--inactive", "Include inactive pools")
  .option("--page <n>", "Page (max 10)", (v) => parseInt(v, 10))
  .option("--sort <s>", "Sort: h24_volume_usd_desc | h24_tx_count_desc | h24_volume_usd_liquidity_desc")
  .action(async (network, tokenAddress, opts) => {
    const client = createClient();
    const res = await tokensApi.getTopPoolsByToken(client, network, tokenAddress, {
      include: opts.include,
      include_inactive_source: opts.inactive,
      page: opts.page,
      sort: opts.sort,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program
  .command("token-info <network> <address>")
  .description("Token metadata (name, symbol, image, socials)")
  .action(async (network, address) => {
    const client = createClient();
    const res = await tokensApi.getTokenInfo(client, network, address);
    await print(normalize.normalizeTokenInfo(res), res);
  });

program
  .command("pool-info <network> <poolAddress>")
  .description("Pool tokens info (metadata for base/quote)")
  .option("--include <val>", "Include: pool")
  .action(async (network, poolAddress, opts) => {
    const client = createClient();
    const res = await tokensApi.getPoolTokensInfo(client, network, poolAddress, {
      include: opts.include === "pool" ? "pool" : undefined,
    });
    await print(normalize.normalizePoolTokensInfo(res), res);
  });

program
  .command("tokens-recent [network]")
  .description("Recently updated token info (optional: filter by network)")
  .option("--include <val>", "Include: network")
  .action(async (network, opts) => {
    const client = createClient();
    const res = await tokensApi.getTokensInfoRecentlyUpdated(client, {
      include: opts.include === "network" ? "network" : undefined,
      network: network ?? undefined,
    });
    await print(normalize.normalizeTokenInfoRecentlyUpdated(res), res);
  });

program
  .command("price <network> [addresses...]")
  .description("Token price(s). Pass addresses or use --from-file (one address per line); batches of 50, rate-limited.")
  .option("--from-file <path>", "Read token addresses from file (one per line)")
  .option("--market-cap", "Include market cap")
  .option("--mcap-fdv-fallback", "Use FDV if market cap missing")
  .option("--with-24hr-vol", "Include 24h volume")
  .option("--with-24hr-change", "Include 24h price change")
  .option("--total-reserve", "Include total reserve USD")
  .option("--inactive", "Include inactive pools for price")
  .action(async (network, addresses: string[], opts) => {
    const client = createClient();
    let addrs = addresses ?? [];
    if (opts.fromFile) {
      const content = await readFile(opts.fromFile, "utf8");
      addrs = content
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && (s.startsWith("0x") || s.length >= 32));
    }
    if (addrs.length === 0) {
      process.stderr.write("No addresses. Pass addresses or use --from-file <path>.\n");
      process.exit(1);
    }
    const CHUNK = 50;
    const allRows: Row[] = [];
    for (let i = 0; i < addrs.length; i += CHUNK) {
      if (i > 0) await delay(BATCH_DELAY_MS);
      const chunk = addrs.slice(i, i + CHUNK);
      const res = await getTokenPrice(client, network, chunk, {
        include_market_cap: opts.marketCap,
        mcap_fdv_fallback: opts.mcapFdvFallback,
        include_24hr_vol: opts.with24hrVol,
        include_24hr_price_change: opts.with24hrChange,
        include_total_reserve_in_usd: opts.totalReserve,
        include_inactive_source: opts.inactive,
      });
      allRows.push(...normalize.normalizeSimpleTokenPrice(res));
    }
    await print(allRows, allRows);
  });

program
  .command("ohlcv <network> <poolAddress> <timeframe>")
  .description("Pool OHLCV; timeframe: day | hour | minute | second")
  .option("--aggregate <n>", "Aggregate: day 1; hour 1|4|12; minute 1|5|15; second 1|15|30", (v) => parseInt(v, 10))
  .option("--before <ts>", "Before timestamp (seconds)", (v) => parseInt(v, 10))
  .option("--limit <n>", "Limit (max 1000)", (v) => parseInt(v, 10))
  .option("--currency <c>", "usd | token", "usd")
  .option("--empty-intervals", "Include empty intervals")
  .option("--token <t>", "base | quote | <address>")
  .action(async (network, poolAddress, timeframe, opts) => {
    const client = createClient();
    const res = await getPoolOhlcv(
      client,
      network,
      poolAddress,
      timeframe as "day" | "hour" | "minute" | "second",
      {
        aggregate: opts.aggregate,
        before_timestamp: opts.before,
        limit: opts.limit,
        currency: opts.currency,
        include_empty_intervals: opts.emptyIntervals,
        token: opts.token,
      }
    );
    await print(normalize.normalizeOhlcv(res), res);
  });

program
  .command("token-ohlcv <network> <tokenAddress> <timeframe>")
  .description("Token OHLCV (by token address); timeframe: day | hour | minute | second")
  .option("--aggregate <n>", "Aggregate: day 1; hour 1|4|12; minute 1|5|15; second 1|15|30", (v) => parseInt(v, 10))
  .option("--before <ts>", "Before timestamp (seconds)", (v) => parseInt(v, 10))
  .option("--limit <n>", "Limit (max 1000)", (v) => parseInt(v, 10))
  .option("--currency <c>", "usd | token", "usd")
  .option("--empty-intervals", "Include empty intervals")
  .action(async (network, tokenAddress, timeframe, opts) => {
    const client = createClient();
    const res = await getTokenOhlcv(
      client,
      network,
      tokenAddress,
      timeframe as "day" | "hour" | "minute" | "second",
      {
        aggregate: opts.aggregate,
        before_timestamp: opts.before,
        limit: opts.limit,
        currency: opts.currency,
        include_empty_intervals: opts.emptyIntervals,
      }
    );
    await print(normalize.normalizeTokenOhlcv(res), res);
  });

program
  .command("trades <network> <poolAddress>")
  .description("Past 24h trades for pool")
  .option("--volume-greater-than <n>", "Min trade volume USD", (v) => parseFloat(v))
  .option("--token <t>", "base | quote | <address>")
  .action(async (network, poolAddress, opts) => {
    const client = createClient();
    const res = await getPoolTrades(client, network, poolAddress, {
      trade_volume_in_usd_greater_than: opts.volumeGreaterThan,
      token: opts.token,
    });
    await print(normalize.normalizeTrades(res), res);
  });

program
  .command("token-trades <network> <tokenAddress>")
  .description("Past 24h trades for token (across pools)")
  .option("--volume-greater-than <n>", "Min trade volume USD", (v) => parseFloat(v))
  .action(async (network, tokenAddress, opts) => {
    const client = createClient();
    const res = await getTokenTrades(client, network, tokenAddress, {
      trade_volume_in_usd_greater_than: opts.volumeGreaterThan,
    });
    await print(normalize.normalizeTokenTrades(res), res);
  });

program
  .command("token-holders <network> <tokenAddress>")
  .description("Top token holders (max 50, 40 for Solana)")
  .option("--holders <n>", "Number of holders (default 10)", (v) => parseInt(v, 10))
  .option("--pnl-details", "Include PnL details per holder")
  .action(async (network, tokenAddress, opts) => {
    const client = createClient();
    const res = await tokensApi.getTokenHolders(client, network, tokenAddress, {
      holders: opts.holders,
      include_pnl_details: opts.pnlDetails,
    });
    await print(normalize.normalizeTokenHolders(res), res);
  });

program
  .command("token-traders <network> <tokenAddress>")
  .description("Top token traders with PnL metrics")
  .action(async (network, tokenAddress) => {
    const client = createClient();
    const res = await tokensApi.getTokenTraders(client, network, tokenAddress);
    await print(normalize.normalizeTokenTraders(res), res);
  });

program
  .command("token-holders-chart <network> <tokenAddress>")
  .description("Historical token holders chart")
  .option("--days <n>", "Number of days", (v) => parseInt(v, 10))
  .option("--from <ts>", "From timestamp (ms)", (v) => parseInt(v, 10))
  .option("--to <ts>", "To timestamp (ms)", (v) => parseInt(v, 10))
  .action(async (network, tokenAddress, opts) => {
    const client = createClient();
    const res = await tokensApi.getTokenHoldersChart(client, network, tokenAddress, {
      days: opts.days,
      from: opts.from,
      to: opts.to,
    });
    await print(normalize.normalizeTokenHoldersChart(res), res);
  });

program
  .command("pools-megafilter")
  .description("Filter pools across networks (networks, dexes, sort, min/max filters)")
  .option("--networks <list>", "Comma-separated network IDs (e.g. eth,bsc,base)")
  .option("--dexes <list>", "Comma-separated DEX IDs")
  .option("--sort <s>", "Sort (e.g. h24_volume_usd_desc, price_asc, h6_trending)")
  .option("--min-volume-usd <n>", "Min 24h volume USD", (v) => parseFloat(v))
  .option("--min-liquidity-usd <n>", "Min liquidity USD", (v) => parseFloat(v))
  .option("--min-tx-count <n>", "Min tx count", (v) => parseInt(v, 10))
  .option("--min-fdv-usd <n>", "Min FDV USD", (v) => parseFloat(v))
  .option("--max-fdv-usd <n>", "Max FDV USD", (v) => parseFloat(v))
  .option("--gt-community", "Include GT community data")
  .option("--checks <val>", "e.g. no_honeypot")
  .option("--include-unknown-honeypot", "Include unknown honeypot tokens when checks=no_honeypot")
  .option("--price-change-min <n>", "Min price change %", (v) => parseFloat(v))
  .option("--price-change-max <n>", "Max price change %", (v) => parseFloat(v))
  .option("--price-change-duration <d>", "5m | 1h | 6h | 24h")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--page <n>", "Page number", (v) => parseInt(v, 10))
  .action(async (opts) => {
    const client = createClient();
    const res = await poolsApi.getMegafilterPools(client, {
      networks: opts.networks,
      dexes: opts.dexes,
      sort: opts.sort,
      min_volume_usd: opts.minVolumeUsd,
      min_liquidity_usd: opts.minLiquidityUsd,
      min_tx_count: opts.minTxCount,
      min_fdv_usd: opts.minFdvUsd,
      max_fdv_usd: opts.maxFdvUsd,
      include_gt_community_data: opts.gtCommunity,
      checks: opts.checks,
      include_unknown_honeypot_tokens: opts.includeUnknownHoneypot,
      price_change_percentage_min: opts.priceChangeMin,
      price_change_percentage_max: opts.priceChangeMax,
      price_change_percentage_duration: opts.priceChangeDuration,
      include: opts.include,
      page: opts.page,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program
  .command("categories")
  .description("List GeckoTerminal categories")
  .action(async () => {
    const client = createClient();
    const res = await poolsApi.getCategories(client);
    await print(normalize.normalizeCategories(res), res);
  });

program
  .command("pools-by-category <categoryId>")
  .description("Pools for a category")
  .option("--include <list>", "Include: base_token, quote_token, dex")
  .option("--gt-community", "Include GT community data")
  .option("--page <n>", "Page number", (v) => parseInt(v, 10))
  .action(async (categoryId, opts) => {
    const client = createClient();
    const res = await poolsApi.getPoolsByCategory(client, categoryId, {
      include: opts.include,
      include_gt_community_data: opts.gtCommunity,
      page: opts.page,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program
  .command("pools-trending-search")
  .description("Trending search pools (top 4-10)")
  .option("--pools <n>", "Number of pools (4-10)", (v) => parseInt(v, 10))
  .option("--include <val>", "Include: base_token")
  .action(async (opts) => {
    const client = createClient();
    const res = await poolsApi.getTrendingSearchPools(client, {
      pools: opts.pools,
      include: opts.include,
    });
    await print(normalize.normalizePoolsList(res), res);
  });

program.parse();
