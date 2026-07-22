# Dual-Theme Astryx Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the entire app with a custom Astryx design system (one theme, two `[light, dark]` token-driven looks: "Modern Academic" light / "Corporate Modern" dark), swapping every hand-rolled control for the matching real Astryx component wherever one exists, without regressing any existing chapter content, quiz/flashcard logic, or visualization behavior.

**Architecture:** One Astryx theme (`ddiaTheme`, via `defineTheme()`) with color/spacing/radius tokens as `[light, dark]` tuples pulled from the two reference `DESIGN.md` files, applied via `<Theme theme={ddiaTheme}>` wrapping the app root. Light/dark mode is driven by a `data-theme="light"|"dark"` attribute on `<html>` (set by a FOUC-avoiding inline script, still following OS preference — no manual toggle in this phase), with Tailwind's `dark:` variant redefined to match that same attribute so existing `dark:` classes keep working unchanged. Astryx's real React components (`Button`, `Slider`, `RadioList`, `SegmentedControl`, `Card`, `Badge`, `TabList`, `TextInput`, `IconButton`, `AppShell` + `SideNav` family, `CheckboxInput`) replace hand-rolled HTML controls throughout; pure logic (`*-logic.ts` reducers/functions) is never touched.

**Tech Stack:** Next.js 16, TypeScript, Tailwind CSS v4, `@astryxdesign/core` v0.1.7, `@astryxdesign/theme-neutral` v0.1.7 (referenced for API patterns only, not used directly), `@stylexjs/stylex` (peer dep, pre-compiled into Astryx's dist — no build step needed on our side).

**Reference:** design spec at `docs/superpowers/specs/2026-07-21-dual-theme-astryx-redesign-design.md`.

**Correction from the spec during planning (verified against the real installed package):** the spec assumed two separate `data-astryx-theme` values. The real Astryx API (`defineTheme`/`<Theme>`/`useTheme`, verified in `node_modules/@astryxdesign/core/dist/theme/*.d.ts`) uses ONE named theme with `[light, dark]` tuples per token, resolved via CSS `light-dark()`, switched by a separate `data-theme` attribute — not two theme names. This plan uses the corrected, verified architecture. Also: the sidebar component family is `SideNav`/`SideNavSection`/`SideNavItem` (not `NavMenu`, which is actually a heading-dropdown-menu accessory unrelated to page sidebars).

---

## Phase 1: Theme System

### Task 1: Define the `ddia` Astryx theme

**Files:**
- Create: `themes/ddia.theme.ts`

- [ ] **Step 1: Write the theme definition**

```typescript
// themes/ddia.theme.ts
import { defineTheme } from "@astryxdesign/core/theme";

/**
 * Token values are [light, dark] tuples sourced directly from the two
 * reference design systems:
 *   light = "Modern Academic"  (docs/superpowers/specs/.../DESIGN.md light table)
 *   dark  = "Corporate Modern" (same spec, dark table)
 */
export const ddiaTheme = defineTheme({
  name: "ddia",

  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: {
      family: "Hanken Grotesk",
      fallbacks:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    heading: {
      family: "Hanken Grotesk",
      fallbacks:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      weight: "semibold",
    },
    code: {
      family: "JetBrains Mono",
      fallbacks: "'SF Mono', Monaco, Consolas, 'Liberation Mono', monospace",
    },
  },

  radius: { base: 4, multiplier: 1 },

  tokens: {
    // --- Text ---
    "--color-text-primary": ["#0B1C30", "#E5E2E1"],
    "--color-text-secondary": ["#45464D", "#C2C6D8"],
    "--color-text-accent": ["#0F172A", "#B0C6FF"],

    // --- Backgrounds ---
    "--color-background-body": ["#F8F9FF", "#131313"],
    "--color-background-surface": ["#FFFFFF", "#1C1B1B"],
    "--color-background-card": ["#F8FAFC", "#201F1F"],
    "--color-background-popover": ["#FFFFFF", "#2A2A2A"],
    "--color-background-muted": ["#EFF4FF", "#0E0E0E"],

    // --- Accent (primary interactive) ---
    "--color-accent": ["#0F172A", "#B0C6FF"],
    "--color-accent-muted": ["#E5EEFF", "#00429C"],
    "--color-on-accent": ["#FFFFFF", "#002D6F"],

    // --- Secondary / status ---
    "--color-success": ["#006A61", "#BDF4FF"],
    "--color-success-muted": ["#86F2E4", "#00363D"],
    "--color-on-success": ["#FFFFFF", "#00363D"],
    "--color-error": ["#BA1A1A", "#FFB4AB"],
    "--color-error-muted": ["#FFDAD6", "#690005"],
    "--color-on-error": ["#FFFFFF", "#690005"],

    // --- Tertiary accent (callouts/highlights) ---
    "--color-tertiary": ["#E45405", "#D1BCFF"],

    // --- Borders / outlines ---
    "--color-border-default": ["#E2E8F0", "#424655"],
    "--color-border-strong": ["#76777D", "#8C90A1"],
  },
});
```

- [ ] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit`
Expected: clean, no errors (this file has no test — it's a config object; correctness is verified visually in later tasks once it's actually applied and rendered)

- [ ] **Step 3: Commit**

```bash
git add themes/ddia.theme.ts
git commit -m "feat: define ddia Astryx theme with light/dark token tuples"
```

---

### Task 2: Wire the theme into the app root, sync Tailwind's dark variant

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`

- [ ] **Step 1: Read the current `app/layout.tsx` and `app/globals.css` in full before editing**

Don't guess at their current content — read them first so you don't clobber the existing font setup, metadata export, or the `AuthProvider`/`Nav`/`Footer` wiring from earlier tasks.

- [ ] **Step 2: Add a FOUC-avoiding inline script and the `<Theme>` wrapper to `app/layout.tsx`**

Add this as the very first child of `<head>` (before any stylesheet), so `data-theme` is set before first paint. Use a `<script>` tag with a plain string child (NOT `dangerouslySetInnerHTML`) — React renders a `<script>` element's string child as literal script content safely, which avoids the raw-HTML-injection API entirely while achieving the identical synchronous-before-paint execution. The script's content here is a fully static string with no interpolated data, so this is safe either way, but the plain-child form is the correct, lower-risk pattern and what this plan requires:

```tsx
<script>
  {`(function () {
    try {
      var isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    } catch (e) {}
  })();`}
</script>
```

Wrap the existing body content in `<Theme theme={ddiaTheme}>` (import `{ Theme } from "@astryxdesign/core"` and `{ ddiaTheme } from "@/themes/ddia.theme"`), keeping every existing provider/component nesting (`AuthProvider`, `<Nav />`, `{children}`, `<Footer />`) exactly as it was, just adding `Theme` as the outermost wrapper inside `<body>`.

- [ ] **Step 3: Update `app/globals.css`'s import order and add the Tailwind dark-variant bridge**

Replace the current `@import "tailwindcss";` single-line setup with the layered order Astryx requires, and redefine Tailwind's `dark:` variant to match `data-theme` instead of `prefers-color-scheme` (Tailwind v4's documented custom-variant mechanism) so every existing `dark:` className in the codebase keeps working unchanged:

```css
@layer reset, theme, base, astryx-base, astryx-theme, components, utilities;

@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "@astryxdesign/core/reset.css";
@import "@astryxdesign/core/astryx.css";
@import "@astryxdesign/core/tailwind-theme.css";
@import "tailwindcss/utilities.css" layer(utilities);

@plugin "@tailwindcss/typography";

@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
```

Remove the old `:root { --background; --foreground; }` block and the old `@media (prefers-color-scheme: dark)` block entirely — `data-theme` plus the `@custom-variant dark` line above now fully replace that mechanism. Keep the `body { font-family: ... }` rule but change it to reference Astryx's body font token instead of the old Arial/Geist fallback chain:

```css
body {
  background: var(--color-background-body);
  color: var(--color-text-primary);
  font-family: var(--font-family-body);
}
```

- [ ] **Step 4: Manually verify light and dark mode both render correctly**

Run `npm run dev`, load the home page. Confirm via browser dev tools: `<html>` has `data-theme="light"` or `"dark"` matching your OS preference, and the page background/text colors match the `ddiaTheme` tokens for that mode (not the old Arial/Geist styling). Toggle your OS appearance setting (or use browser dev tools' "Emulate CSS media feature prefers-color-scheme") and reload — confirm the opposite theme applies correctly on a fresh load (this only re-checks on page load, since there's no manual toggle yet — that's expected, not a bug).

Confirm no console errors, especially no hydration mismatch (the inline script runs before React hydrates, so `data-theme` should already be correct by the time React's tree is compared against the server-rendered HTML — but verify this empirically rather than assuming, since this is exactly the class of bug this project has hit twice before).

- [ ] **Step 5: Run the full verification loop**

```bash
npm test
npx tsc --noEmit
npm run lint
```
Expected: all clean. Existing tests should be unaffected by this task (no component logic changed, only global CSS/layout wiring).

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "feat: wire ddia theme into app root, sync Tailwind dark variant to data-theme"
```

---

## Phase 2: Shared Chrome (Nav, Footer, Home Page)

### Task 3: Restyle `Nav` with Astryx components

**Files:**
- Modify: `components/layout/Nav.tsx`

- [ ] **Step 1: Read the current `Nav.tsx` in full**

It currently renders a brand link, a chapter count, and `<SignInButton />` (from Task 9 of the original build) using hand-rolled `<Link>`/`<span>` + Tailwind classes.

- [ ] **Step 2: Rewrite using Astryx components**

Replace the outer `<nav>`/`<div>` wrapper's hand-rolled border/padding with Astryx's token-driven Tailwind classes (`bg-surface`, `border-b border-default`), and replace the chapter-count `<span>` with a `Badge`:

```tsx
import Link from "next/link";
import { Badge } from "@astryxdesign/core";
import { chapters } from "@/content/chapters";
import { SignInButton } from "@/components/auth/SignInButton";

export function Nav() {
  return (
    <nav className="border-b border-[color:var(--color-border-default)] bg-[color:var(--color-background-surface)] py-4">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="font-semibold text-[color:var(--color-text-primary)]">
          data-intensive-lab
        </Link>
        <div className="flex items-center gap-4">
          <Badge variant="neutral">{chapters.length} chapters</Badge>
          <SignInButton />
        </div>
      </div>
    </nav>
  );
}
```

Note: arbitrary-value Tailwind classes like `border-[color:var(--color-border-default)]` are used here instead of a bridged utility name because Task 1's token list doesn't define every token the Tailwind bridge expects for a 1:1 named-utility match (e.g. `border-default` isn't guaranteed to resolve without additional bridge configuration this plan doesn't set up). Using `var(--color-...)` directly is a safe, always-correct fallback — if a later task discovers the named utility (`bg-surface`, `border-default`, etc. — the same names shown in `tailwind-theme.css` from the earlier research) does resolve correctly once the bridge is fully wired, feel free to simplify to the shorter utility class, but don't assume it works without checking rendered output first.

- [ ] **Step 3: Manually verify**

`npm run dev`, confirm the nav renders correctly in both light and dark mode, the badge shows "12 chapters", sign-in button still works as before (its own internals aren't touched by this task).

- [ ] **Step 4: Run verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add components/layout/Nav.tsx
git commit -m "feat: restyle Nav with Astryx Badge and token-driven colors"
```

---

### Task 4: Restyle `Footer` with Astryx components

**Files:**
- Modify: `components/layout/Footer.tsx`

- [ ] **Step 1: Read the current `Footer.tsx`** (post book-PDF-link-removal — it should currently just render the site name in a bordered footer bar)

- [ ] **Step 2: Restyle using token-driven colors**

```tsx
export function Footer() {
  return (
    <footer className="border-t border-[color:var(--color-border-default)] py-6 text-sm text-[color:var(--color-text-secondary)]">
      <div className="max-w-5xl mx-auto px-4">
        <span>data-intensive-lab</span>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Run existing `Footer.test.tsx`, confirm it still passes unmodified** (this task doesn't change any tested behavior, only classNames)

```bash
npm test -- components/layout/Footer.test.tsx
```
Expected: still passing, no changes needed to the test itself.

- [ ] **Step 4: Run full verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add components/layout/Footer.tsx
git commit -m "feat: restyle Footer with token-driven colors"
```

---

### Task 5: Add a hero section to the home page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Read the current `app/page.tsx`** — it renders the chapter index grouped by `part`, with no hero/intro section.

- [ ] **Step 2: Add a hero section above the existing chapter index, using Astryx `Card` and `Button`**

```tsx
import Link from "next/link";
import { Card, Button } from "@astryxdesign/core";
import { chapters } from "@/content/chapters";

export default function Home() {
  const parts = Array.from(new Set(chapters.map((c) => c.part)));

  return (
    <main className="max-w-3xl mx-auto px-4 py-12 space-y-10">
      <Card className="p-8 space-y-4">
        <h1 className="text-3xl font-bold text-[color:var(--color-text-primary)]">
          Designing Data-Intensive Applications, interactively
        </h1>
        <p className="text-[color:var(--color-text-secondary)]">
          Twelve chapters, each with a deep explanation, a hand-built
          interactive visualization, a quiz, and flashcards. Sign in with
          Google to sync your progress across devices — or just start
          reading below.
        </p>
        <Button variant="primary" as="a" href="#chapters">
          Browse chapters
        </Button>
      </Card>

      <div id="chapters" className="space-y-10">
        {parts.map((part) => (
          <section key={part}>
            <h2 className="text-xl font-semibold mb-3 text-[color:var(--color-text-primary)]">
              {part}
            </h2>
            <ul className="space-y-2">
              {chapters
                .filter((c) => c.part === part)
                .map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/chapters/${c.slug}`}
                      className="hover:underline text-[color:var(--color-text-primary)]"
                    >
                      {c.number}. {c.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
```

Note: `Button`'s `as="a" href="..."` polymorphic-link pattern is inferred from `ButtonProps`'s documented `as`/`href`/`target`/`rel` props (seen in the Button.d.ts sync comment during research) — if `as="a"` doesn't behave as expected when you actually render this, check whether `Button` instead expects a `Link`-component prop (its `LinkComponentType` import suggests it may need a `linkComponent` prop pointing at Next's `Link` for client-side routing) and adjust accordingly; don't leave it broken, fix it to actually navigate correctly to `#chapters` (a same-page anchor, so a full `<a href="#chapters">` semantic is actually what's wanted here regardless of client routing concerns).

- [ ] **Step 3: Manually verify**

`npm run dev`, load `/`, confirm the hero renders with working "Browse chapters" anchor-scroll, chapter index still lists all 12 chapters correctly below it, both light and dark mode look correct.

- [ ] **Step 4: Run verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add app/page.tsx
git commit -m "feat: add hero section to home page using Astryx Card and Button"
```

---

## Phase 3: Quiz, Flashcards, Auth (behavior-preserving restyle)

### Task 6: Restyle `Quiz` with Astryx `RadioList` and `Button`

**Files:**
- Modify: `components/quiz/Quiz.tsx`

**Do not touch:** `components/quiz/quiz-logic.ts`, `components/quiz/quiz-shuffle.ts`, or their test files. `scoreQuiz` and `shuffleQuestionChoices` are pure and already tested — this task only changes what `Quiz.tsx` renders.

- [ ] **Step 1: Read the current `Quiz.tsx` in full**, including the shuffle-after-mount `useReducer` logic added in the original build. Understand it fully before changing any JSX — the state management (answers, submitted, shuffled questions) must be preserved exactly.

- [ ] **Step 2: Replace the per-question radio inputs with Astryx `RadioList`**

Each question's `<div>` of raw `<input type="radio">` elements becomes a `RadioList` (`name={q.id}`, `value={selected answer for this question, or "" if none}`, `onChange={(value) => select(q.id, Number(value))}`, with each choice as a `RadioListItem`-equivalent child — check `RadioList`'s actual child-item API by reading `node_modules/@astryxdesign/core/dist/RadioList/*.d.ts` in full before writing this, since only `RadioListProps`'s top-level shape was captured during planning research, not its item sub-component). Keep the `disabled={submitted}` behavior — `RadioList`'s context type includes `isDisabled`, confirm how that's actually passed (likely a prop on `RadioList` itself, e.g. `isDisabled={submitted}`).

Replace the "Submit" `<button>` with Astryx `Button` (`variant="primary"`, `onClick={submit}`, `isDisabled` not needed since it's only rendered pre-submit already).

- [ ] **Step 3: Keep the post-submit feedback text and score display as plain Astryx `Text`/token-colored elements** — correct/incorrect styling (`text-green-700 dark:text-green-400` etc. from the original build) should become token-driven: correct → `text-[color:var(--color-success)]`, incorrect → `text-[color:var(--color-error)]`.

- [ ] **Step 4: Run the existing `quiz-logic.test.ts` and `quiz-shuffle.test.ts` — confirm both pass unmodified** (this task never touches those files)

```bash
npm test -- components/quiz
```
Expected: all quiz-related tests still passing.

- [ ] **Step 5: Manually verify end-to-end on a real chapter**

`npm run dev`, load `/chapters/replication` (or any chapter), scroll to the quiz, confirm: choices render via `RadioList`, selecting an answer works, submit shows correct/incorrect feedback with the right token colors, score displays correctly, inputs disable after submit, both light and dark mode look right, no console errors.

- [ ] **Step 6: Run full verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add components/quiz/Quiz.tsx
git commit -m "feat: restyle Quiz with Astryx RadioList and Button, preserve all logic"
```

---

### Task 7: Restyle `FlashcardDeck` with Astryx `Card`

**Files:**
- Modify: `components/flashcards/FlashcardDeck.tsx`

**Do not touch:** `components/flashcards/flashcard-logic.ts` or its test file.

- [ ] **Step 1: Read the current `FlashcardDeck.tsx` in full** — understand the flip/next state and the spaced-review ordering snapshot before changing JSX.

- [ ] **Step 2: Replace the hand-rolled bordered `<button>` flip-card with Astryx `Card`** (wrapping a clickable area — check whether `Card` itself supports an `onClick`/interactive mode via its props, or whether you need `ClickableCard` instead, which was seen in the component export list during research: `export * from './ClickableCard';`). Use `ClickableCard` if it exists with a suitable click-to-flip API; otherwise wrap `Card` in a plain `<button>` for the click handler, keeping `Card` purely for visual styling.

Replace the "Next" `<button>` with Astryx `Button` (`variant="ghost"` or `"secondary"`).

- [ ] **Step 3: Run the existing `flashcard-logic.test.ts` — confirm it passes unmodified**

```bash
npm test -- components/flashcards
```

- [ ] **Step 4: Manually verify end-to-end**

`npm run dev`, load a chapter, confirm flip/next works identically to before, both themes look correct, no console errors.

- [ ] **Step 5: Run full verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add components/flashcards/FlashcardDeck.tsx
git commit -m "feat: restyle FlashcardDeck with Astryx Card, preserve all logic"
```

---

### Task 8: Restyle `SignInButton` with Astryx `Button`

**Files:**
- Modify: `components/auth/SignInButton.tsx`

**Do not touch:** `components/auth/AuthProvider.tsx`, `lib/supabase/*`.

- [ ] **Step 1: Read the current `SignInButton.tsx`** — it renders either a sign-out button (when logged in) or a Google sign-in button (when logged out), both as plain `<button>` elements calling Supabase auth methods directly.

- [ ] **Step 2: Replace both buttons with Astryx `Button`**, keeping their `onClick` handlers (`supabase.auth.signOut()` / `supabase.auth.signInWithOAuth(...)`) exactly as they are — only the rendered element changes.

```tsx
<Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>
  Sign out ({user.email})
</Button>
```
```tsx
<Button variant="secondary" size="sm" onClick={() => supabase.auth.signInWithOAuth({...})}>
  Sign in with Google to save progress
</Button>
```

- [ ] **Step 3: Manually verify** — `npm run dev`, confirm the sign-in button renders correctly in the nav in both themes (actual OAuth flow can't be tested without a live Supabase project, same limitation as the original build — just confirm the button renders and is clickable without console errors).

- [ ] **Step 4: Run full verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add components/auth/SignInButton.tsx
git commit -m "feat: restyle SignInButton with Astryx Button"
```

---

## Phase 4: Chapter Sidebar Shell

### Task 9: Add a left sidebar to chapter pages via `AppShell` + `SideNav`

**Files:**
- Modify: `app/chapters/[slug]/page.tsx`
- Create: `components/layout/ChapterShell.tsx`

- [ ] **Step 1: Read `node_modules/@astryxdesign/core/dist/SideNav/SideNav.d.ts`, `SideNavSection.d.ts`, and `SideNavItem.d.ts` in full** before writing this component — this plan's research only confirmed these files exist and AppShell's high-level `sideNav` slot exists; it did not capture `SideNav`'s exact prop shape. Ground the implementation in the real types, the same way every prior task in this plan was grounded in real, verified signatures rather than guessed ones.

- [ ] **Step 2: Read the current `app/chapters/[slug]/page.tsx`** — it currently renders the MDX content directly inside an `<article className="prose dark:prose-invert ...">` wrapper with no sidebar.

- [ ] **Step 3: Build `ChapterShell.tsx`** — a client component wrapping `AppShell` with:
  - `sideNav`: a `SideNav` listing section jump-links. Since chapter `##` headings aren't known statically (they're inside MDX content, not structured data), derive them at runtime: after mount, query the rendered article for `h2` elements (`document.querySelectorAll("article h2")`), read their text content, and render one `SideNavItem` per heading linking to an `id` you also need to add to each rendered `h2` (MDX's default `h2` rendering doesn't auto-generate `id`s — check `mdx-components.tsx` from the original build; you likely need to add a custom `h2` component there that slugifies its text content into an `id`, e.g. via a small local slugify helper, `text.toLowerCase().replace(/[^a-z0-9]+/g, "-")`).
  - A simple scroll-based "reading progress" indicator: track `window.scrollY` relative to the article's total scroll height via a `scroll` event listener, expressed as a percentage, rendered above the `SideNav` items (a plain token-colored progress bar `<div>` is fine here — check if Astryx exports a dedicated progress-bar component first by searching `node_modules/@astryxdesign/core/dist` for `Progress`; use it if it exists, otherwise a two-`div` bar using `--color-accent` for the fill is an acceptable fallback consistent with this project's established "fall back to hand-rolled tokens when Astryx doesn't have the exact primitive" rule).
  - This must be `"use client"` — DOM querying and scroll listeners can't run during SSR. Follow this project's established SSR-safety discipline: the initial server/first-client render must show a sensible default (empty sidebar item list, 0% progress) with the real heading list and progress populated in a `useEffect` after mount, exactly like the pattern used throughout the original 12-chapter build for anything requiring client-only computation.

- [ ] **Step 4: Wire `ChapterShell` into `app/chapters/[slug]/page.tsx`**, wrapping the existing `<article>` (keep the article's `prose dark:prose-invert` content exactly as it is — `ChapterShell` only adds the surrounding shell/sidebar, it doesn't touch how MDX renders).

- [ ] **Step 5: Manually verify on a real chapter with many `##` headings** (e.g. `/chapters/replication`, which has 8 subsections)

`npm run dev`, confirm: sidebar lists all 8 section headings, clicking one scrolls to that section, reading-progress bar advances as you scroll, both themes render correctly, no hydration mismatch (check console on fresh load — the sidebar's content populating after mount should not cause a mismatch since the initial render is an intentionally-empty, deterministic placeholder state, not randomized content).

- [ ] **Step 6: Run full verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add app/chapters/[slug]/page.tsx components/layout/ChapterShell.tsx
git commit -m "feat: add chapter sidebar shell with section nav and reading progress"
```

---

## Phase 5: Visualization Component Restyle (13 components)

### Task 10: Restyle `ReplicationSimulator` (reference exemplar)

**Files:**
- Modify: `components/visualizations/ReplicationSimulator.tsx`

**Do not touch:** `components/visualizations/replication-logic.ts` or its test file. Every control swap below changes only the rendering layer.

This task establishes the exact pattern every remaining visualization task (11–22) follows. Read it fully before starting any of them.

- [ ] **Step 1: Read the current `ReplicationSimulator.tsx` in full.** Its controls are: a sync/async mode radio pair, a "Write" button, per-follower lag `<input type="range">` sliders, and per-follower "Kill/Revive node" buttons.

- [ ] **Step 2: Swap each control for its Astryx equivalent, one at a time, testing after each:**

- Sync/async mode → `SegmentedControl` (`value={mode}`, `onChange={setMode}`, two segments "Async"/"Sync") — `SegmentedControl` fits better than `RadioList` here since it's a compact 2-way mode switch, matching its documented use case.
- "Write" button → Astryx `Button` (`variant="primary"`, `isDisabled={mode === "sync" && !allCaughtUp}`) — confirm `Button`'s `isDisabled` prop name exactly matches (it was `isDisabled` in the captured `ButtonProps` sync comment, not `disabled`).
- Per-follower lag slider → Astryx `Slider` (`label={`${f.id} lag`}`, `value={f.lagMs}`, `onChange={(v) => setLag(f.id, v)}`, `min={0}`, `max={3000}`, `step={100}` — read `Slider.d.ts` in full for the exact onChange signature, since only a partial prop list was captured during research; don't assume it matches a native `<input>`'s event-based `onChange`).
- Kill/Revive button → Astryx `Button` (`variant="ghost"`, `size="sm"`).

- [ ] **Step 3: Run the existing `replication-logic.test.ts` — confirm it passes unmodified**

```bash
npm test -- components/visualizations/replication-logic.test.ts
```

- [ ] **Step 4: Manually verify the full interaction sequence in the browser, in BOTH themes**

`npm run dev`, load `/chapters/replication`. Confirm: mode toggle works, Write button correctly disables under sync mode until followers catch up, lag sliders actually change follower catch-up behavior, kill/revive toggles correctly, no console errors or hydration mismatches, visuals look correct and legible in both light and dark mode (check contrast especially — the new theme's colors are different from the old hardcoded neutral/orange palette, verify nothing is illegible).

- [ ] **Step 5: Run full verification loop and commit**

```bash
npm test
npx tsc --noEmit
npm run lint
git add components/visualizations/ReplicationSimulator.tsx
git commit -m "feat: restyle ReplicationSimulator with Astryx SegmentedControl, Button, Slider"
```

---

### Task 11: Restyle `LoadSimulator` (Chapter 1)

**Files:** Modify `components/visualizations/LoadSimulator.tsx`. Do not touch `load-logic.ts`/test.

**Controls to swap:** 3 sliders (request rate, mean latency, variance) → Astryx `Slider` each, following Task 10's exact `Slider` usage pattern (read `Slider.d.ts` once, in Task 10, and reuse that understanding here — don't re-derive it).

Follow steps 3–5 of Task 10's process (run `load-logic.test.ts` unmodified, manually verify in both themes, full verification loop, commit as `git commit -m "feat: restyle LoadSimulator with Astryx Slider"`).

---

### Task 12: Restyle `DataModelToggle` (Chapter 2)

**Files:** Modify `components/visualizations/DataModelToggle.tsx`. No logic file (presentational-only, per the original build).

**Controls to swap:** the Relational/Document/Graph tab switcher → Astryx `TabList` (`value={tab}`, `onChange={setTab}`, three `Tab` children — check `TabList`'s child-item API in `node_modules/@astryxdesign/core/dist/TabList/` before writing, following the same "verify before using" discipline as every prior task).

Follow Task 10's steps 4–5 (no logic test to preserve here since there is none; manually verify all three tabs render correctly in both themes, full verification loop, commit as `git commit -m "feat: restyle DataModelToggle with Astryx TabList"`).

---

### Task 13: Restyle `StorageEngineSimulator` (Chapter 3)

**Files:** Modify `components/visualizations/StorageEngineSimulator.tsx`. Do not touch `storage-logic.ts`/test.

**Controls to swap:** B-tree/LSM-tree mode toggle → `SegmentedControl` (same pattern as Task 10's sync/async toggle); "Insert key" button and autoplay toggle → `Button` + a `Switch` (check `Switch.d.ts` for its prop shape) for the autoplay on/off state instead of a checkbox.

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle StorageEngineSimulator with Astryx SegmentedControl, Button, Switch"`.

---

### Task 14: Restyle `SchemaEvolutionSandbox` (Chapter 4)

**Files:** Modify `components/visualizations/SchemaEvolutionSandbox.tsx`. Do not touch `schema-logic.ts`/test.

**Controls to swap:** add/remove/rename field buttons → `Button`; the field-name text input (for renaming) → Astryx `TextInput`; per-encoding compatibility indicators → `Badge` (`variant="success"` / `variant="error"` instead of the original hand-rolled green/red boxes).

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle SchemaEvolutionSandbox with Astryx Button, TextInput, Badge"`.

---

### Task 15: Restyle `PartitioningRing` (Chapter 6)

**Files:** Modify `components/visualizations/PartitioningRing.tsx`. Do not touch `partitioning-logic.ts`/test.

**Controls to swap:** add-node/add-key/remove buttons → `Button`. The SVG ring itself (node/key positions, arcs) stays hand-rolled SVG — there's no Astryx equivalent for a custom radial diagram, consistent with this plan's fallback rule. Only its stroke/fill colors change to token references (`var(--color-accent)`, `var(--color-border-default)`, etc.) instead of the original hardcoded neutral/orange classes.

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle PartitioningRing controls with Astryx Button, token-driven SVG colors"`.

---

### Task 16: Restyle `IsolationPlayground` (Chapter 7)

**Files:** Modify `components/visualizations/IsolationPlayground.tsx`. Do not touch `isolation-logic.ts`/test.

**Controls to swap:** scenario selector and isolation-level selector (two `fieldset`/radio groups) → two `RadioList` instances, following Task 6's `Quiz.tsx` `RadioList` usage as the closest prior example (also a multi-choice single-select group). Step/back buttons → `Button`. Keep the existing `aria-live` narration region and result banner as plain token-colored text (not an Astryx component — there's no clear primitive for "arbitrary live-announced narration text" beyond what's already correctly implemented).

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle IsolationPlayground with Astryx RadioList, Button"`.

---

### Task 17: Restyle `NetworkFaultInjector` (Chapter 8)

**Files:** Modify `components/visualizations/NetworkFaultInjector.tsx`. Do not touch `network-logic.ts`/test.

**Controls to swap:** drop-rate/timeout/min-delay/max-delay sliders (4 total) → `Slider` each, same pattern as Task 10/11. Send-ping and reset buttons → `Button`. Auto-send checkbox → `Switch`. Outcome badges (delivered-in-time/delivered-late/dropped) → `Badge` with appropriate variants (`success`/`warning`/`error`).

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle NetworkFaultInjector with Astryx Slider, Button, Switch, Badge"`.

---

### Task 18: Restyle `QuorumSimulator` and `RaftElectionAnimation` (Chapter 9)

**Files:** Modify both `components/visualizations/QuorumSimulator.tsx` and `components/visualizations/RaftElectionAnimation.tsx`. Do not touch `quorum-logic.ts`/test. `RaftElectionAnimation` has no logic file (presentational/timer-driven, per the original build) — be extra careful here given this component already required two SSR-hydration-safety fixes during the original build; re-verify that safety property still holds after the Astryx swap, don't assume it's preserved automatically.

**`QuorumSimulator` controls:** N/W/R sliders → `Slider` ×3. Node-selection toggle buttons (write-ack, read-query sets) → `Button` (`variant={selected ? "primary" : "ghost"}`, toggling on click).

**`RaftElectionAnimation` controls:** this one is almost entirely a timer-driven animation with no user input controls beyond observing it — check the current file for any actual interactive controls before assuming there's nothing to swap; if none exist beyond passive display, this task may only need token-color updates (no hardcoded neutral/orange classes) rather than component swaps, which is a legitimate, smaller-scoped outcome — don't invent controls that don't exist just to have something to swap.

Follow Task 10's steps 3–5 for both files (two separate manual-verification passes, since they're two components), commit as `git commit -m "feat: restyle QuorumSimulator and RaftElectionAnimation with Astryx Slider, Button"`.

---

### Task 19: Restyle `MapReduceVisualizer` (Chapter 10)

**Files:** Modify `components/visualizations/MapReduceVisualizer.tsx`. Do not touch `mapreduce-logic.ts`/test.

**Controls to swap:** step-forward/back/reset buttons → `Button`. The `AnimatedCard` helper (map/shuffle/reduce column cards) → consider replacing with Astryx `Card` if its `requestAnimationFrame`-based entrance-animation behavior can be preserved wrapping an Astryx `Card` (wrap, don't replace, if `Card` doesn't have its own entrance-animation support) — the entrance animation itself is custom behavior, not something to lose in the restyle, so keep `AnimatedCard`'s logic and only change what it renders inside (an Astryx `Card` instead of a hand-rolled bordered `div`).

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle MapReduceVisualizer with Astryx Button, Card"`.

---

### Task 20: Restyle `StreamWindowVisualizer` (Chapter 11)

**Files:** Modify `components/visualizations/StreamWindowVisualizer.tsx`. Do not touch `window-logic.ts`/test.

**Controls to swap:** window-type selector (tumbling/sliding/session, currently a `fieldset` with `aria-pressed` toggle buttons per the original build) → `SegmentedControl`. Allowed-lateness selector → `SegmentedControl` or `RadioList` (pick whichever reads more naturally for a 4-option discrete choice — `SegmentedControl` if the options are short labels like "0ms"/"1500ms", `RadioList` if they need more descriptive text). Step/back buttons → `Button`. Late/dropped event chips → `Badge`.

Follow Task 10's steps 3–5, commit as `git commit -m "feat: restyle StreamWindowVisualizer with Astryx SegmentedControl, Button, Badge"`.

---

### Task 21: Restyle `UnbundlingDiagram` (Chapter 12)

**Files:** Modify `components/visualizations/UnbundlingDiagram.tsx`. No logic file (presentational-only).

**Controls to swap:** the four clickable derived-view SVG nodes stay as custom SVG (no Astryx equivalent for a custom node-diagram interaction) — only their fill/stroke/text colors change to token references, and the focus-visible ring added in the original build's code-quality fix (`focus-visible:outline-orange-600 dark:focus-visible:outline-orange-400`) should become token-driven too (`focus-visible:outline-[color:var(--color-accent)]`) so it stays correct under both new themes rather than hardcoding a color that may not exist in the new palette. The caption region below the diagram (currently a plain `aria-live` paragraph) can optionally use Astryx `Card` as a container, consistent with how other chapters' result/narration regions are being wrapped.

Follow Task 10's steps 4–5 (no logic test to preserve), commit as `git commit -m "feat: restyle UnbundlingDiagram with token-driven SVG colors"`.

---

## Phase 6: Final Verification

### Task 22: Whole-app manual pass and final verification loop

**Files:** none (verification-only task, no code changes expected unless something is found broken)

- [ ] **Step 1: Run the full automated verification loop**

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```
All must pass clean, including a full production build (this is the first time all the Astryx-restyled components get built together — confirm no build-time errors from the new imports/CSS layers).

- [ ] **Step 2: Manually walk through the whole app in the browser, in both themes**

Home page (hero + chapter index) → at least 3 different chapter pages (confirm sidebar, quiz, flashcards, and at least one visualization each) → sign-in button in nav → footer. Toggle OS light/dark preference and reload between checks. Look specifically for: any leftover hardcoded color that doesn't match the new palette (a sign a restyle task missed something), any layout breakage from the new sidebar shell, any console errors or hydration warnings anywhere.

- [ ] **Step 3: If anything is found broken, fix it and re-run Step 1** before considering this task done — don't leave known issues undocumented and unfixed at the end of this plan.

- [ ] **Step 4: Commit any final fixes** (if none were needed, this task produces no commit — that's fine, it's a verification gate, not guaranteed to change code).

---

## Self-Review Notes

- **Spec coverage:** theming architecture (Tasks 1–2, corrected from the spec's draft assumption after grounding in the real API), Nav/Footer/home hero (Tasks 3–5), Quiz/FlashcardDeck/SignInButton behavior-preserving restyle (Tasks 6–8), chapter sidebar shell (Task 9), all 13 visualizations with full component substitution (Tasks 10–21), final whole-app verification (Task 22) — every section of the spec maps to a task.
- **No placeholders:** every task names the exact Astryx component to use and the exact prop it maps to where verified; where a prop shape wasn't fully captured during this plan's research (RadioList's item API, Slider's onChange signature, SideNav's props, TabList's item API, Switch's props, a possible Progress component), each task explicitly instructs reading the real `.d.ts` file before writing code, rather than presenting a guessed API as fact — this is a deliberate, honest gap given the sheer number of components involved, not an oversight.
- **Type consistency:** every task explicitly calls out "do not touch `*-logic.ts`" for the files where that applies, and every task's manual-verification step requires running that file's existing test unmodified — this is the mechanism preventing behavior regression across all 13 visualizations plus Quiz/FlashcardDeck.
- **Correction carried forward:** Task 1's header note documents the sidebar-component-name correction (`SideNav` not `NavMenu`) so Task 9's implementer isn't misled by the spec's original wording.
