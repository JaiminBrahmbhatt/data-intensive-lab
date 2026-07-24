"use client";

import Link from "next/link";
import { Badge, Button } from "@astryxdesign/core";
import { useAuth } from "@/components/auth/AuthProvider";
import { useProgress } from "@/lib/progress/useProgress";
import type { Chapter } from "@/content/chapters";

/**
 * The hero's two CTAs. `Button`'s `href` alone would render server-safely
 * as a plain `<a>` -- co-located here with the file's other client pieces
 * (for `Link`'s client-side navigation via `as`, matching Nav.tsx's usage)
 * rather than for any server/client boundary requirement of its own.
 */
export function HeroCTAs({ firstChapterSlug }: { firstChapterSlug: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="primary"
        label="Start Chapter 1"
        href={`/chapters/${firstChapterSlug}`}
        as={Link}
      />
      <Button variant="ghost" label="Browse all chapters" href="#chapters" as={Link} />
    </div>
  );
}

/**
 * Muted note shown under the hero CTAs, only when signed out. This is the
 * only piece of the hero that needs live auth state, so it's split into its
 * own tiny client component rather than making the whole page a client
 * component -- same server-page + client-extraction split used below for
 * the chapter index rows.
 */
export function SignInNote() {
  const { user } = useAuth();
  if (user) return null;
  return (
    <p className="text-[13px] text-secondary mt-4">
      Sign in to save progress across devices.
    </p>
  );
}

/**
 * Renders one chapter group's index rows. Needs useProgress() (client-only)
 * to know which chapters have at least one recorded flashcard review, so
 * this -- and only this -- part of the chapter index is a client component;
 * the surrounding page and group kickers stay server-rendered.
 */
export function ChapterGroupRows({ chapters }: { chapters: Chapter[] }) {
  const { reviews } = useProgress();

  return (
    <div>
      {chapters.map((chapter) => {
        const done = reviews.some((r) => r.chapterSlug === chapter.slug);
        return (
          <Link
            key={chapter.slug}
            href={`/chapters/${chapter.slug}`}
            className="grid grid-cols-[48px_1fr_auto] items-center gap-4 py-[18px] px-4 -mx-4 border-t-2 border-[color:var(--color-border-default)] hover:bg-[color-mix(in_srgb,var(--color-text-primary)_4%,transparent)]"
          >
            <span className="font-heading font-extrabold text-sm text-primary">
              {String(chapter.number).padStart(2, "0")}
            </span>
            <span className="text-[19px] text-primary">{chapter.title}</span>
            <span className="flex items-center">
              {done && <Badge variant="success" label="Done" />}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
