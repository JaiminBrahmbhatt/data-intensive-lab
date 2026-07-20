import { describe, it, expect } from "vitest";
import { orderBySpacedReview, Flashcard, ReviewState } from "./flashcard-logic";

describe("orderBySpacedReview", () => {
  const cards: Flashcard[] = [
    { id: "a", term: "Quorum", definition: "W + R > N" },
    { id: "b", term: "CDC", definition: "Change data capture" },
    { id: "c", term: "SSI", definition: "Serializable snapshot isolation" },
  ];

  it("puts never-reviewed cards first", () => {
    const reviews: ReviewState[] = [
      { cardId: "b", lastReviewedAt: "2026-07-01T00:00:00Z" },
    ];
    const ordered = orderBySpacedReview(cards, reviews);
    expect(ordered.map((c) => c.id)).toEqual(["a", "c", "b"]);
  });

  it("orders reviewed cards oldest-review-first", () => {
    const reviews: ReviewState[] = [
      { cardId: "a", lastReviewedAt: "2026-07-10T00:00:00Z" },
      { cardId: "b", lastReviewedAt: "2026-07-01T00:00:00Z" },
      { cardId: "c", lastReviewedAt: "2026-07-15T00:00:00Z" },
    ];
    const ordered = orderBySpacedReview(cards, reviews);
    expect(ordered.map((c) => c.id)).toEqual(["b", "a", "c"]);
  });

  it("returns an empty array for an empty deck", () => {
    expect(orderBySpacedReview([], [])).toEqual([]);
  });

  it("keeps a stable relative order for two never-reviewed cards", () => {
    const ordered = orderBySpacedReview(cards, []);
    expect(ordered.map((c) => c.id)).toEqual(["a", "b", "c"]);
  });
});
