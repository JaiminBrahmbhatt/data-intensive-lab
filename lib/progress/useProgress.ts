"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { FlashcardReviewRecord, mergeFlashcardReviews } from "./merge";

const STORAGE_KEY = "ddia-lab:flashcard-reviews";

function readLocal(): FlashcardReviewRecord[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function writeLocal(records: FlashcardReviewRecord[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function useProgress() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<FlashcardReviewRecord[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const local = readLocal();
      if (!user) {
        setReviews(local);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from("flashcard_reviews")
        .select("chapter_slug, card_id, last_reviewed_at")
        .eq("user_id", user.id);
      const remote: FlashcardReviewRecord[] = (data ?? []).map((r) => ({
        chapterSlug: r.chapter_slug,
        cardId: r.card_id,
        lastReviewedAt: r.last_reviewed_at,
      }));
      const merged = mergeFlashcardReviews(local, remote);
      if (!cancelled) setReviews(merged);
      writeLocal(merged);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const recordReview = async (chapterSlug: string, cardId: string) => {
    const record: FlashcardReviewRecord = {
      chapterSlug,
      cardId,
      lastReviewedAt: new Date().toISOString(),
    };
    const updated = mergeFlashcardReviews([record], reviews);
    setReviews(updated);
    writeLocal(updated);
    if (user) {
      const supabase = createClient();
      await supabase.from("flashcard_reviews").upsert({
        user_id: user.id,
        chapter_slug: chapterSlug,
        card_id: cardId,
        last_reviewed_at: record.lastReviewedAt,
      });
    }
  };

  return { reviews, recordReview };
}
