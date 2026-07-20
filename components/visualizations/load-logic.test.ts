import { describe, it, expect } from "vitest";
import { percentile } from "./load-logic";

describe("percentile", () => {
  it("returns 0 for an empty array", () => {
    expect(percentile([], 50)).toBe(0);
  });

  it("computes p50 correctly", () => {
    expect(percentile([100, 200, 300, 400, 500], 50)).toBe(300);
  });

  it("computes p95 correctly", () => {
    expect(percentile([100, 200, 300, 400, 500], 95)).toBe(500);
  });

  it("does not sort its input — the caller must pass pre-sorted data", () => {
    // An unsorted array is used as-is; the "50th percentile" of this
    // particular ordering is whatever sits at the computed index, not
    // the statistical median of the values. This pins down the
    // pre-sorted contract so callers don't accidentally rely on
    // percentile() to sort for them.
    expect(percentile([500, 100, 300], 50)).toBe(100);
  });
});
