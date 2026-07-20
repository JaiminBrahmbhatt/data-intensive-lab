import { describe, it, expect } from "vitest";
import { percentile, buildHistogram } from "./load-logic";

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

describe("buildHistogram", () => {
  it("returns an empty bucket list for an empty array", () => {
    expect(buildHistogram([], 5)).toEqual({ buckets: [], min: 0, max: 0 });
  });

  it("handles a single-value array (zero-span case) without dividing by zero", () => {
    const result = buildHistogram([50], 4);
    expect(result.min).toBe(50);
    expect(result.max).toBe(50);
    expect(result.buckets).toHaveLength(4);
    // All the mass lands in one bucket; the rest are empty. This exercises
    // the `Math.max(1, max - min)` guard against a zero-width span.
    const counts = result.buckets.map((b) => b.count);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1);
    expect(counts.filter((c) => c > 0)).toHaveLength(1);
  });

  it("buckets a known distribution correctly, including the top-edge clamp", () => {
    const sorted = [0, 0, 10, 10, 20, 20, 30, 30, 40, 40];
    const result = buildHistogram(sorted, 5);
    expect(result.min).toBe(0);
    expect(result.max).toBe(40);
    expect(result.buckets.map((b) => b.count)).toEqual([2, 2, 2, 2, 2]);
    // Every bucket ties for the max count, so every bar is full height.
    expect(result.buckets.map((b) => b.heightPct)).toEqual([
      100, 100, 100, 100, 100,
    ]);
    expect(result.buckets[0].bucketStart).toBe(0);
    expect(result.buckets[4].bucketStart).toBe(32);
    expect(result.buckets[4].bucketEnd).toBe(40);
  });
});
