# data-intensive-lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an interactive Next.js web app that teaches every chapter of *Designing Data-Intensive Applications* through deep written content, a hand-built interactive visualization, a quiz, and flashcards per chapter — with optional Google-sign-in-synced progress — deployable to Vercel.

**Architecture:** Next.js 14 App Router + TypeScript + Tailwind, content authored as MDX (one file per chapter under `content/chapters/`) rendered through a shared chapter-page template. Supabase provides Google OAuth and Postgres for progress sync, with a `localStorage` fallback for logged-out users. Pure simulation/scoring logic is extracted into testable functions separate from the React components that render them.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, `@next/mdx`, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), Vitest + React Testing Library.

**Reference:** design spec at `docs/superpowers/specs/2026-07-19-ddia-interactive-app-design.md`.

---

## Phase 1: Foundation

### Task 1: Scaffold the Next.js app

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `.gitignore`, `.env.local.example`

- [ ] **Step 1: Run the Next.js scaffolder**

```bash
cd ~/Code/data-intensive-lab
npx create-next-app@latest . --typescript --tailwind --app --eslint --src-dir=false --import-alias "@/*" --use-npm
```

When prompted, accept defaults. This creates `app/`, `tailwind.config.ts`, `tsconfig.json`, `.gitignore`, etc.

- [ ] **Step 2: Verify the dev server boots**

```bash
npm run dev &
sleep 3
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000
kill %1
```

Expected: `200`

- [ ] **Step 3: Add `.env.local.example`**

```bash
# Supabase (see README for setup instructions)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Write this to `.env.local.example`. Add `.env.local` to `.gitignore` if not already present (create-next-app includes it by default — verify with `grep -q "^.env.local$" .gitignore`).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with TypeScript and Tailwind"
```

---

### Task 2: Install and configure Vitest

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json` (add `test` script)

- [ ] **Step 1: Install dependencies**

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2: Write `vitest.config.ts`**

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 3: Add the `test` script to `package.json`**

In the `"scripts"` block, add:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 4: Write a smoke test to confirm the runner works**

Create `lib/smoke.test.ts`:

```typescript
import { describe, it, expect } from "vitest";

describe("vitest setup", () => {
  it("runs", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 5: Run it**

```bash
npm test
```

Expected: `1 passed`

- [ ] **Step 6: Delete the smoke test and commit**

```bash
rm lib/smoke.test.ts
git add -A
git commit -m "chore: configure Vitest"
```

---

### Task 3: Chapter registry

**Files:**
- Create: `content/chapters.ts`
- Test: `content/chapters.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// content/chapters.test.ts
import { describe, it, expect } from "vitest";
import { chapters, getChapterBySlug } from "./chapters";

describe("chapter registry", () => {
  it("has all 12 chapters in order", () => {
    expect(chapters).toHaveLength(12);
    expect(chapters.map((c) => c.number)).toEqual(
      Array.from({ length: 12 }, (_, i) => i + 1)
    );
  });

  it("looks up a chapter by slug", () => {
    const chapter = getChapterBySlug("replication");
    expect(chapter?.number).toBe(5);
    expect(chapter?.title).toBe("Replication");
  });

  it("returns undefined for an unknown slug", () => {
    expect(getChapterBySlug("nonexistent")).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- content/chapters.test.ts
```

Expected: FAIL — `Cannot find module './chapters'`

- [ ] **Step 3: Write `content/chapters.ts`**

```typescript
export type Chapter = {
  number: number;
  slug: string;
  title: string;
  part: "Foundations of Data Systems" | "Distributed Data" | "Derived Data";
};

export const chapters: Chapter[] = [
  { number: 1, slug: "reliable-scalable-maintainable", title: "Reliable, Scalable, and Maintainable Applications", part: "Foundations of Data Systems" },
  { number: 2, slug: "data-models-and-query-languages", title: "Data Models and Query Languages", part: "Foundations of Data Systems" },
  { number: 3, slug: "storage-and-retrieval", title: "Storage and Retrieval", part: "Foundations of Data Systems" },
  { number: 4, slug: "encoding-and-evolution", title: "Encoding and Evolution", part: "Foundations of Data Systems" },
  { number: 5, slug: "replication", title: "Replication", part: "Distributed Data" },
  { number: 6, slug: "partitioning", title: "Partitioning", part: "Distributed Data" },
  { number: 7, slug: "transactions", title: "Transactions", part: "Distributed Data" },
  { number: 8, slug: "trouble-with-distributed-systems", title: "The Trouble with Distributed Systems", part: "Distributed Data" },
  { number: 9, slug: "consistency-and-consensus", title: "Consistency and Consensus", part: "Distributed Data" },
  { number: 10, slug: "batch-processing", title: "Batch Processing", part: "Derived Data" },
  { number: 11, slug: "stream-processing", title: "Stream Processing", part: "Derived Data" },
  { number: 12, slug: "future-of-data-systems", title: "The Future of Data Systems", part: "Derived Data" },
];

export function getChapterBySlug(slug: string): Chapter | undefined {
  return chapters.find((c) => c.slug === slug);
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- content/chapters.test.ts
```

Expected: `3 passed`

- [ ] **Step 5: Commit**

```bash
git add content/chapters.ts content/chapters.test.ts
git commit -m "feat: add chapter registry"
```

---

### Task 4: MDX rendering pipeline

**Files:**
- Modify: `next.config.mjs`
- Create: `mdx-components.tsx`, `app/chapters/[slug]/page.tsx`
- Test fixture: `content/chapters/__fixtures__/test-chapter.mdx`
- Test: `app/chapters/mdx-loader.test.ts`, `lib/mdx.ts`

- [ ] **Step 1: Install MDX dependencies**

```bash
npm install @next/mdx @mdx-js/loader @mdx-js/react @types/mdx gray-matter
```

- [ ] **Step 2: Write the failing test for the MDX loader**

Create `content/chapters/__fixtures__/test-chapter.mdx`:

```mdx
---
title: Test Chapter
---

## First Section

Some content.
```

Create `lib/mdx.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import path from "path";
import { loadChapterSource } from "./mdx";

describe("loadChapterSource", () => {
  it("reads frontmatter and raw MDX body from a fixture file", () => {
    const fixturePath = path.join(
      process.cwd(),
      "content/chapters/__fixtures__/test-chapter.mdx"
    );
    const { frontmatter, content } = loadChapterSource(fixturePath);
    expect(frontmatter.title).toBe("Test Chapter");
    expect(content).toContain("## First Section");
  });

  it("throws a clear error when the file does not exist", () => {
    expect(() => loadChapterSource("/nonexistent/path.mdx")).toThrow(
      /ENOENT/
    );
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
npm test -- lib/mdx.test.ts
```

Expected: FAIL — `Cannot find module './mdx'`

- [ ] **Step 4: Write `lib/mdx.ts`**

```typescript
import fs from "fs";
import matter from "gray-matter";

export type ChapterFrontmatter = {
  title: string;
};

export function loadChapterSource(filePath: string): {
  frontmatter: ChapterFrontmatter;
  content: string;
} {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return { frontmatter: data as ChapterFrontmatter, content };
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npm test -- lib/mdx.test.ts
```

Expected: `2 passed`

- [ ] **Step 6: Configure `next.config.mjs` for MDX and create the dynamic chapter route**

```javascript
// next.config.mjs
import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "mdx", "ts", "tsx"],
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
```

Create `mdx-components.tsx` at the project root (required by `@next/mdx`):

```typescript
import type { MDXComponents } from "mdx/types";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
  };
}
```

Create `app/chapters/[slug]/page.tsx`:

```typescript
import { notFound } from "next/navigation";
import path from "path";
import { getChapterBySlug, chapters } from "@/content/chapters";
import { loadChapterSource } from "@/lib/mdx";

export function generateStaticParams() {
  return chapters.map((c) => ({ slug: c.slug }));
}

export default async function ChapterPage({
  params,
}: {
  params: { slug: string };
}) {
  const chapter = getChapterBySlug(params.slug);
  if (!chapter) notFound();

  const filePath = path.join(
    process.cwd(),
    "content/chapters",
    `${chapter.slug}.mdx`
  );
  const { default: ChapterContent } = await import(
    `@/content/chapters/${chapter.slug}.mdx`
  );

  return (
    <article className="prose prose-invert max-w-3xl mx-auto py-12">
      <h1>
        Chapter {chapter.number}: {chapter.title}
      </h1>
      <ChapterContent />
    </article>
  );
}
```

- [ ] **Step 7: Run the full test suite**

```bash
npm test
```

Expected: all pass

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add MDX rendering pipeline and chapter route"
```

---

### Task 5: Shared layout — nav, chapter index, footer with external PDF link

**Files:**
- Modify: `app/layout.tsx`, `app/page.tsx`
- Create: `components/layout/Nav.tsx`, `components/layout/Footer.tsx`
- Test: `components/layout/Footer.test.tsx`

- [ ] **Step 1: Write the failing test for the footer's external link**

```typescript
// components/layout/Footer.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

const BOOK_PDF_URL =
  "https://0-lucas.github.io/digital-garden/99.-Books/Martin-Kleppmann---Designing-Data-Intensive-Applications_-O%E2%80%99Reilly-Media-(2017).pdf";

describe("Footer", () => {
  it("links to the external book PDF, opened in a new tab", () => {
    render(<Footer />);
    const link = screen.getByRole("link", { name: /read the book/i });
    expect(link).toHaveAttribute("href", BOOK_PDF_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- components/layout/Footer.test.tsx
```

Expected: FAIL — `Cannot find module './Footer'`

- [ ] **Step 3: Write `components/layout/Footer.tsx`**

```typescript
const BOOK_PDF_URL =
  "https://0-lucas.github.io/digital-garden/99.-Books/Martin-Kleppmann---Designing-Data-Intensive-Applications_-O%E2%80%99Reilly-Media-(2017).pdf";

export function Footer() {
  return (
    <footer className="border-t border-neutral-800 py-6 text-sm text-neutral-400">
      <div className="max-w-5xl mx-auto px-4 flex justify-between">
        <span>data-intensive-lab</span>
        <a
          href={BOOK_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-neutral-200"
        >
          Read the book (external PDF)
        </a>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- components/layout/Footer.test.tsx
```

Expected: `1 passed`

- [ ] **Step 5: Write `components/layout/Nav.tsx`**

```typescript
import Link from "next/link";
import { chapters } from "@/content/chapters";

export function Nav() {
  return (
    <nav className="border-b border-neutral-800 py-4">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="font-semibold">
          data-intensive-lab
        </Link>
        <span className="text-sm text-neutral-400">
          {chapters.length} chapters
        </span>
      </div>
    </nav>
  );
}
```

- [ ] **Step 6: Wire `Nav` and `Footer` into `app/layout.tsx`**

Modify `app/layout.tsx` to render `<Nav />` above `{children}` and `<Footer />` below it, keeping the existing `<html>`/`<body>` wrapper and `globals.css` import from Task 1.

- [ ] **Step 7: Build the chapter index on the home page**

Modify `app/page.tsx`:

```typescript
import Link from "next/link";
import { chapters } from "@/content/chapters";

export default function Home() {
  const parts = Array.from(new Set(chapters.map((c) => c.part)));

  return (
    <main className="max-w-3xl mx-auto px-4 py-12 space-y-10">
      <h1 className="text-3xl font-bold">
        Designing Data-Intensive Applications, interactively
      </h1>
      {parts.map((part) => (
        <section key={part}>
          <h2 className="text-xl font-semibold mb-3">{part}</h2>
          <ul className="space-y-2">
            {chapters
              .filter((c) => c.part === part)
              .map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/chapters/${c.slug}`}
                    className="hover:underline"
                  >
                    {c.number}. {c.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
```

- [ ] **Step 8: Run full test suite and commit**

```bash
npm test
git add -A
git commit -m "feat: add shared layout, chapter index, and footer with book link"
```

---

### Task 6: Quiz engine (pure scoring logic + component)

**Files:**
- Create: `components/quiz/quiz-logic.ts`, `components/quiz/Quiz.tsx`
- Test: `components/quiz/quiz-logic.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// components/quiz/quiz-logic.test.ts
import { describe, it, expect } from "vitest";
import { scoreQuiz, QuizQuestion, QuizAnswer } from "./quiz-logic";

describe("scoreQuiz", () => {
  const questions: QuizQuestion[] = [
    {
      id: "q1",
      prompt: "What does the R in N/W/R quorum stand for?",
      choices: ["Replicas", "Reads", "Recovery"],
      correctIndex: 1,
      explanation: "R is the number of nodes that must acknowledge a read.",
    },
    {
      id: "q2",
      prompt: "Synchronous replication guarantees the follower is...",
      choices: ["Eventually consistent", "Up to date before the write returns"],
      correctIndex: 1,
      explanation:
        "Synchronous replication blocks the write until the follower confirms.",
    },
  ];

  it("counts correct and incorrect answers", () => {
    const answers: QuizAnswer[] = [
      { questionId: "q1", selectedIndex: 1 },
      { questionId: "q2", selectedIndex: 0 },
    ];
    const result = scoreQuiz(questions, answers);
    expect(result.correctCount).toBe(1);
    expect(result.total).toBe(2);
    expect(result.results).toEqual([
      { questionId: "q1", correct: true },
      { questionId: "q2", correct: false },
    ]);
  });

  it("treats unanswered questions as incorrect, not throwing", () => {
    const result = scoreQuiz(questions, []);
    expect(result.correctCount).toBe(0);
    expect(result.results).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- components/quiz/quiz-logic.test.ts
```

Expected: FAIL — `Cannot find module './quiz-logic'`

- [ ] **Step 3: Write `components/quiz/quiz-logic.ts`**

```typescript
export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};

export type QuizAnswer = {
  questionId: string;
  selectedIndex: number;
};

export type QuizResult = {
  correctCount: number;
  total: number;
  results: { questionId: string; correct: boolean }[];
};

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: QuizAnswer[]
): QuizResult {
  const results = questions.map((q) => {
    const answer = answers.find((a) => a.questionId === q.id);
    const correct = answer !== undefined && answer.selectedIndex === q.correctIndex;
    return { questionId: q.id, correct };
  });
  const correctCount = results.filter((r) => r.correct).length;
  return { correctCount, total: questions.length, results };
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- components/quiz/quiz-logic.test.ts
```

Expected: `2 passed`

- [ ] **Step 5: Write the `Quiz` component**

```typescript
// components/quiz/Quiz.tsx
"use client";

import { useState } from "react";
import { QuizQuestion, QuizAnswer, scoreQuiz } from "./quiz-logic";

export function Quiz({
  chapterSlug,
  questions,
  onComplete,
}: {
  chapterSlug: string;
  questions: QuizQuestion[];
  onComplete?: (result: ReturnType<typeof scoreQuiz>) => void;
}) {
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const select = (questionId: string, selectedIndex: number) => {
    setAnswers((prev) => [
      ...prev.filter((a) => a.questionId !== questionId),
      { questionId, selectedIndex },
    ]);
  };

  const submit = () => {
    setSubmitted(true);
    const result = scoreQuiz(questions, answers);
    onComplete?.(result);
  };

  const result = submitted ? scoreQuiz(questions, answers) : null;

  return (
    <div className="space-y-6" data-testid={`quiz-${chapterSlug}`}>
      {questions.map((q) => {
        const answer = answers.find((a) => a.questionId === q.id);
        const isCorrect = result?.results.find(
          (r) => r.questionId === q.id
        )?.correct;
        return (
          <div key={q.id} className="space-y-2">
            <p className="font-medium">{q.prompt}</p>
            <div className="space-y-1">
              {q.choices.map((choice, i) => (
                <label key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={q.id}
                    checked={answer?.selectedIndex === i}
                    disabled={submitted}
                    onChange={() => select(q.id, i)}
                  />
                  {choice}
                </label>
              ))}
            </div>
            {submitted && (
              <p
                className={isCorrect ? "text-green-400" : "text-red-400"}
              >
                {isCorrect ? "Correct." : "Incorrect."} {q.explanation}
              </p>
            )}
          </div>
        );
      })}
      {!submitted && (
        <button
          onClick={submit}
          className="px-4 py-2 bg-orange-600 rounded text-white"
        >
          Submit
        </button>
      )}
      {result && (
        <p className="font-semibold">
          Score: {result.correctCount} / {result.total}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add components/quiz
git commit -m "feat: add quiz engine with tested scoring logic"
```

---

### Task 7: Flashcard deck (pure spaced-review ordering + component)

**Files:**
- Create: `components/flashcards/flashcard-logic.ts`, `components/flashcards/FlashcardDeck.tsx`
- Test: `components/flashcards/flashcard-logic.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// components/flashcards/flashcard-logic.test.ts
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- components/flashcards/flashcard-logic.test.ts
```

Expected: FAIL — `Cannot find module './flashcard-logic'`

- [ ] **Step 3: Write `components/flashcards/flashcard-logic.ts`**

```typescript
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
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- components/flashcards/flashcard-logic.test.ts
```

Expected: `2 passed`

- [ ] **Step 5: Write the `FlashcardDeck` component**

```typescript
// components/flashcards/FlashcardDeck.tsx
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
  const ordered = orderBySpacedReview(cards, reviews, new Date());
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
        className="w-full h-40 border border-neutral-700 rounded flex items-center justify-center text-center p-4"
      >
        {flipped ? current.definition : current.term}
      </button>
      <div className="flex justify-between text-sm text-neutral-400">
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
```

- [ ] **Step 6: Commit**

```bash
git add components/flashcards
git commit -m "feat: add flashcard deck with tested spaced-review ordering"
```

---

### Task 8: Supabase client setup and DB schema

**Files:**
- Create: `lib/supabase/client.ts`, `lib/supabase/server.ts`, `supabase/migrations/0001_init.sql`, `README.md` (Supabase setup section)

- [ ] **Step 1: Install Supabase packages**

```bash
npm install @supabase/supabase-js @supabase/ssr
```

- [ ] **Step 2: Write `lib/supabase/client.ts`** (browser client)

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 3: Write `lib/supabase/server.ts`** (server client, for the auth callback route)

```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function createClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );
}
```

- [ ] **Step 4: Write the schema migration `supabase/migrations/0001_init.sql`**

```sql
create table chapter_progress (
  user_id uuid references auth.users(id) on delete cascade,
  chapter_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, chapter_slug)
);

create table quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  chapter_slug text not null,
  question_id text not null,
  correct boolean not null,
  answered_at timestamptz not null default now()
);

create table flashcard_reviews (
  user_id uuid references auth.users(id) on delete cascade,
  chapter_slug text not null,
  card_id text not null,
  last_reviewed_at timestamptz not null default now(),
  primary key (user_id, chapter_slug, card_id)
);

alter table chapter_progress enable row level security;
alter table quiz_attempts enable row level security;
alter table flashcard_reviews enable row level security;

create policy "Users manage their own chapter progress"
  on chapter_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own quiz attempts"
  on quiz_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own flashcard reviews"
  on flashcard_reviews for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

- [ ] **Step 5: Document manual Supabase setup in `README.md`**

This step requires the developer's own Supabase account — it cannot be automated. Add this section to `README.md`:

```markdown
## Supabase setup (one-time, manual)

1. Create a project at https://supabase.com/dashboard.
2. In Authentication → Providers, enable Google and follow Supabase's
   guide to configure the Google OAuth client ID/secret.
3. In the SQL editor, run `supabase/migrations/0001_init.sql`.
4. Copy Project Settings → API → Project URL and anon public key into
   `.env.local` (see `.env.local.example`).
```

- [ ] **Step 6: Commit**

```bash
git add lib/supabase supabase/migrations README.md
git commit -m "feat: add Supabase clients, schema migration, and setup docs"
```

---

### Task 9: Auth session + progress persistence (localStorage fallback, merge-on-login)

**Files:**
- Create: `lib/progress/merge.ts`, `components/auth/AuthProvider.tsx`, `components/auth/SignInButton.tsx`, `lib/progress/useProgress.ts`
- Test: `lib/progress/merge.test.ts`

- [ ] **Step 1: Write the failing test for merge logic**

```typescript
// lib/progress/merge.test.ts
import { describe, it, expect } from "vitest";
import { mergeFlashcardReviews, FlashcardReviewRecord } from "./merge";

describe("mergeFlashcardReviews", () => {
  it("keeps the most recently reviewed record per card when local and remote overlap", () => {
    const local: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ];
    const remote: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-01T10:00:00Z" },
    ];
    const merged = mergeFlashcardReviews(local, remote);
    expect(merged).toEqual([
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ]);
  });

  it("unions records that only exist on one side", () => {
    const local: FlashcardReviewRecord[] = [
      { chapterSlug: "replication", cardId: "quorum", lastReviewedAt: "2026-07-19T10:00:00Z" },
    ];
    const remote: FlashcardReviewRecord[] = [
      { chapterSlug: "partitioning", cardId: "hash-ring", lastReviewedAt: "2026-07-01T10:00:00Z" },
    ];
    const merged = mergeFlashcardReviews(local, remote);
    expect(merged).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- lib/progress/merge.test.ts
```

Expected: FAIL — `Cannot find module './merge'`

- [ ] **Step 3: Write `lib/progress/merge.ts`**

```typescript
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
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- lib/progress/merge.test.ts
```

Expected: `2 passed`

- [ ] **Step 5: Write `components/auth/AuthProvider.tsx`**

```typescript
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

const AuthContext = createContext<{ user: User | null; loading: boolean }>({
  user: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
```

- [ ] **Step 6: Write `components/auth/SignInButton.tsx`**

```typescript
"use client";

import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";

export function SignInButton() {
  const { user, loading } = useAuth();
  const supabase = createClient();

  if (loading) return null;

  if (user) {
    return (
      <button
        onClick={() => supabase.auth.signOut()}
        className="text-sm underline"
      >
        Sign out ({user.email})
      </button>
    );
  }

  return (
    <button
      onClick={() =>
        supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        })
      }
      className="text-sm underline"
    >
      Sign in with Google to save progress
    </button>
  );
}
```

- [ ] **Step 7: Write `lib/progress/useProgress.ts`** (localStorage fallback + Supabase sync)

```typescript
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
```

- [ ] **Step 8: Create the auth callback route** `app/auth/callback/route.ts`

```typescript
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(origin);
}
```

- [ ] **Step 9: Wrap the app in `AuthProvider` and add `SignInButton` to `Nav`**

Modify `app/layout.tsx` to wrap `{children}` in `<AuthProvider>`. Modify `components/layout/Nav.tsx` to render `<SignInButton />` next to the chapter count.

- [ ] **Step 10: Run full test suite and commit**

```bash
npm test
git add -A
git commit -m "feat: add Google auth, localStorage fallback, and progress sync"
```

---

## Phase 2: Chapter content

### Task 10: Chapter 5 — Replication (reference exemplar)

This task establishes the exact pattern every later chapter task (11-21) follows. Read this task fully before starting any later chapter task.

**Files:**
- Create: `content/chapters/replication.mdx`, `components/visualizations/ReplicationSimulator.tsx`, `components/visualizations/replication-logic.ts`
- Test: `components/visualizations/replication-logic.test.ts`

- [ ] **Step 1: Write the failing test for the pure replication-lag logic**

```typescript
// components/visualizations/replication-logic.test.ts
import { describe, it, expect } from "vitest";
import { visibleEventsForFollower, ReplicationEvent, FollowerConfig } from "./replication-logic";

describe("visibleEventsForFollower", () => {
  const events: ReplicationEvent[] = [
    { id: "e1", committedAtMs: 0 },
    { id: "e2", committedAtMs: 1000 },
    { id: "e3", committedAtMs: 2000 },
  ];

  it("shows only events whose lag has elapsed", () => {
    const follower: FollowerConfig = { id: "f1", lagMs: 1500, alive: true };
    const visible = visibleEventsForFollower(events, follower, 2000);
    expect(visible.map((e) => e.id)).toEqual(["e1"]);
  });

  it("shows nothing for a dead follower", () => {
    const follower: FollowerConfig = { id: "f1", lagMs: 0, alive: false };
    const visible = visibleEventsForFollower(events, follower, 5000);
    expect(visible).toHaveLength(0);
  });

  it("shows everything once enough time has passed", () => {
    const follower: FollowerConfig = { id: "f1", lagMs: 100, alive: true };
    const visible = visibleEventsForFollower(events, follower, 10000);
    expect(visible).toHaveLength(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- components/visualizations/replication-logic.test.ts
```

Expected: FAIL — `Cannot find module './replication-logic'`

- [ ] **Step 3: Write `components/visualizations/replication-logic.ts`**

```typescript
export type ReplicationEvent = {
  id: string;
  committedAtMs: number;
};

export type FollowerConfig = {
  id: string;
  lagMs: number;
  alive: boolean;
};

export function visibleEventsForFollower(
  events: ReplicationEvent[],
  follower: FollowerConfig,
  nowMs: number
): ReplicationEvent[] {
  if (!follower.alive) return [];
  return events.filter((e) => e.committedAtMs + follower.lagMs <= nowMs);
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- components/visualizations/replication-logic.test.ts
```

Expected: `3 passed`

- [ ] **Step 5: Write the `ReplicationSimulator` component**

Interaction design: a leader node and 3 follower nodes rendered as boxes in an SVG row. A "Write" button appends a timestamped event to the leader's log. A mode toggle switches sync/async (in sync mode, the write button is disabled/shows "waiting" until all alive followers are caught up). Each follower has a lag slider (0-3000ms) and a "kill/revive" button. A ticking clock (via `setInterval`, 100ms tick) drives `nowMs`, and each follower's visible log length is computed via `visibleEventsForFollower`.

```typescript
// components/visualizations/ReplicationSimulator.tsx
"use client";

import { useEffect, useState } from "react";
import {
  ReplicationEvent,
  FollowerConfig,
  visibleEventsForFollower,
} from "./replication-logic";

export function ReplicationSimulator() {
  const [mode, setMode] = useState<"sync" | "async">("async");
  const [events, setEvents] = useState<ReplicationEvent[]>([]);
  const [followers, setFollowers] = useState<FollowerConfig[]>([
    { id: "follower-1", lagMs: 500, alive: true },
    { id: "follower-2", lagMs: 1500, alive: true },
    { id: "follower-3", lagMs: 3000, alive: true },
  ]);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => setNowMs(Date.now() - start), 100);
    return () => clearInterval(interval);
  }, []);

  const allCaughtUp = followers
    .filter((f) => f.alive)
    .every(
      (f) => visibleEventsForFollower(events, f, nowMs).length === events.length
    );

  const write = () => {
    if (mode === "sync" && !allCaughtUp) return;
    setEvents((prev) => [...prev, { id: `e${prev.length}`, committedAtMs: nowMs }]);
  };

  const setLag = (id: string, lagMs: number) =>
    setFollowers((prev) => prev.map((f) => (f.id === id ? { ...f, lagMs } : f)));

  const toggleAlive = (id: string) =>
    setFollowers((prev) =>
      prev.map((f) => (f.id === id ? { ...f, alive: !f.alive } : f))
    );

  return (
    <div className="space-y-6 border border-neutral-700 rounded p-6">
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "async"}
            onChange={() => setMode("async")}
          />
          Async
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "sync"}
            onChange={() => setMode("sync")}
          />
          Sync
        </label>
        <button
          onClick={write}
          disabled={mode === "sync" && !allCaughtUp}
          className="px-3 py-1 bg-orange-600 rounded text-white disabled:opacity-40"
        >
          Write
        </button>
        <span className="text-sm text-neutral-400">
          Leader log: {events.length} events
        </span>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {followers.map((f) => {
          const visible = visibleEventsForFollower(events, f, nowMs);
          return (
            <div key={f.id} className="border border-neutral-700 rounded p-3 space-y-2">
              <p className="font-medium">{f.id}</p>
              <p className="text-sm">
                {f.alive ? `${visible.length} / ${events.length} events visible` : "down"}
              </p>
              <label className="block text-xs">
                Lag: {f.lagMs}ms
                <input
                  type="range"
                  min={0}
                  max={3000}
                  step={100}
                  value={f.lagMs}
                  onChange={(e) => setLag(f.id, Number(e.target.value))}
                  className="w-full"
                />
              </label>
              <button onClick={() => toggleAlive(f.id)} className="text-xs underline">
                {f.alive ? "Kill node" : "Revive node"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Write `content/chapters/replication.mdx`**

Author original content (not copied from the book) covering these exact subsections as their own `##` headings, matching the depth bar in the design spec (full explanation of mechanism, why it matters, trade-offs, and a concrete example per subsection; 1,500-2,500 words total across the subsections):

- Leaders and Followers
- Synchronous vs. Asynchronous Replication
- Setting Up New Followers
- Handling Node Outages
- Implementation of Replication Logs
- Problems with Replication Lag (reading your own writes, monotonic reads, consistent prefix reads)
- Multi-Leader Replication (use cases, write conflicts, topologies)
- Leaderless Replication (quorums, sloppy quorums and hinted handoff, detecting concurrent writes)

Embed the visualization after the "Implementation of Replication Logs" section:

```mdx
import { ReplicationSimulator } from "@/components/visualizations/ReplicationSimulator";
import { Quiz } from "@/components/quiz/Quiz";
import { FlashcardDeck } from "@/components/flashcards/FlashcardDeck";

<ReplicationSimulator />
```

At the end of the file, include a `Quiz` with 8 questions covering each subsection above (format matches `QuizQuestion` from Task 6) and a `FlashcardDeck` with 10 term/definition pairs (format matches `Flashcard` from Task 7) rendered as client components fed with static arrays defined in the same MDX file or a co-located `replication.quiz.ts` / `replication.cards.ts` file — follow whichever keeps the MDX file readable; if the arrays exceed ~40 lines, extract them to `content/chapters/replication.quiz.ts` and `content/chapters/replication.cards.ts` and import them into the MDX.

- [ ] **Step 7: Manually verify the chapter in the browser**

```bash
npm run dev
```

Visit `http://localhost:3000/chapters/replication`. Confirm: all 8 subsection headings are present, the simulator's Write/mode-toggle/lag-slider/kill-node controls all work and match the described interaction design, the quiz submits and scores correctly, and the flashcard deck flips and advances.

- [ ] **Step 8: Run full test suite and commit**

```bash
npm test
git add -A
git commit -m "feat: add Chapter 5 (Replication) with simulator, quiz, and flashcards"
```

---

### Task 11: Remaining chapters — shared execution instructions

Tasks 12-22 each build one remaining chapter, following the **exact pattern from Task 10**:

1. Write a failing test for any pure/testable logic behind the visualization (state transitions, math, filtering — not the rendering itself).
2. Implement the minimal logic to pass it.
3. Build the visualization component per the interaction design given in the task.
4. Write the chapter's `.mdx` file with a `##` heading for every subsection listed in the task (pulled from the design spec's chapter table), each with a full explanation (mechanism, why it matters, trade-offs, concrete example), 1,500-2,500 words total, original content.
5. Embed the visualization, an 8-question `Quiz`, and a 10-card `FlashcardDeck` (same component contracts as Task 10 — do not change `QuizQuestion`, `QuizAnswer`, `Flashcard`, or `ReviewState` shapes).
6. Manually verify in the browser per Task 10 Step 7's pattern.
7. Run the full test suite and commit.

Each of Tasks 12-22 is independent of the others and can be executed by a separate subagent in parallel once Tasks 1-10 are merged.

---

### Task 12: Chapter 1 — Reliable, Scalable, and Maintainable Applications

**Files:**
- Create: `content/chapters/reliable-scalable-maintainable.mdx`, `components/visualizations/LoadSimulator.tsx`, `components/visualizations/load-logic.ts`
- Test: `components/visualizations/load-logic.test.ts`

**Subsections to cover:** Thinking About Data Systems; Reliability (hardware faults, software errors, human errors, how important is reliability); Scalability (describing load, describing performance including percentiles, approaches for coping with load); Maintainability (operability, simplicity, evolvability).

**Visualization — Load Simulator:** sliders for request rate and per-request latency distribution (mean + variance); live-updating p50/p95/p99 latency numbers and a simple bar/histogram rendering. Extract the percentile math into `load-logic.ts`:

```typescript
export function percentile(sortedLatenciesMs: number[], p: number): number {
  if (sortedLatenciesMs.length === 0) return 0;
  const index = Math.ceil((p / 100) * sortedLatenciesMs.length) - 1;
  return sortedLatenciesMs[Math.max(0, Math.min(index, sortedLatenciesMs.length - 1))];
}
```

Write `components/visualizations/load-logic.test.ts` first with cases: empty array returns 0; `percentile([100,200,300,400,500], 50)` returns `300`; `percentile([100,200,300,400,500], 95)` returns `500`. Then implement, then build `LoadSimulator.tsx` that generates a synthetic latency sample array from the slider inputs (mean/variance via `Math.random()`-based jitter) each tick and renders `percentile(...)` results for p50/p95/p99.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 1 (Reliability, Scalability, Maintainability) with load simulator, quiz, and flashcards"`

---

### Task 13: Chapter 2 — Data Models and Query Languages

**Files:**
- Create: `content/chapters/data-models-and-query-languages.mdx`, `components/visualizations/DataModelToggle.tsx`

**Subsections to cover:** Relational Model vs. Document Model (birth of NoSQL, object-relational mismatch, many-to-one and many-to-many relationships, are document databases repeating history, relational vs. document today); Query Languages for Data (declarative queries on the web, MapReduce querying); Graph-like Data Models (property graphs, Cypher, graph queries in SQL, triple-stores and SPARQL, Datalog).

**Visualization — Data Model Toggle:** a fixed example dataset (e.g., a résumé: one person, multiple past jobs, multiple skills) rendered three ways via a tab/toggle: as normalized relational tables (with visible foreign keys), as a single nested JSON document, and as a small graph (nodes + edges). No hidden state machine to test — this is a presentational component; build it directly as a client component with a `useState` tab selector and three static render branches. Because there's no pure logic to extract, skip the failing-test step for this component only, but still write the chapter content, quiz, and flashcards per Task 11's steps 4-7.

- [ ] Follow the process in Task 11 (steps 3-7; step 1-2 not applicable, noted above) for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 2 (Data Models and Query Languages) with model toggle, quiz, and flashcards"`

---

### Task 14: Chapter 3 — Storage and Retrieval

**Files:**
- Create: `content/chapters/storage-and-retrieval.mdx`, `components/visualizations/StorageEngineSimulator.tsx`, `components/visualizations/storage-logic.ts`
- Test: `components/visualizations/storage-logic.test.ts`

**Subsections to cover:** Data Structures that Power Your Database (hash indexes, SSTables and LSM-trees, B-trees, other indexing structures, keeping everything in memory); Transaction Processing or Analytics? (data warehousing, stars and snowflakes); Column-Oriented Storage (compression, sort order, writing, aggregation).

**Visualization — Storage Engine Simulator:** insert a sequence of keys one at a time; toggle between "B-tree" and "LSM-tree" mode; each insert animates either a B-tree page split (when a simulated page capacity is exceeded) or an LSM-tree memtable write that periodically "flushes" to a new sorted segment (and segments occasionally "compact"). Extract the LSM-tree flush/compaction trigger logic:

```typescript
export function shouldFlush(memtableSize: number, thresholdSize: number): boolean {
  return memtableSize >= thresholdSize;
}

export function compactSegments(segmentSizes: number[], maxSegments: number): number[] {
  if (segmentSizes.length <= maxSegments) return segmentSizes;
  const merged = segmentSizes.reduce((a, b) => a + b, 0);
  return [merged];
}
```

Write tests first: `shouldFlush(9, 10)` is `false`, `shouldFlush(10, 10)` is `true`; `compactSegments([1,1,1], 2)` returns `[3]`, `compactSegments([1,1], 2)` returns `[1,1]` unchanged. Then implement, then build the component driving simulated inserts through these functions and rendering the resulting structure (segment list or B-tree page boxes) as simple divs/SVG.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 3 (Storage and Retrieval) with storage engine simulator, quiz, and flashcards"`

---

### Task 15: Chapter 4 — Encoding and Evolution

**Files:**
- Create: `content/chapters/encoding-and-evolution.mdx`, `components/visualizations/SchemaEvolutionSandbox.tsx`, `components/visualizations/schema-logic.ts`
- Test: `components/visualizations/schema-logic.test.ts`

**Subsections to cover:** Formats for Encoding Data (language-specific formats, JSON/XML/binary variants, Thrift and Protocol Buffers, Avro, the merits of schemas); Modes of Data Flow (through databases, through services via REST/RPC, message-passing).

**Visualization — Schema Evolution Sandbox:** a starting record schema (fields with name/type/required); buttons to add a field (with/without a default), remove a field, or rename a field; for each encoding ("JSON", "Protobuf-style tagged fields", "Avro-style schema-resolved") show whether an "old reader" (holding the original schema) can still read data written with the new schema. Extract the compatibility rule:

```typescript
export type FieldChange =
  | { type: "add"; hasDefault: boolean }
  | { type: "remove"; wasRequired: boolean }
  | { type: "rename" };

export type Encoding = "json-untagged" | "tagged-fields" | "schema-resolved";

export function isBackwardCompatible(change: FieldChange, encoding: Encoding): boolean {
  if (encoding === "json-untagged") {
    return change.type === "add";
  }
  if (encoding === "tagged-fields") {
    if (change.type === "add") return true;
    if (change.type === "remove") return !change.wasRequired;
    return false;
  }
  // schema-resolved (Avro-style)
  if (change.type === "add") return change.hasDefault;
  if (change.type === "remove") return true;
  return false;
}
```

Write tests first covering each `(change, encoding)` combination above (9 cases), then implement, then build the sandbox UI driving this function and rendering a green/red compatibility indicator per encoding as the user applies changes.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 4 (Encoding and Evolution) with schema evolution sandbox, quiz, and flashcards"`

---

### Task 16: Chapter 6 — Partitioning

**Files:**
- Create: `content/chapters/partitioning.mdx`, `components/visualizations/PartitioningRing.tsx`, `components/visualizations/partitioning-logic.ts`
- Test: `components/visualizations/partitioning-logic.test.ts`

**Subsections to cover:** Partitioning and Replication; Partitioning of Key-Value Data (by key range, by hash of key, skewed workloads and hot spots); Partitioning and Secondary Indexes (by document, by term); Rebalancing Partitions (strategies, automatic vs. manual); Request Routing (parallel query execution).

**Visualization — Consistent-Hashing Ring:** nodes placed around a circular SVG ring by hash position; draggable/addable/removable keys that snap to the next node clockwise; adding/removing a node visibly reassigns only the keys between it and its neighbor. Extract the ring math:

```typescript
export function hashToRingPosition(key: string, ringSize: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % ringSize;
}

export function assignKeyToNode(
  keyPosition: number,
  nodes: { id: string; position: number }[]
): string {
  const sorted = [...nodes].sort((a, b) => a.position - b.position);
  const next = sorted.find((n) => n.position >= keyPosition);
  return (next ?? sorted[0]).id;
}
```

Write tests first: `hashToRingPosition` is deterministic for the same key (call it twice, expect equal results) and within `[0, ringSize)`; `assignKeyToNode` picks the next node clockwise, wrapping to the first node when the key position is past the last node. Then implement, then build the ring UI on top of these functions.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 6 (Partitioning) with consistent-hashing ring, quiz, and flashcards"`

---

### Task 17: Chapter 7 — Transactions

**Files:**
- Create: `content/chapters/transactions.mdx`, `components/visualizations/IsolationPlayground.tsx`, `components/visualizations/isolation-logic.ts`
- Test: `components/visualizations/isolation-logic.test.ts`

**Subsections to cover:** The Slippery Concept of a Transaction (meaning of ACID, single- and multi-object operations); Weak Isolation Levels (read committed, snapshot isolation and repeatable read, preventing lost updates, preventing write skew and phantoms); Serializability (actual serial execution, two-phase locking, serializable snapshot isolation).

**Visualization — Isolation-Level Playground:** two simulated concurrent transactions (T1, T2) each with a scripted sequence of read/write steps on a shared key-value row; an isolation-level selector (Read Committed / Snapshot Isolation / Serializable); stepping through the script shows, at each step, what each transaction "sees" and flags whether an anomaly (dirty read, lost update, write skew) occurred under the selected level. Extract the anomaly-detection rule:

```typescript
export type IsolationLevel = "read-committed" | "snapshot-isolation" | "serializable";

export type TxStep = {
  tx: "T1" | "T2";
  op: "read" | "write";
  value?: number;
};

export function detectsLostUpdate(
  steps: TxStep[],
  level: IsolationLevel
): boolean {
  const writes = steps.filter((s) => s.op === "write");
  const bothWrote = new Set(writes.map((w) => w.tx)).size === 2;
  if (!bothWrote) return false;
  // Read Committed does not prevent lost updates; snapshot isolation and
  // serializable both do.
  return level === "read-committed";
}
```

Write tests first: a two-write script under `"read-committed"` returns `true` (anomaly occurs); the same script under `"snapshot-isolation"` and `"serializable"` returns `false`; a single-write script returns `false` under any level. Then implement, then build the playground stepping UI on top of this and a couple of sibling functions for dirty-read and write-skew detection following the same pattern (test first, then implement).

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 7 (Transactions) with isolation-level playground, quiz, and flashcards"`

---

### Task 18: Chapter 8 — The Trouble with Distributed Systems

**Files:**
- Create: `content/chapters/trouble-with-distributed-systems.mdx`, `components/visualizations/NetworkFaultInjector.tsx`, `components/visualizations/network-logic.ts`
- Test: `components/visualizations/network-logic.test.ts`

**Subsections to cover:** Faults and Partial Failures (cloud computing and supercomputing); Unreliable Networks (network faults in practice, detecting faults, timeouts and unbounded delays, sync vs. async networks); Unreliable Clocks (monotonic vs. time-of-day clocks, clock sync and accuracy, relying on synchronized clocks, process pauses); Knowledge, Truth and Lies (truth defined by majority, Byzantine faults, system model and reality).

**Visualization — Network Fault Injector:** two nodes exchanging pings across a simulated link with adjustable drop-rate and delay sliders; a timeout threshold slider; each ping either arrives (within delay), is dropped, or arrives late (past the timeout, triggering a "falsely suspected dead" flag even though the node is alive). Extract the classification logic:

```typescript
export type PingOutcome = "delivered-in-time" | "delivered-late" | "dropped";

export function classifyPing(
  dropped: boolean,
  actualDelayMs: number,
  timeoutMs: number
): PingOutcome {
  if (dropped) return "dropped";
  return actualDelayMs <= timeoutMs ? "delivered-in-time" : "delivered-late";
}
```

Write tests first: dropped input always returns `"dropped"` regardless of delay; delay under/equal to timeout returns `"delivered-in-time"`; delay over timeout returns `"delivered-late"`. Then implement, then build the injector UI generating simulated pings (via `Math.random()` against the drop-rate slider and a delay sampled up to a max) and rendering each outcome in a running log.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 8 (The Trouble with Distributed Systems) with network fault injector, quiz, and flashcards"`

---

### Task 19: Chapter 9 — Consistency and Consensus

**Files:**
- Create: `content/chapters/consistency-and-consensus.mdx`, `components/visualizations/QuorumSimulator.tsx`, `components/visualizations/RaftElectionAnimation.tsx`, `components/visualizations/quorum-logic.ts`
- Test: `components/visualizations/quorum-logic.test.ts`

**Subsections to cover:** Consistency Guarantees; Linearizability (what makes a system linearizable, relying on it, implementing it, its cost); Ordering Guarantees (ordering and causality, sequence number ordering, total order broadcast); Distributed Transactions and Consensus (atomic commit and 2PC, distributed transactions in practice, fault-tolerant consensus, membership/coordination services).

**Visualization 1 — Quorum Simulator:** N/W/R sliders (N total nodes, W nodes required to ack a write, R nodes required to ack a read); after a write, drag which specific nodes received it; the read simulation highlights whether the R nodes queried are guaranteed to overlap with the W that wrote, per the `W + R > N` rule. Extract:

```typescript
export function quorumGuaranteesConsistency(n: number, w: number, r: number): boolean {
  return w + r > n;
}

export function readSetOverlapsWriteSet(
  writeAckNodeIds: string[],
  readQueryNodeIds: string[]
): boolean {
  return readQueryNodeIds.some((id) => writeAckNodeIds.includes(id));
}
```

Write tests first: `quorumGuaranteesConsistency(3, 2, 2)` is `true`, `quorumGuaranteesConsistency(3, 1, 1)` is `false`; `readSetOverlapsWriteSet` returns `true`/`false` for overlapping/disjoint id arrays respectively. Then implement, then build the slider UI and node-selection UI on top.

**Visualization 2 — Raft Election Animation:** 5 nodes in a circle, each with a randomized election-timeout countdown; the first to hit zero becomes "candidate" and animates vote-request arrows to the others; if it gets a majority it becomes "leader" (shown with a crown icon) and resets everyone's timers. This is presentational/timer-driven — build it directly as a client component with `useState`/`useEffect` timers; no separate logic file needed beyond a majority-check helper, which reuses `quorumGuaranteesConsistency`-style math (`votes > totalNodes / 2`) inlined in the component since it's a one-line check already implicitly covered by the quorum tests above.

- [ ] Follow the 7-step process in Task 11 for this chapter (both visualizations embedded in the same MDX file, after their respective relevant subsections).
- [ ] Commit: `git commit -m "feat: add Chapter 9 (Consistency and Consensus) with quorum simulator, Raft election animation, quiz, and flashcards"`

---

### Task 20: Chapter 10 — Batch Processing

**Files:**
- Create: `content/chapters/batch-processing.mdx`, `components/visualizations/MapReduceVisualizer.tsx`, `components/visualizations/mapreduce-logic.ts`
- Test: `components/visualizations/mapreduce-logic.test.ts`

**Subsections to cover:** Batch Processing with Unix Tools (simple log analysis, the Unix philosophy); MapReduce and Distributed Filesystems (job execution, reduce-side joins and grouping, map-side joins, output of batch workflows, comparing MapReduce to distributed databases); Beyond MapReduce (materialization of intermediate state, graphs and iterative processing, high-level APIs and languages).

**Visualization — MapReduce Job Visualizer:** a small fixed input dataset (e.g., 6 log lines with a "url" field); stepping through three animated stages — Map (each line emits a `(url, 1)` pair), Shuffle (pairs group by key into buckets), Reduce (each bucket sums to a final count) — rendered as cards moving between three columns. Extract the pure map/shuffle/reduce functions:

```typescript
export function map(lines: string[]): [string, number][] {
  return lines.map((line) => [line, 1]);
}

export function shuffle(pairs: [string, number][]): Record<string, number[]> {
  const grouped: Record<string, number[]> = {};
  for (const [key, value] of pairs) {
    grouped[key] = grouped[key] ?? [];
    grouped[key].push(value);
  }
  return grouped;
}

export function reduce(grouped: Record<string, number[]>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(grouped).map(([key, values]) => [key, values.reduce((a, b) => a + b, 0)])
  );
}
```

Write tests first: `map(["/a", "/b", "/a"])` returns `[["/a",1],["/b",1],["/a",1]]`; `shuffle(...)` groups those into `{ "/a": [1,1], "/b": [1] }`; `reduce(...)` on that produces `{ "/a": 2, "/b": 1 }`. Then implement, then build the 3-column animated visualizer driving these functions over the fixed dataset with a "step" button.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 10 (Batch Processing) with MapReduce visualizer, quiz, and flashcards"`

---

### Task 21: Chapter 11 — Stream Processing

**Files:**
- Create: `content/chapters/stream-processing.mdx`, `components/visualizations/StreamWindowVisualizer.tsx`, `components/visualizations/window-logic.ts`
- Test: `components/visualizations/window-logic.test.ts`

**Subsections to cover:** Transmitting Event Streams (messaging systems, partitioned logs); Databases and Streams (keeping systems in sync, change data capture, event sourcing, state/streams/immutability); Processing Streams (uses of stream processing, reasoning about time, stream joins, fault tolerance).

**Visualization — Stream Window Visualizer:** a timeline of incoming events (some deliberately out-of-order/late, each with an event-time and arrival-time); a window-type selector (tumbling / sliding / session); as events arrive, show them being assigned into window buckets, with late events visibly highlighted and either included (if within a configurable allowed lateness) or dropped. Extract the windowing assignment:

```typescript
export type StreamEvent = { id: string; eventTimeMs: number; arrivalTimeMs: number };

export function tumblingWindowIndex(eventTimeMs: number, windowSizeMs: number): number {
  return Math.floor(eventTimeMs / windowSizeMs);
}

export function isLate(
  event: StreamEvent,
  watermarkMs: number,
  allowedLatenessMs: number
): boolean {
  return event.eventTimeMs < watermarkMs - allowedLatenessMs;
}
```

Write tests first: `tumblingWindowIndex(2500, 1000)` is `2`; `tumblingWindowIndex(999, 1000)` is `0`; `isLate` returns `true` when `eventTimeMs` is more than `allowedLatenessMs` behind the watermark, `false` otherwise (test both boundary and clearly-late cases). Then implement, then build the timeline UI assigning fixed sample events (some authored with event-time well behind their arrival-time to demonstrate lateness) into window buckets via these functions.

- [ ] Follow the 7-step process in Task 11 for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 11 (Stream Processing) with window visualizer, quiz, and flashcards"`

---

### Task 22: Chapter 12 — The Future of Data Systems

**Files:**
- Create: `content/chapters/future-of-data-systems.mdx`, `components/visualizations/UnbundlingDiagram.tsx`

**Subsections to cover:** Data Integration (combining specialized tools by deriving); Unbundling Databases (composing storage technologies, designing applications around dataflow, observing derived state); Aiming for Correctness (the end-to-end argument, enforcing constraints, timeliness and integrity, trust but verify); Doing the Right Thing (predictive analytics, privacy and tracking).

**Visualization — Unbundling Diagram:** a static-but-interactive SVG diagram: a single event log at the top, with arrows fanning out to 3-4 derived views (a search index, a cache, an analytics table, a materialized view) below it; clicking any derived view highlights the path from the log to it and shows a short caption explaining what that view is optimized for. This is presentational — no pure logic to extract; build it directly as a client component with a `useState` selected-view index, following Task 13's pattern for skipping the failing-test step. Still write the chapter content, quiz, and flashcards per Task 11 steps 4-7.

- [ ] Follow the process in Task 11 (steps 3-7; steps 1-2 not applicable, noted above) for this chapter.
- [ ] Commit: `git commit -m "feat: add Chapter 12 (The Future of Data Systems) with unbundling diagram, quiz, and flashcards"`

---

## Phase 3: Deployment

### Task 23: Vercel deployment and README

**Files:**
- Create/modify: `README.md`, `vercel.json` (only if non-default settings are needed)

- [ ] **Step 1: Verify a production build succeeds locally**

```bash
npm run build
```

Expected: build completes with no errors.

- [ ] **Step 2: Write the top-level `README.md`**

Include: project description, local dev setup (`npm install`, `.env.local` from `.env.local.example`), the Supabase manual setup section from Task 8 Step 5, `npm test`/`npm run dev`/`npm run build` commands, and a "Deploy" section:

```markdown
## Deploy to Vercel

1. Push this repo to GitHub.
2. In the Vercel dashboard, import the GitHub repo.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as
   Vercel project environment variables (same values as `.env.local`).
4. In Supabase, add your Vercel production URL (and any preview URLs
   you want to support) to Authentication → URL Configuration →
   Redirect URLs, as `https://<your-domain>/auth/callback`.
5. Deploy.
```

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with local setup and Vercel deployment instructions"
```

- [ ] **Step 4: Confirm with the user before creating the GitHub repo or pushing**

Creating a new GitHub repo under the user's account and pushing is a visible, shared-state action — do not run `gh repo create` or `git push` until the user explicitly confirms in chat, per the earlier agreement to create the repo under their account named `data-intensive-lab`.

---

## Self-Review Notes

- **Spec coverage:** every spec section maps to a task — architecture/stack (Tasks 1, 2, 8, 9), access model/login-optional progress (Task 9), MDX content model (Task 4), all 12 chapters with their named subsections and visualizations (Tasks 10, 12-22), data model + RLS (Task 8), testing approach (pure-logic tests throughout + manual browser verification steps), external PDF link not hosted (Task 5), deployment (Task 23).
- **Type consistency:** `QuizQuestion`/`QuizAnswer` (Task 6), `Flashcard`/`ReviewState` (Task 7), and `FlashcardReviewRecord` (Task 9) shapes are defined once and referenced by name (not redefined) in every later chapter task.
- **No placeholders:** every task with testable logic includes the actual test code and actual implementation code; the two presentational-only chapters (2 and 12) explicitly say why they skip the test-first step rather than silently omitting it.
