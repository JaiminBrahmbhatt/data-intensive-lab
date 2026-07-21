import { describe, it, expect } from "vitest";
import { hashToRingPosition, assignKeyToNode } from "./partitioning-logic";

describe("hashToRingPosition", () => {
  it("is deterministic for the same key", () => {
    expect(hashToRingPosition("user-42", 1000)).toBe(hashToRingPosition("user-42", 1000));
  });

  it("stays within [0, ringSize)", () => {
    const pos = hashToRingPosition("some-key", 360);
    expect(pos).toBeGreaterThanOrEqual(0);
    expect(pos).toBeLessThan(360);
  });
});

describe("assignKeyToNode", () => {
  const nodes = [
    { id: "node-a", position: 10 },
    { id: "node-b", position: 100 },
    { id: "node-c", position: 250 },
  ];

  it("assigns a key to the next node clockwise", () => {
    expect(assignKeyToNode(50, nodes)).toBe("node-b");
  });

  it("wraps around to the first node when past the last node's position", () => {
    expect(assignKeyToNode(300, nodes)).toBe("node-a");
  });

  it("assigns a key exactly at a node's position to that node", () => {
    expect(assignKeyToNode(100, nodes)).toBe("node-b");
  });
});
