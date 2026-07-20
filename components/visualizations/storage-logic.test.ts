import { describe, it, expect } from "vitest";
import { shouldFlush, compactSegments, shouldSplitPage } from "./storage-logic";

describe("shouldFlush", () => {
  it("does not flush below threshold", () => {
    expect(shouldFlush(9, 10)).toBe(false);
  });
  it("flushes at or above threshold", () => {
    expect(shouldFlush(10, 10)).toBe(true);
  });
});

describe("compactSegments", () => {
  it("merges segments once over the max count", () => {
    expect(compactSegments([1, 1, 1], 2)).toEqual([3]);
  });
  it("leaves segments alone under the max count", () => {
    expect(compactSegments([1, 1], 2)).toEqual([1, 1]);
  });
});

describe("shouldSplitPage", () => {
  it("does not split below capacity", () => {
    expect(shouldSplitPage(3, 4)).toBe(false);
  });
  it("splits at or above capacity", () => {
    expect(shouldSplitPage(4, 4)).toBe(true);
  });
});
