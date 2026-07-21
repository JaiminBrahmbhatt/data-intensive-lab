import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const transactionsQuizQuestions: QuizQuestion[] = [
  {
    id: "txn-acid-consistency",
    prompt:
      "Why does the chapter treat the 'C' in ACID differently from the other three letters?",
    choices: [
      "Consistency is an application-level property — the invariants the application defines, like a balance never going negative — that the database can only help preserve through atomicity and isolation, not enforce on its own the way it enforces atomicity, isolation, and durability",
      "Consistency is actually the same thing as isolation, just under a different name",
      "Consistency only matters for single-object operations, never for transactions spanning multiple objects",
      "Consistency is guaranteed automatically by every database regardless of application logic",
    ],
    correctIndex: 0,
    explanation:
      "Atomicity, isolation, and durability are guarantees the database itself implements and enforces. Consistency refers to the application's own invariants, which the database can only help preserve by giving strong enough atomicity and isolation guarantees — a buggy application can still produce inconsistent results even with a perfectly ACID-compliant database.",
  },
  {
    id: "txn-single-vs-multi-object",
    prompt:
      "What gap do multi-object transactions fill that single-object storage engine guarantees don't already cover?",
    choices: [
      "Storage engines can't guarantee atomicity or isolation for even a single row without an explicit transaction",
      "Storage engines already guarantee atomicity and isolation for a single write to a single record on their own; multi-object transactions extend that same all-or-nothing guarantee to a group of reads and writes spanning several objects that need to succeed or fail together",
      "Multi-object transactions are only needed for reads, never for writes",
      "There is no meaningful difference between single-object and multi-object guarantees",
    ],
    correctIndex: 1,
    explanation:
      "A single UPDATE to one row is already atomic and isolated without any explicit transaction, handled by the storage engine itself. Multi-object transactions exist to extend that same guarantee across a group of operations spanning multiple records, like updating both an order and an inventory row together.",
  },
  {
    id: "txn-read-committed",
    prompt:
      "What two guarantees does read committed isolation provide?",
    choices: [
      "A transaction never sees another transaction's uncommitted writes (no dirty reads), and never overwrites another transaction's uncommitted write (no dirty writes)",
      "A transaction always sees a consistent snapshot of the entire database from when it started",
      "A transaction is guaranteed to run as if no other transaction existed at all",
      "A transaction can read committed data but never write any data",
    ],
    correctIndex: 0,
    explanation:
      "Read committed guarantees no dirty reads (never observing another transaction's uncommitted write) and no dirty writes (never overwriting another transaction's uncommitted write). It does not protect against reading the same row twice and getting two different committed values, which snapshot isolation addresses.",
  },
  {
    id: "txn-snapshot-isolation-mvcc",
    prompt:
      "How does snapshot isolation typically get implemented, and what problem does it solve that read committed doesn't?",
    choices: [
      "Via multi-version concurrency control (MVCC), keeping several tagged versions of each row so a transaction reads only what was already committed when it started; this prevents a single transaction from seeing two different committed values for the same record read twice",
      "By locking every row in the database for the duration of any transaction",
      "By preventing any transaction from reading data at all until it commits",
      "By replicating every write synchronously before allowing any read",
    ],
    correctIndex: 0,
    explanation:
      "Snapshot isolation is typically implemented with MVCC: multiple versions of a row are kept, tagged by the transaction that created them, and a transaction sees only versions committed before it began. This fixes the problem where read committed lets a transaction observe different committed values for the same row across two reads within itself.",
  },
  {
    id: "txn-lost-update-prevention",
    prompt:
      "What is 'first-committer-wins,' and what problem does it address?",
    choices: [
      "A rule some databases use under snapshot isolation to prevent lost updates: if two concurrent transactions try to write the same row, the one that commits first succeeds and the second is aborted and forced to retry rather than silently overwriting the first",
      "A rule that always lets the transaction that started first overwrite any later transaction's write",
      "A locking scheme that has nothing to do with lost updates",
      "A way to guarantee durability after a crash",
    ],
    correctIndex: 0,
    explanation:
      "First-committer-wins detects when two concurrent transactions try to write the same row and aborts the second one to commit, rather than letting it silently clobber a value it computed from a now-stale read — directly addressing the lost-update anomaly.",
  },
  {
    id: "txn-write-skew-vs-lost-update",
    prompt:
      "According to the chapter's shared-budget-pool example, why does snapshot isolation fail to prevent write skew even though it prevents lost updates?",
    choices: [
      "Because in write skew, each transaction writes to a different object than the other, so there's never a direct write-write conflict on the same row for snapshot isolation's same-row conflict detection to catch, even though the combination of both writes still violates an invariant",
      "Because snapshot isolation doesn't apply to any write operations",
      "Because write skew only happens with read-only transactions",
      "Because write skew requires locking, which snapshot isolation never uses",
    ],
    correctIndex: 0,
    explanation:
      "Write skew's defining shape is that each transaction reads overlapping data but writes to a *different* object, so there's no same-row conflict for first-committer-wins to detect. In the budget-pool example, two separate transactions each read the same pool balance and then write only their own claim's approval, so both writes succeed even though together they overdraw the pool.",
  },
  {
    id: "txn-phantom-materializing-conflicts",
    prompt:
      "Why can't snapshot isolation catch a phantom write, and what technique does the chapter describe to work around it without moving to serializable isolation?",
    choices: [
      "A phantom involves a row that doesn't exist yet at the time of the conflicting check, so there's no existing row for either transaction to conflict on; one workaround is materializing the conflict — giving the aggregate check something concrete to lock, such as a running per-agent counter row that every insert must touch",
      "Phantom writes are impossible in any database, so no workaround is needed",
      "Snapshot isolation catches phantoms automatically, no workaround needed",
      "The only fix for a phantom is to stop using transactions entirely",
    ],
    correctIndex: 0,
    explanation:
      "A phantom arises from an aggregate check (like a count of an agent's open tickets) followed by an insert that changes what that aggregate would return — since the inserted row doesn't exist when the concurrent check runs, there's no existing row to conflict on. Materializing the conflict, such as routing every insert through a running counter row it must lock, gives the database something concrete to catch the conflict on even before the check would otherwise fail.",
  },
  {
    id: "txn-three-serializable-approaches",
    prompt:
      "What are the three approaches to serializability the chapter describes, and how does SSI differ from two-phase locking (2PL) in its common-case cost?",
    choices: [
      "Actual serial execution, two-phase locking, and serializable snapshot isolation (SSI); unlike 2PL, which makes transactions wait on locks throughout execution, SSI lets transactions run without blocking on ordinary snapshot reads and only aborts a transaction at commit time if a dangerous dependency is detected",
      "Sharding, replication, and caching",
      "2PL is always faster than SSI in every workload",
      "Actual serial execution is only usable for read-only transactions",
    ],
    correctIndex: 0,
    explanation:
      "The chapter covers actual serial execution (running one transaction at a time on a single thread), two-phase locking (acquiring locks throughout a growing phase, releasing only at commit), and SSI (optimistic, snapshot-isolation-based execution that aborts a transaction at commit time if a dangerous read/write dependency is found) — SSI avoids the lock-waiting cost of 2PL in the common, low-contention case.",
  },
];
