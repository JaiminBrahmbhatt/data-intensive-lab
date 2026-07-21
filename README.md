# Data-Intensive Lab

An interactive web app for learning distributed-systems and data-systems
concepts, based on the ideas in *Designing Data-Intensive Applications*. Each
chapter pairs a written explanation with hand-built interactive
visualizations, a quiz, and flashcards. Sign in with Google (optional) to
sync your progress across devices.

## Local development

```bash
npm install
cp .env.local.example .env.local   # then fill in your Supabase values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup (one-time, manual)

1. Create a project at https://supabase.com/dashboard.
2. In Authentication → Providers, enable Google and follow Supabase's
   guide to configure the Google OAuth client ID/secret.
3. In the SQL editor, run `supabase/migrations/0001_init.sql`.
4. Copy Project Settings → API → Project URL and anon public key into
   `.env.local` (see `.env.local.example`).

## Commands

```bash
npm run dev     # start the dev server
npm test        # run the test suite (vitest)
npm run build   # production build
npm run lint    # lint
```

## Project structure

```
app/                  Next.js App Router routes (pages, auth callback)
components/           quiz, flashcards, auth, layout, and visualization components
content/chapters/     one .mdx + .quiz.ts + .cards.ts per chapter
lib/                  Supabase clients, progress sync
supabase/migrations/  SQL schema for progress sync
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. In the Vercel dashboard, import the GitHub repo.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as
   Vercel project environment variables (same values as `.env.local`).
4. In Supabase, add your Vercel production URL (and any preview URLs
   you want to support) to Authentication → URL Configuration →
   Redirect URLs, as `https://<your-domain>/auth/callback`.
5. Deploy.

## About the book PDF

The site links out to an external copy of the Kleppmann book PDF from the
footer rather than hosting it, for copyright reasons.
