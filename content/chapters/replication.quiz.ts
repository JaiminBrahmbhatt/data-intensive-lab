import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const replicationQuizQuestions: QuizQuestion[] = [
  {
    id: "replication-leaders-followers",
    prompt:
      "In leader-based (single-leader) replication, where are writes accepted?",
    choices: [
      "On whichever replica the client happens to connect to",
      "Only on the leader, which then streams the change to its followers",
      "On any follower, which then forwards the write to the leader",
      "Writes are broadcast to all replicas simultaneously with no ordering",
    ],
    correctIndex: 1,
    explanation:
      "A single node is designated leader and is the only replica that accepts writes directly from clients. Followers receive and apply the same sequence of changes from the leader, which is what keeps them consistent with it.",
  },
  {
    id: "replication-sync-async",
    prompt:
      "What is the main practical cost of making replication fully synchronous to every follower?",
    choices: [
      "Followers end up with a completely different schema than the leader",
      "A single slow, unreachable, or crashed follower can block every write on the leader",
      "It becomes impossible to detect write conflicts",
      "The leader can no longer accept reads",
    ],
    correctIndex: 1,
    explanation:
      "If the leader must wait for acknowledgment from every follower before confirming a write, availability of the whole system becomes hostage to the least reliable follower. This is why fully synchronous replication to many nodes is rare in practice.",
  },
  {
    id: "replication-new-followers",
    prompt:
      "Why is a simple file copy not enough to bring a brand-new follower online?",
    choices: [
      "File copies always corrupt binary data",
      "The copy reflects the dataset at one instant, but the leader keeps accepting writes after that instant, so the new follower needs a way to catch up on everything that happened since",
      "New followers cannot read any file format written by a leader",
      "It is technically possible but forbidden by replication protocols",
    ],
    correctIndex: 1,
    explanation:
      "Standard practice is to take a consistent snapshot, note the leader's log position at that moment, load the snapshot onto the new follower, then replay every change recorded after that position until the follower is caught up.",
  },
  {
    id: "replication-node-outages",
    prompt:
      "After a follower crashes and later restarts, how does it typically catch back up?",
    choices: [
      "It requests a fresh full snapshot every single time, regardless of how long it was down",
      "It keeps a record of the last transaction it processed and asks the leader to resume streaming changes from that point",
      "It waits for a human operator to manually copy over new rows",
      "It simply resumes serving reads with no attempt to catch up",
    ],
    correctIndex: 1,
    explanation:
      "Because followers process the replication log in order, a follower only needs to know where it left off. On recovery it reconnects and requests everything the leader has recorded since that position.",
  },
  {
    id: "replication-log-implementation",
    prompt:
      "What is a notable downside of replicating by shipping the low-level write-ahead log (WAL) instead of a higher-level, row-based logical log?",
    choices: [
      "WAL entries are always larger than logical log entries",
      "WAL format is tied closely to the specific storage engine version, so leader and followers often can't run different storage engine versions and zero-downtime upgrades become harder",
      "WAL shipping cannot be used for asynchronous replication",
      "WAL entries can't include enough information to reconstruct changes",
    ],
    correctIndex: 1,
    explanation:
      "Because the WAL describes changes at the level of disk blocks or pages, it is intimately coupled to the storage engine's internal format. A logical (row-based) log describing changes in terms of table rows is more storage-engine-agnostic and easier to consume by external systems.",
  },
  {
    id: "replication-lag-read-your-writes",
    prompt:
      "A user updates their profile and is immediately redirected to a page that reads from a lagging follower, showing the stale profile. Which guarantee is designed to prevent exactly this?",
    choices: [
      "Monotonic reads",
      "Consistent prefix reads",
      "Read-your-writes consistency",
      "Eventual consistency",
    ],
    correctIndex: 2,
    explanation:
      "Read-your-writes consistency guarantees that once a user has made a write, any subsequent read they perform reflects that write — typically implemented by routing their own post-write reads to the leader, or to a follower known to be caught up past that write.",
  },
  {
    id: "replication-multi-leader",
    prompt:
      "What is the central new problem that multi-leader replication introduces compared to single-leader replication?",
    choices: [
      "Followers can no longer serve read traffic",
      "Two clients can write to different leaders concurrently and produce conflicting changes to the same data, which must be detected and resolved",
      "It becomes impossible to add more replicas",
      "Multi-leader systems cannot tolerate any node failures",
    ],
    correctIndex: 1,
    explanation:
      "Because more than one node can accept writes independently, two writes to the same record can happen on different leaders before either has heard about the other, creating a conflict that the system must detect and resolve somehow.",
  },
  {
    id: "replication-leaderless-quorum",
    prompt:
      "In a leaderless system with N replicas, a write quorum of W, and a read quorum of R, why does choosing W + R > N help a read return up-to-date data?",
    choices: [
      "It guarantees every replica is always fully caught up",
      "It guarantees that the set of replicas contacted for a write and the set contacted for a read must overlap in at least one node, so at least one replica in the read set has the latest write",
      "It has no real effect; it is only a performance tuning knob",
      "It eliminates the need for conflict detection entirely",
    ],
    correctIndex: 1,
    explanation:
      "With overlapping quorums, any read set is guaranteed to intersect any prior write set in at least one replica, so the read has a chance to see the newest value (assuming the client can identify which returned value is newest, e.g. via version numbers).",
  },
];
