/**
 * Example: fetch trending pools for a network and print as table or CSV.
 * Run: node examples/trending-pools.js [network]
 */

import {
  createClient,
  getTrendingPoolsByNetwork,
  getTrendingPools,
  normalizePoolsList,
  toTable,
  toCsv,
} from "gecko-terminal-api";

const network = process.argv[2] || "eth";
const client = createClient();

const res = network
  ? await getTrendingPoolsByNetwork(client, network, { duration: "24h" })
  : await getTrendingPools(client, { duration: "24h" });

const rows = normalizePoolsList(res);
const format = process.argv[3] === "csv" ? "csv" : "table";
console.log(format === "csv" ? toCsv(rows) : toTable(rows));
