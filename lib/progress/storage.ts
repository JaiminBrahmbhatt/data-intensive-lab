import { FlashcardReviewRecord } from "./merge";

const STORAGE_KEY = "ddia-lab:flashcard-reviews";

export function readLocal(): FlashcardReviewRecord[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function writeLocal(records: FlashcardReviewRecord[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
