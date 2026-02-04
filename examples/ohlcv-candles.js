/**
 * Example: fetch OHLCV candles for a pool and output as JSON or table.
 * Run: node examples/ohlcv-candles.js <network> <poolAddress> [day|hour|minute]
 */

import {
  createClient,
  getPoolOhlcv,
  normalizeOhlcv,
  toTable,
  toJson,
} from "gecko-terminal-api";

const [network, poolAddress, timeframe = "day"] = process.argv.slice(2);
if (!network || !poolAddress) {
  console.error("Usage: node examples/ohlcv-candles.js <network> <poolAddress> [day|hour|minute]");
  process.exit(1);
}

const client = createClient();
const res = await getPoolOhlcv(client, network, poolAddress, timeframe, {
  limit: 30,
});
const rows = normalizeOhlcv(res);
console.log(process.argv.includes("--json") ? toJson(rows, true) : toTable(rows));
