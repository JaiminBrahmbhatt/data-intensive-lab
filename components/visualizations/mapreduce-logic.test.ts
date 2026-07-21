import { describe, it, expect } from "vitest";
import { map, shuffle, reduce } from "./mapreduce-logic";

describe("map", () => {
  it("emits a (line, 1) pair for each input line", () => {
    expect(map(["/a", "/b", "/a"])).toEqual([
      ["/a", 1],
      ["/b", 1],
      ["/a", 1],
    ]);
  });
});

describe("shuffle", () => {
  it("groups pairs by key", () => {
    expect(shuffle([["/a", 1], ["/b", 1], ["/a", 1]])).toEqual({
      "/a": [1, 1],
      "/b": [1],
    });
  });
});

describe("reduce", () => {
  it("sums the values in each group", () => {
    expect(reduce({ "/a": [1, 1], "/b": [1] })).toEqual({
      "/a": 2,
      "/b": 1,
    });
  });
});
