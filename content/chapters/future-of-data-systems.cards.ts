import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const futureOfDataSystemsFlashcards: Flashcard[] = [
  {
    id: "data-integration",
    term: "Data integration (by deriving)",
    definition:
      "Keeping several specialized systems in agreement about the same facts by having each derive its own state from one shared, ordered log, instead of receiving separate, uncoordinated writes that can silently drift apart.",
  },
  {
    id: "composing-storage-technologies",
    term: "Composing storage technologies (unbundling)",
    definition:
      "Breaking apart what a conventional database bundles internally — storage, indexing, caching, replication — into independently-run systems that each derive their state from a shared log rather than one program's internals coordinating them.",
  },
  {
    id: "dataflow-application-design",
    term: "Designing applications around dataflow",
    definition:
      "Structuring application logic to maintain its own small view by continuously consuming relevant events from a stream, rather than querying several other services directly and stitching the answers together on every request.",
  },
  {
    id: "observing-derived-state",
    term: "Observing derived state",
    definition:
      "Subscribing to updates in a derived view as they happen, instead of repeatedly issuing one-time queries and hoping to poll often enough to avoid staleness.",
  },
  {
    id: "end-to-end-argument",
    term: "End-to-end argument",
    definition:
      "The principle that a correctness guarantee spanning two endpoints of an operation can only truly be provided by those endpoints, since intermediate layers each verify only their own narrower job — illustrated by a photo-backup app comparing a hash taken before upload against a hash of what was actually stored.",
  },
  {
    id: "enforcing-constraints",
    term: "Enforcing constraints",
    definition:
      "Guaranteeing something like 'only one checkout at a time for this copy' by routing every event about that copy through a single ordering point, so conflicting concurrent attempts can be resolved by which one was appended first.",
  },
  {
    id: "timeliness-vs-integrity",
    term: "Timeliness vs. integrity",
    definition:
      "Timeliness is how promptly a system reflects a write that already happened; integrity is whether data is ever wrong, duplicated, or contradictory. Integrity failures are more serious because they corrupt every view derived from the same log.",
  },
  {
    id: "trust-but-verify",
    term: "Trust but verify",
    definition:
      "Independently reconciling a derived view's computed state against a fresh recomputation from the log, so a broken derivation pipeline is caught before it silently produces wrong answers.",
  },
  {
    id: "predictive-analytics-ethics",
    term: "Predictive analytics (ethical risk)",
    definition:
      "Training models on an organization's historical decisions risks reproducing and amplifying whatever bias was in those past decisions, especially if the model's own predictions feed back into its future training data, reinforcing an initial bias rather than exposing it.",
  },
  {
    id: "privacy-and-tracking",
    term: "Privacy and tracking",
    definition:
      "The same event-log architecture that enables useful personalization is also a detailed record of behavior that can be technically easy to repurpose beyond its original collection purpose, creating an asymmetry between what an organization knows and what the person it's about can see or control.",
  },
];
