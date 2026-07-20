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
    const ordered = orderBySpacedReview(cards, reviews, new Date("2026-07-19"));
    expect(ordered[0].id).not.toBe("b");
  });

  it("orders reviewed cards oldest-review-first", () => {
    const reviews: ReviewState[] = [
      { cardId: "a", lastReviewedAt: "2026-07-10T00:00:00Z" },
      { cardId: "b", lastReviewedAt: "2026-07-01T00:00:00Z" },
      { cardId: "c", lastReviewedAt: "2026-07-15T00:00:00Z" },
    ];
    const ordered = orderBySpacedReview(cards, reviews, new Date("2026-07-19"));
    expect(ordered.map((c) => c.id)).toEqual(["b", "a", "c"]);
  });
});
