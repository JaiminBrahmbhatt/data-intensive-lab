# data-intensive-lab — Interactive DDIA Learning App

## Purpose

An interactive web app for learning, testing, and reinforcing the concepts in Martin
Kleppmann's *Designing Data-Intensive Applications* (DDIA). Every chapter gets a page
with a thorough written explanation, one hand-built interactive visualization of the
chapter's core mechanism, a quiz, and flashcards. Built for visual learners — the
visualization is the centerpiece of each page, not an afterthought.

Non-goal for v1: an AI chat / RAG interface over the book. Q&A is static, pre-authored
flashcards. Also non-goal: hosting the book's PDF ourselves — we link out to a public
copy rather than redistribute copyrighted content.

## Content depth principle

Each chapter page must cover the **actual core concepts and subsections of that
chapter**, not a watered-down 3-bullet summary. The chapter's own table-of-contents
subsections are the checklist for what the page must address. For example, the
Replication chapter must cover leaders/followers, sync vs. async replication, setting
up new followers, handling node outages, replication log implementation, the three
replication-lag problem categories (read-your-writes, monotonic reads, consistent
prefix reads), multi-leader replication and write conflicts, replication topologies,
and leaderless replication (quorums, sloppy quorums/hinted handoff, detecting
concurrent writes) — not just "leaders replicate to followers."

All written content is original explanation authored for this app, not copied text
from the book.

**Depth bar:** every subsection listed in the chapter table below gets its own
labeled section on the page with a full explanation (mechanism, why it matters,
trade-offs, and a concrete example) — not a single summary sentence. A chapter page
reads like a thorough technical article, roughly 1,500-2,500 words of prose across
its subsections, before the quiz and flashcards. Reviewers should be able to check
off every subsection in the table against a corresponding heading on the page.

## Architecture

- **Framework:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Content:** MDX — one `.mdx` file per chapter under `content/chapters/`, mixing
  prose with embedded interactive React components (`<ReplicationSimulator />`, etc.)
- **Hosting:** Vercel
- **Auth + DB:** Supabase — Google OAuth for sign-in, Postgres for synced progress
- **Access model:** All content (explanations, visualizations, quizzes, flashcards) is
  browsable without an account. Signing in with Google is only required to persist
  quiz/flashcard progress across devices. Logged-out progress falls back to
  `localStorage` with a "sign in to save" prompt.
- **External reference:** each chapter page and the site footer link out to a public
  copy of the book PDF (user-supplied URL) for readers who want the full source text.
  We do not host or embed the PDF file in this repo.

## Page structure (per chapter)

1. Header: chapter number/title, estimated read time
2. Full written explanation, organized under the chapter's real subsections
   (progressive disclosure via collapsible sections so the page doesn't feel like a
   wall of text before reaching the visualization)
3. **Interactive visualization** — large, prominent, front-and-center placement; a
   hand-built SVG/canvas + React state component demonstrating the chapter's central
   mechanism (not a generic chart)
4. Quiz — 6-10 questions (multiple choice + short answer mix) covering the chapter's
   subsections, with explanations shown on incorrect answers
5. Flashcards — 8-12 term/concept flashcard pairs for spaced review
6. Link to external PDF for the full chapter text

## Chapters and visualizations

| # | Chapter | Core subsections to cover | Visualization |
|---|---------|---------------------------|----------------|
| 1 | Reliable, Scalable, Maintainable Apps | Reliability (hardware/software/human faults), Scalability (describing load & performance, coping strategies), Maintainability (operability, simplicity, evolvability) | Load simulator: adjustable request rate/fanout, live p50/p95/p99 latency chart |
| 2 | Data Models & Query Languages | Relational vs. document model, object-relational mismatch, many-to-one/many-to-many, query languages (declarative, MapReduce), graph models (property graphs, Cypher, triple-stores/SPARQL, Datalog) | Toggle relational/document/graph views of the same dataset, showing how a query changes shape |
| 3 | Storage & Retrieval | Hash indexes, SSTables/LSM-trees, B-trees, other indexing structures, OLTP vs. analytics, column-oriented storage | B-tree vs. LSM-tree write/read animation — insert keys, watch page splits vs. compaction |
| 4 | Encoding & Evolution | Language-specific formats, JSON/XML/binary, Thrift/Protobuf, Avro, schema evolution, dataflow through DBs/services/messages | Schema evolution sandbox: add/remove/rename a field, see which encodings break old readers |
| 5 | Replication | Leaders/followers, sync vs async, new followers, node outages, replication log implementation, replication lag (read-your-writes, monotonic reads, consistent prefix), multi-leader (conflicts, topologies), leaderless (quorums, hinted handoff, concurrent writes) | Leader/follower cluster with adjustable lag; toggle sync/async; kill a node and watch failover |
| 6 | Partitioning | Partitioning + replication, key-range vs. hash partitioning, skew/hot spots, secondary indexes (by document/term), rebalancing strategies, request routing | Consistent-hashing ring — add/remove nodes, drag keys, watch rebalancing and hot spots |
| 7 | Transactions | ACID meaning, single/multi-object ops, weak isolation levels (read committed, snapshot isolation, lost updates, write skew/phantoms), serializability (serial execution, 2PL, SSI) | Isolation-level playground: run two concurrent transactions under different isolation levels, see anomalies occur or get prevented |
| 8 | The Trouble with Distributed Systems | Faults & partial failures, unreliable networks, unreliable clocks (monotonic vs time-of-day, sync/accuracy, process pauses), knowledge/truth/lies, Byzantine faults, system models | Network fault injector: drop/delay packets between nodes, watch timeout behavior and false failure detection |
| 9 | Consistency & Consensus | Linearizability, ordering guarantees (causality, sequence numbers, total order broadcast), distributed transactions (2PC), fault-tolerant consensus, coordination services | Quorum read/write simulator (N/W/R sliders) + simplified Raft leader-election animation |
| 10 | Batch Processing | Unix tools philosophy, MapReduce + distributed filesystems, reduce-side vs map-side joins, output of batch workflows, beyond MapReduce (materialization, graphs, high-level APIs) | MapReduce job visualizer: watch map → shuffle → reduce stages process a small dataset |
| 11 | Stream Processing | Messaging systems, partitioned logs, databases and streams (CDC, event sourcing), processing streams (time, windows, joins), fault tolerance | Event stream with windowing controls (tumbling/sliding/session) showing late/out-of-order event handling |
| 12 | The Future of Data Systems | Unbundling databases, deriving multiple views from one dataset, aiming for correctness, doing the right thing | Interactive diagram of data flowing from a log through batch/stream processors into multiple derived views |

## Data model (Supabase/Postgres)

- `users` — managed by Supabase Auth (Google OAuth)
- `chapter_progress` (user_id, chapter_slug, completed_at)
- `quiz_attempts` (user_id, chapter_slug, question_id, correct, answered_at)
- `flashcard_reviews` (user_id, chapter_slug, card_id, last_reviewed_at)

Row-level security on all tables scoped to `auth.uid()`.

## Testing / verification

- TypeScript typecheck across the app
- Unit tests for pure simulation logic (consistent hashing, quorum overlap math,
  isolation-anomaly detection, quiz scoring)
- Each chapter's visualization manually driven in the browser to confirm correct
  behavior before considering the chapter done
- Lint pass before commits

## Deployment

- Vercel project connected to the new GitHub repo `data-intensive-lab`
- Supabase project for Postgres + Google OAuth (env vars in Vercel)
- Repo created under the user's GitHub account; not pushed until the user confirms
