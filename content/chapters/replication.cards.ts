import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const replicationFlashcards: Flashcard[] = [
  {
    id: "leader-follower",
    term: "Leader and followers",
    definition:
      "In leader-based replication, the leader is the single replica that accepts writes from clients; followers apply the leader's stream of changes in order and typically serve read traffic.",
  },
  {
    id: "sync-replication",
    term: "Synchronous replication",
    definition:
      "A mode where the leader waits for one or more followers to confirm they have received a write before reporting success to the client, at the cost of availability if a follower stalls.",
  },
  {
    id: "async-replication",
    term: "Asynchronous replication",
    definition:
      "A mode where the leader confirms a write to the client immediately without waiting for followers, trading durability guarantees for lower latency and higher availability.",
  },
  {
    id: "replication-log",
    term: "Replication log",
    definition:
      "The ordered record of changes produced by the leader (write-ahead log, logical row-based log, or statement log) that followers replay to stay in sync.",
  },
  {
    id: "read-your-writes",
    term: "Read-your-writes consistency",
    definition:
      "A guarantee that a user always sees the effects of their own writes on subsequent reads, even if replication elsewhere in the system is lagging.",
  },
  {
    id: "monotonic-reads",
    term: "Monotonic reads",
    definition:
      "A guarantee that once a user has observed a piece of data at a given point in time, later reads never show them an older version of that data.",
  },
  {
    id: "consistent-prefix-reads",
    term: "Consistent prefix reads",
    definition:
      "A guarantee that if one write happened before another in causal order, any reader who sees the second write also sees the first — preventing effects from appearing before their causes.",
  },
  {
    id: "multi-leader-conflict",
    term: "Write conflict",
    definition:
      "A situation in multi-leader or leaderless replication where two writes to the same data are made concurrently on different nodes, requiring the system to detect and reconcile them.",
  },
  {
    id: "quorum",
    term: "Quorum (W + R > N)",
    definition:
      "In leaderless replication with N replicas, a rule requiring writes to be acknowledged by W replicas and reads to contact R replicas such that W + R > N, guaranteeing read and write sets overlap.",
  },
  {
    id: "hinted-handoff",
    term: "Sloppy quorum and hinted handoff",
    definition:
      "A leaderless-replication technique where writes are temporarily accepted by reachable nodes outside the normal replica set during an outage, then forwarded ('handed off') to the correct replicas once they recover.",
  },
];
