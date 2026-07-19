import { describe, it, expect } from "vitest";
import { chapters, getChapterBySlug } from "./chapters";

describe("chapter registry", () => {
  it("has all 12 chapters in order", () => {
    expect(chapters).toHaveLength(12);
    expect(chapters.map((c) => c.number)).toEqual(
      Array.from({ length: 12 }, (_, i) => i + 1)
    );
  });

  it("looks up a chapter by slug", () => {
    const chapter = getChapterBySlug("replication");
    expect(chapter?.number).toBe(5);
    expect(chapter?.title).toBe("Replication");
  });

  it("returns undefined for an unknown slug", () => {
    expect(getChapterBySlug("nonexistent")).toBeUndefined();
  });
});
