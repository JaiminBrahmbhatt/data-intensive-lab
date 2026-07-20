export type FlashcardReviewRecord = {
  chapterSlug: string;
  cardId: string;
  lastReviewedAt: string;
};

function keyOf(r: FlashcardReviewRecord): string {
  return `${r.chapterSlug}:${r.cardId}`;
}

export function mergeFlashcardReviews(
  local: FlashcardReviewRecord[],
  remote: FlashcardReviewRecord[]
): FlashcardReviewRecord[] {
  const byKey = new Map<string, FlashcardReviewRecord>();
  for (const r of remote) byKey.set(keyOf(r), r);
  for (const r of local) {
    const existing = byKey.get(keyOf(r));
    if (!existing || new Date(r.lastReviewedAt) > new Date(existing.lastReviewedAt)) {
      byKey.set(keyOf(r), r);
    }
  }
  return Array.from(byKey.values());
}
