import { describe, it, expect } from "vitest";
import { quorumGuaranteesConsistency, readSetOverlapsWriteSet } from "./quorum-logic";

describe("quorumGuaranteesConsistency", () => {
  it("guarantees consistency when W + R > N", () => {
    expect(quorumGuaranteesConsistency(3, 2, 2)).toBe(true);
  });
  it("does not guarantee consistency when W + R <= N", () => {
    expect(quorumGuaranteesConsistency(3, 1, 1)).toBe(false);
  });
});

describe("readSetOverlapsWriteSet", () => {
  it("returns true when the read set and write set share a node", () => {
    expect(readSetOverlapsWriteSet(["a", "b"], ["b", "c"])).toBe(true);
  });
  it("returns false when the read set and write set are disjoint", () => {
    expect(readSetOverlapsWriteSet(["a", "b"], ["c", "d"])).toBe(false);
  });
});
