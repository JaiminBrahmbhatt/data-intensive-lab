"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { FlashcardReviewRecord, mergeFlashcardReviews } from "./merge";
import { readLocal, writeLocal } from "./storage";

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
      if (merged.length > 0) {
        const { error } = await supabase.from("flashcard_reviews").upsert(
          merged.map((r) => ({
            user_id: user.id,
            chapter_slug: r.chapterSlug,
            card_id: r.cardId,
            last_reviewed_at: r.lastReviewedAt,
          }))
        );
        if (error) console.error("Failed to sync local reviews to account:", error);
      }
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
    const updated = mergeFlashcardReviews([record], readLocal());
    setReviews(updated);
    writeLocal(updated);
    if (user) {
      const supabase = createClient();
      const { error } = await supabase.from("flashcard_reviews").upsert({
        user_id: user.id,
        chapter_slug: chapterSlug,
        card_id: cardId,
        last_reviewed_at: record.lastReviewedAt,
      });
      if (error) console.error("Failed to sync flashcard review:", error);
    }
  };

  return { reviews, recordReview };
}
