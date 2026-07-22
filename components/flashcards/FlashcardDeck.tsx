"use client";

import { useState } from "react";
import { ClickableCard, Button } from "@astryxdesign/core";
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
      <ClickableCard
        label={
          flipped
            ? `${current.definition} — click to show term`
            : `${current.term} — click to show definition`
        }
        onClick={() => setFlipped((f) => !f)}
        width="100%"
        height={160}
        padding={4}
        className="flex items-center justify-center text-center"
      >
        {flipped ? current.definition : current.term}
      </ClickableCard>
      <div className="flex justify-between text-sm text-secondary">
        <span>
          {index + 1} / {ordered.length}
        </span>
        <Button label="Next" variant="ghost" onClick={next} />
      </div>
    </div>
  );
}
