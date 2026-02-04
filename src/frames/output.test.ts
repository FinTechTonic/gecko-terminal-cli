import { describe, it, expect } from "vitest";
import { toTable, toCsv, toJson, toDataFrame } from "./output.js";
import type { Row } from "./types.js";

describe("output", () => {
  const rows: Row[] = [
    { id: "1", name: "Alpha", value: 10 },
    { id: "2", name: "Beta", value: 20 },
  ];

  it("toTable returns header and rows", () => {
    const t = toTable(rows);
    expect(t).toContain("id");
    expect(t).toContain("name");
    expect(t).toContain("Alpha");
    expect(t).toContain("Beta");
  });

  it("toTable handles empty rows", () => {
    expect(toTable([])).toBe("");
  });

  it("toCsv escapes commas and quotes", () => {
    const withComma: Row[] = [{ a: "x,y", b: 1 }];
    const csv = toCsv(withComma);
    expect(csv).toContain("a,b");
    expect(csv).toMatch(/"x,y"/);
  });

  it("toJson with pretty has newlines", () => {
    const j = toJson(rows, true);
    expect(j).toContain("\n");
    const parsed = JSON.parse(j);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toEqual({ id: "1", name: "Alpha", value: 10 });
  });

  it("toDataFrame returns columns and rows", () => {
    const df = toDataFrame(rows);
    expect(df.columns).toEqual(["id", "name", "value"]);
    expect(df.rows).toHaveLength(2);
  });
});
