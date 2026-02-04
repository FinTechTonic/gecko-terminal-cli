import { describe, it, expect } from "vitest";
import {
  validateNetwork,
  validateAddress,
  validateTimeframe,
  validateDuration,
} from "./validate.js";

describe("validate", () => {
  it("validateNetwork", () => {
    expect(validateNetwork("eth")).toBe(true);
    expect(validateNetwork("polygon_pos")).toBe(true);
    expect(validateNetwork("")).toBe(false);
    expect(validateNetwork("eth!")).toBe(false);
  });

  it("validateAddress", () => {
    expect(validateAddress("0x" + "a".repeat(40))).toBe(true);
    expect(validateAddress("0x123")).toBe(false);
    expect(validateAddress("")).toBe(false);
  });

  it("validateTimeframe", () => {
    expect(validateTimeframe("day")).toBe(true);
    expect(validateTimeframe("hour")).toBe(true);
    expect(validateTimeframe("minute")).toBe(true);
    expect(validateTimeframe("week")).toBe(false);
  });

  it("validateDuration", () => {
    expect(validateDuration("24h")).toBe(true);
    expect(validateDuration("5m")).toBe(true);
    expect(validateDuration("1d")).toBe(false);
  });
});
