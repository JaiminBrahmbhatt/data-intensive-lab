import { describe, it, expect, beforeEach } from "vitest";
import { readLocal, writeLocal } from "./storage";
import { FlashcardReviewRecord } from "./merge";

const STORAGE_KEY = "ddia-lab:flashcard-reviews";

describe("readLocal / writeLocal", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns an empty array when storage is empty", () => {
    expect(readLocal()).toEqual([]);
  });

  it("returns an empty array instead of throwing on corrupt JSON", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");
    expect(readLocal()).toEqual([]);
  });

  it("round-trips valid records through writeLocal/readLocal", () => {
    const records: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ];
    writeLocal(records);
    expect(readLocal()).toEqual(records);
  });
});
