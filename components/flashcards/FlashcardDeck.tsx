"use client";

import { useState } from "react";
import { ClickableCard, Button } from "@astryxdesign/core";
import { Flashcard, ReviewState, orderBySpacedReview } from "./flashcard-logic";

function ChevronLeftIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10 3 5 8l5 5" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}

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

  // Only `next` marks a card reviewed -- forward progress is what the
  // spaced-review ordering cares about; `prev` is just looking back.
  const next = () => {
    if (current) onReview?.(current.id);
    setFlipped(false);
    setIndex((i) => (i + 1) % ordered.length);
  };

  const prev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 + ordered.length) % ordered.length);
  };

  if (!current) return null;

  return (
    <div
      data-testid={`flashcards-${chapterSlug}`}
      className="flex flex-col items-center gap-4"
    >
      <p className="text-[13px] text-secondary">
        Card {index + 1} of {ordered.length}
      </p>
      <ClickableCard
        label={
          flipped
            ? `${current.definition} — click to show term`
            : `${current.term} — click to show definition`
        }
        onClick={() => setFlipped((f) => !f)}
        width="100%"
        height={200}
        padding={6}
        className="flex items-center justify-center text-center"
      >
        <span className="font-heading font-extrabold text-lg">
          {flipped ? current.definition : current.term}
        </span>
      </ClickableCard>
      <p className="text-xs text-secondary">
        Click the card to {flipped ? "see the term" : "reveal the definition"}
      </p>
      <div className="flex gap-3">
        <Button label="Prev" variant="secondary" onClick={prev}>
          <ChevronLeftIcon />
          Prev
        </Button>
        <Button label="Next" variant="secondary" onClick={next}>
          Next
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}
