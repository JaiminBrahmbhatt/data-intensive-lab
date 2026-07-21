import { describe, it, expect } from "vitest";
import {
  tumblingWindowIndex,
  isLate,
  slidingWindowStarts,
  assignSessionWindows,
  processArrivals,
} from "./window-logic";

describe("tumblingWindowIndex", () => {
  it("assigns events to the correct fixed-size window", () => {
    expect(tumblingWindowIndex(2500, 1000)).toBe(2);
    expect(tumblingWindowIndex(999, 1000)).toBe(0);
    expect(tumblingWindowIndex(1000, 1000)).toBe(1);
  });
});

describe("isLate", () => {
  it("flags an event as late when it falls further behind the watermark than the allowed lateness", () => {
    expect(isLate({ id: "e1", eventTimeMs: 1000, arrivalTimeMs: 5000 }, 6000, 2000)).toBe(true);
  });
  it("does not flag an event within the allowed lateness window", () => {
    expect(isLate({ id: "e1", eventTimeMs: 5000, arrivalTimeMs: 5100 }, 6000, 2000)).toBe(false);
  });
  it("treats the boundary (exactly at the allowed lateness) as not late", () => {
    expect(isLate({ id: "e1", eventTimeMs: 4000, arrivalTimeMs: 4100 }, 6000, 2000)).toBe(false);
  });
});

describe("slidingWindowStarts", () => {
  it("returns every overlapping window an event falls into", () => {
    expect(slidingWindowStarts(1200, 1000, 500)).toEqual([500, 1000]);
  });

  it("returns a single window when the window size equals the slide (degenerates to tumbling)", () => {
    expect(slidingWindowStarts(1200, 1000, 1000)).toEqual([1000]);
  });

  it("never returns a negative window start", () => {
    expect(slidingWindowStarts(200, 1000, 500)).toEqual([0]);
  });
});

describe("assignSessionWindows", () => {
  it("groups events into the same session when the gap between them is within the threshold", () => {
    const events = [
      { id: "a", eventTimeMs: 0 },
      { id: "b", eventTimeMs: 1000 },
      { id: "c", eventTimeMs: 2000 },
    ];
    expect(assignSessionWindows(events, 1500)).toEqual([0, 0, 0]);
  });

  it("starts a new session once the gap exceeds the threshold", () => {
    const events = [
      { id: "a", eventTimeMs: 0 },
      { id: "b", eventTimeMs: 1000 },
      { id: "c", eventTimeMs: 5000 },
    ];
    expect(assignSessionWindows(events, 1500)).toEqual([0, 0, 1]);
  });

  it("assigns sessions correctly regardless of input order", () => {
    const events = [
      { id: "c", eventTimeMs: 5000 },
      { id: "a", eventTimeMs: 0 },
      { id: "b", eventTimeMs: 1000 },
    ];
    expect(assignSessionWindows(events, 1500)).toEqual([1, 0, 0]);
  });
});

describe("processArrivals", () => {
  it("never flags the first event as late, and lets the watermark advance to its event time", () => {
    const [first] = processArrivals([{ id: "a", eventTimeMs: 1000, arrivalTimeMs: 1000 }], 100);
    expect(first).toMatchObject({ wasLate: false, dropped: false });
  });

  it("drops an out-of-order event once it trails the watermark by more than the allowed lateness", () => {
    const events = [
      { id: "a", eventTimeMs: 1000, arrivalTimeMs: 1000 },
      { id: "b", eventTimeMs: 500, arrivalTimeMs: 2000 },
    ];
    const [, second] = processArrivals(events, 100);
    expect(second).toMatchObject({ wasLate: true, dropped: true, watermarkAtArrivalMs: 1000 });
  });

  it("keeps an out-of-order event when it is within the allowed lateness", () => {
    const events = [
      { id: "a", eventTimeMs: 1000, arrivalTimeMs: 1000 },
      { id: "b", eventTimeMs: 500, arrivalTimeMs: 2000 },
    ];
    const [, second] = processArrivals(events, 600);
    expect(second).toMatchObject({ wasLate: true, dropped: false });
  });
});
