/**
 * HTTP client for GeckoTerminal API with rate limiting.
 */

import {
  BASE_URL,
  DEFAULT_HEADERS,
  RATE_LIMIT_CALLS,
  RATE_LIMIT_WINDOW_MS,
} from "./config.js";
import { throwOnError } from "./errors.js";

const timestamps: number[] = [];

function waitForRateLimit(): Promise<void> {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  while (timestamps.length > 0 && timestamps[0]! < windowStart) {
    timestamps.shift();
  }
  if (timestamps.length >= RATE_LIMIT_CALLS) {
    const wait = timestamps[0]! + RATE_LIMIT_WINDOW_MS - now;
    return new Promise((resolve) => setTimeout(resolve, Math.max(0, wait)));
  }
  return Promise.resolve();
}

export interface GeckoClientOptions {
  baseURL?: string;
  headers?: Record<string, string>;
}

export class GeckoClient {
  private baseURL: string;
  private headers: Record<string, string>;

  constructor(options: GeckoClientOptions = {}) {
    this.baseURL = options.baseURL ?? BASE_URL;
    this.headers = { ...DEFAULT_HEADERS, ...options.headers };
  }

  async request<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>
  ): Promise<T> {
    await waitForRateLimit();
    timestamps.push(Date.now());

    const relativePath = path.startsWith("/") ? path.slice(1) : path;
    const base = this.baseURL.endsWith("/") ? this.baseURL : this.baseURL + "/";
    const url = new URL(relativePath, base);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== "") {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const res = await fetch(url.toString(), {
      method: "GET",
      headers: this.headers,
    });
    const body = await res.json().catch(() => ({}));
    throwOnError(res.status, body);
    return body as T;
  }
}

export function createClient(options?: GeckoClientOptions): GeckoClient {
  return new GeckoClient(options);
}
