import { describe, it, expect } from "vitest";
import { classifyPing, PingOutcome } from "./network-logic";

describe("classifyPing", () => {
  it("classifies a dropped ping regardless of delay", () => {
    expect(classifyPing(true, 50, 1000)).toBe("dropped");
    expect(classifyPing(true, 5000, 1000)).toBe("dropped");
  });

  it("classifies an in-time delivery when delay is at or under the timeout", () => {
    expect(classifyPing(false, 500, 1000)).toBe("delivered-in-time");
    expect(classifyPing(false, 1000, 1000)).toBe("delivered-in-time");
  });

  it("classifies a late delivery when delay exceeds the timeout", () => {
    expect(classifyPing(false, 1001, 1000)).toBe("delivered-late");
  });
});
