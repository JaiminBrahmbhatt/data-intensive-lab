import { describe, it, expect } from "vitest";
import { mergeFlashcardReviews, FlashcardReviewRecord } from "./merge";

describe("mergeFlashcardReviews", () => {
  it("keeps the most recently reviewed record per card when local and remote overlap", () => {
    const local: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ];
    const remote: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-01T10:00:00Z" },
    ];
    const merged = mergeFlashcardReviews(local, remote);
    expect(merged).toEqual([
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ]);
  });

  it("unions records that only exist on one side", () => {
    const local: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ];
    const remote: FlashcardReviewRecord[] = [
      { chapterSlug: "partitioning", cardId: "hash-ring", lastReviewedAt: "2026-07-01T10:00:00Z" },
    ];
    const merged = mergeFlashcardReviews(local, remote);
    expect(merged).toHaveLength(2);
  });
});
