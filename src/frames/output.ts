import type { Row } from "./types.js";

export function toTable(rows: Row[], columns?: string[]): string {
  if (rows.length === 0) return "";
  const cols = columns ?? Object.keys(rows[0] as object);
  const widths = cols.map((c) => Math.max(c.length, ...rows.map((r) => String(r[c] ?? "").length)));
  const line = widths.map((w) => "-".repeat(w));
  const pad = (s: string, w: number) => s.padEnd(w);
  const header = cols.map((c, i) => pad(c, widths[i]!)).join(" | ");
  const sep = line.map((l, i) => l).join("-+-");
  const body = rows.map((r) => cols.map((c, i) => pad(String(r[c] ?? ""), widths[i]!)).join(" | ")).join("\n");
  return [header, sep, body].join("\n");
}

export function toJson(rows: Row[], pretty = false): string {
  return pretty ? JSON.stringify(rows, null, 2) : JSON.stringify(rows);
}

export function toCsv(rows: Row[]): string {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0] as object);
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = cols.join(",");
  const body = rows.map((r) => cols.map((c) => escape(r[c])).join(",")).join("\n");
  return [header, body].join("\n");
}

export function toDataFrame(rows: Row[]): { columns: string[]; rows: Row[] } {
  const columns = rows.length > 0 ? Object.keys(rows[0] as object) : [];
  return { columns, rows };
}
