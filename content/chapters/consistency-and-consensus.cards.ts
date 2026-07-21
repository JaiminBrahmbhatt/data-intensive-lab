import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const consistencyAndConsensusFlashcards: Flashcard[] = [
  {
    id: "replica-consistency",
    term: "Replica consistency",
    definition:
      "How much the different copies of the same data are allowed to disagree, and for how long — the specific kind of consistency this chapter is about, distinct from ACID consistency or the C in CAP.",
  },
  {
    id: "linearizability",
    term: "Linearizability",
    definition:
      "A guarantee that every operation appears to take effect atomically at a single point in time, consistent with real-time order, so the system behaves as though there were only one copy of the data and every client agrees on results.",
  },
  {
    id: "quorum-write-read",
    term: "Quorum (W + R > N)",
    definition:
      "A configuration where W nodes must acknowledge a write and R nodes must be consulted on a read, out of N total; when W + R > N, any write set and any read set are mathematically guaranteed to share at least one node.",
  },
  {
    id: "cap-tradeoff",
    term: "Linearizability vs. availability (CAP tension)",
    definition:
      "A linearizable system cannot serve reads or writes from a minority partition during a network split without risking a stale or contradictory answer, so it must refuse to respond there — trading availability for the consistency guarantee.",
  },
  {
    id: "causal-consistency",
    term: "Causal consistency",
    definition:
      "A weaker, cheaper guarantee than linearizability that only requires operations which are causally related to be observed in the same order by everyone, while unrelated operations can be observed in different orders by different clients.",
  },
  {
    id: "lamport-timestamp",
    term: "Lamport timestamp",
    definition:
      "A logical sequence number combining a per-node counter with the node's ID as a tiebreaker, generated so that if one operation causally depends on another, its number is guaranteed to be higher — without requiring a single leader or real clock time.",
  },
  {
    id: "total-order-broadcast",
    term: "Total order broadcast",
    definition:
      "A guarantee that every node delivers every message in the exact same order, with none skipped or reordered — equivalent in difficulty to consensus, and sufficient to build a replicated state machine where every replica ends up in the same state.",
  },
  {
    id: "two-phase-commit",
    term: "Two-phase commit (2PC)",
    definition:
      "An atomic commit protocol where a coordinator first asks every participant to prepare (vote yes/no on being able to commit) and only sends the final commit if every participant votes yes; a coordinator crash after collecting votes can leave participants blocked holding their locks indefinitely.",
  },
  {
    id: "consensus",
    term: "Consensus",
    definition:
      "The problem of getting a set of nodes, any of which might crash or become unreachable, to agree on a single value that sticks — requiring agreement (everyone decides the same value), validity (the value came from an actual proposal), and termination (a decision is eventually reached).",
  },
  {
    id: "coordination-service",
    term: "Coordination service",
    definition:
      "A dedicated system such as ZooKeeper, etcd, or Consul that runs consensus internally and exposes the result as higher-level primitives — a linearizable key-value store, distributed locks, leader election, and cluster membership — so applications don't need to implement consensus themselves.",
  },
];
