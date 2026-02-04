/**
 * GeckoTerminal API configuration.
 * Override base URL via env: GECKO_API_BASE_URL
 */

export const BASE_URL =
  (typeof process !== "undefined" && process.env?.GECKO_API_BASE_URL) ||
  "https://api.geckoterminal.com/api/v2";

export const API_VERSION = "20230203";

export const DEFAULT_HEADERS: Record<string, string> = {
  Accept: `application/json;version=${API_VERSION}`,
};

/** Public API: ~10 calls per minute */
export const RATE_LIMIT_CALLS = 10;
export const RATE_LIMIT_WINDOW_MS = 60_000;
