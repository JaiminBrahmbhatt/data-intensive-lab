export type Flashcard = {
  id: string;
  term: string;
  definition: string;
};

export type ReviewState = {
  cardId: string;
  lastReviewedAt: string;
};

export function orderBySpacedReview(
  cards: Flashcard[],
  reviews: ReviewState[],
  now: Date
): Flashcard[] {
  const reviewedAt = new Map(reviews.map((r) => [r.cardId, r.lastReviewedAt]));

  return [...cards].sort((a, b) => {
    const aReviewed = reviewedAt.get(a.id);
    const bReviewed = reviewedAt.get(b.id);
    if (!aReviewed && !bReviewed) return 0;
    if (!aReviewed) return -1;
    if (!bReviewed) return 1;
    return new Date(aReviewed).getTime() - new Date(bReviewed).getTime();
  });
}
