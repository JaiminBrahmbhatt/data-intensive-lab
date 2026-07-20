"use client";

import { useState } from "react";
import { Flashcard, ReviewState, orderBySpacedReview } from "./flashcard-logic";

export function FlashcardDeck({
  chapterSlug,
  cards,
  reviews,
  onReview,
}: {
  chapterSlug: string;
  cards: Flashcard[];
  reviews: ReviewState[];
  onReview?: (cardId: string) => void;
}) {
  const [ordered] = useState(() => orderBySpacedReview(cards, reviews));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const current = ordered[index];

  const next = () => {
    if (current) onReview?.(current.id);
    setFlipped(false);
    setIndex((i) => (i + 1) % ordered.length);
  };

  if (!current) return null;

  return (
    <div data-testid={`flashcards-${chapterSlug}`} className="space-y-4">
      <button
        onClick={() => setFlipped((f) => !f)}
        className="w-full h-40 border border-neutral-300 dark:border-neutral-700 rounded flex items-center justify-center text-center p-4"
      >
        {flipped ? current.definition : current.term}
      </button>
      <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400">
        <span>
          {index + 1} / {ordered.length}
        </span>
        <button onClick={next} className="underline">
          Next
        </button>
      </div>
    </div>
  );
}
