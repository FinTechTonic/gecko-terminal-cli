/**
 * Optional validation helpers for network id, address, timeframe, duration.
 */

const TIMEFRAMES = new Set(["day", "hour", "minute"]);
const DURATIONS = new Set(["5m", "1h", "6h", "24h"]);

export function validateNetwork(id: string): boolean {
  return typeof id === "string" && id.length > 0 && /^[a-z0-9_]+$/i.test(id);
}

export function validateAddress(addr: string): boolean {
  if (typeof addr !== "string" || !addr.length) return false;
  if (addr.startsWith("0x")) return /^0x[a-fA-F0-9]{40}$/.test(addr);
  return addr.length >= 32 && addr.length <= 44;
}

export function validateTimeframe(t: string): t is "day" | "hour" | "minute" {
  return TIMEFRAMES.has(t);
}

export function validateDuration(d: string): d is "5m" | "1h" | "6h" | "24h" {
  return DURATIONS.has(d);
}
