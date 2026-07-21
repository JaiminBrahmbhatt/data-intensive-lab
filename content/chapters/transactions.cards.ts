import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const transactionsFlashcards: Flashcard[] = [
  {
    id: "transaction",
    term: "Transaction",
    definition:
      "A group of reads and writes that the application treats as a single unit, trusting the database to apply all of them or none of them and to shield the transaction from the partial effects of other concurrently running transactions.",
  },
  {
    id: "acid",
    term: "ACID",
    definition:
      "Atomicity, Consistency, Isolation, Durability. Atomicity, isolation, and durability are guarantees the database itself implements; consistency refers to the application's own invariants, which the database can only help preserve, not enforce on its own.",
  },
  {
    id: "single-vs-multi-object",
    term: "Single-object vs. multi-object operations",
    definition:
      "Storage engines already guarantee atomicity and isolation for a single write to a single record without an explicit transaction; multi-object transactions extend that same all-or-nothing guarantee to a group of reads and writes spanning several objects.",
  },
  {
    id: "read-committed",
    term: "Read committed",
    definition:
      "An isolation level guaranteeing no dirty reads (never seeing another transaction's uncommitted write) and no dirty writes (never overwriting another transaction's uncommitted write), typically implemented with short-lived write locks and remembered old committed values for readers.",
  },
  {
    id: "snapshot-isolation",
    term: "Snapshot isolation",
    definition:
      "An isolation level giving each transaction a consistent view of the whole database as of when it began, typically implemented with multi-version concurrency control (MVCC), preventing a transaction from seeing two different committed values for the same row read twice.",
  },
  {
    id: "lost-update",
    term: "Lost update",
    definition:
      "An anomaly where two transactions each read the same value, compute a new value from it, and write back — the second write silently overwrites the first because it was computed from an already-stale read; snapshot isolation prevents it via mechanisms like first-committer-wins.",
  },
  {
    id: "write-skew",
    term: "Write skew",
    definition:
      "A generalization of the lost update where two transactions read overlapping data, decide independently on an action, and each write to a *different* object, so no same-row conflict exists for snapshot isolation to catch even though the combined writes violate an invariant.",
  },
  {
    id: "phantom",
    term: "Phantom",
    definition:
      "The insert-triggered form of write skew: a transaction checks a condition across a set of rows and then inserts a new row, but the row that would have failed a concurrent transaction's identical check doesn't exist yet when that check runs, so both inserts succeed and the guarded condition ends up violated.",
  },
  {
    id: "two-phase-locking",
    term: "Two-phase locking (2PL)",
    definition:
      "A serializability mechanism where a transaction acquires shared or exclusive locks throughout a growing phase and releases none until commit (its shrinking phase), using predicate locks on abstract conditions rather than just existing rows to also prevent phantoms; trades throughput under contention for strict correctness.",
  },
  {
    id: "ssi",
    term: "Serializable snapshot isolation (SSI)",
    definition:
      "An optimistic approach to serializability built on ordinary snapshot isolation: transactions run without blocking on locks, while the database tracks dependencies between concurrent transactions and aborts one at commit time if a dependency pattern that could break serializability is detected.",
  },
];
