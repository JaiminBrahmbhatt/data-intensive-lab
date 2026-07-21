import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const partitioningQuizQuestions: QuizQuestion[] = [
  {
    id: "part-vs-replication",
    prompt:
      "How does partitioning relate to replication in a typical distributed database?",
    choices: [
      "They are the same mechanism under two different names",
      "Partitioning splits data across nodes so no single node has to hold or serve all of it, while replication keeps multiple copies of each partition for fault tolerance; the two are usually combined, with each partition replicated independently",
      "Partitioning replaces the need for replication entirely",
      "Replication must always be set up before a database can be partitioned",
    ],
    correctIndex: 1,
    explanation:
      "Partitioning and replication solve different problems and are typically layered together: each partition gets its own leader-follower replication group, so a node can be the leader for some partitions and a follower for others.",
  },
  {
    id: "part-key-range-tradeoff",
    prompt:
      "What is the main advantage of key-range partitioning, and what workload pattern undermines it?",
    choices: [
      "It makes range queries cheap since matching keys sit contiguously on few partitions, but it can concentrate writes on one partition when keys are generated in a clustered or sequential pattern, like a timestamp for 'now'",
      "It guarantees perfectly even load no matter what the write pattern looks like",
      "It makes point lookups by primary key impossible",
      "It requires every partition to be the same physical size",
    ],
    correctIndex: 0,
    explanation:
      "Key-range partitioning keeps range queries efficient because matching records stay contiguous, but if writes cluster around one part of the range — like timestamps that are always 'now' — they all land on whichever partition currently owns that slice of the range.",
  },
  {
    id: "part-request-routing-patterns",
    prompt:
      "What are the three patterns the chapter describes for routing a client's request to the node holding the right partition?",
    choices: [
      "Send the request to any node and let it forward to the right one; go through a dedicated routing tier; or make clients partition-aware so they route directly themselves",
      "Always broadcast every request to every node in the cluster and discard the extra responses",
      "Only ever contact the node that was up during the previous request",
      "Route every request through the partition that owns the alphabetically first key",
    ],
    correctIndex: 0,
    explanation:
      "The chapter describes three patterns: forwarding through any node contacted at random, routing through a dedicated tier that tracks partition ownership, or making clients themselves partition-aware so they can route directly without an extra hop.",
  },
  {
    id: "part-consistent-hashing",
    prompt:
      "What is the key property of consistent hashing that makes it useful for rebalancing?",
    choices: [
      "It guarantees every partition is exactly the same size at all times",
      "Adding or removing a node only reassigns the keys between that node and its nearest neighbor on the ring, leaving every other key's ownership untouched",
      "It eliminates the need for a hash function entirely",
      "It requires recomputing every key's partition assignment whenever any node changes",
    ],
    correctIndex: 1,
    explanation:
      "Because nodes and keys are placed on a fixed ring by hash position, and a key belongs to the next node clockwise, adding or removing a node only changes the keys between that node and its neighbor — a small, localized reassignment rather than a full reshuffle.",
  },
  {
    id: "part-hot-spot",
    prompt:
      "Why can a good hash function still fail to prevent a hot spot, as in the flash-sale example from the chapter?",
    choices: [
      "Hash functions cannot be applied to strings",
      "Hashing evens out load across different keys, but every request for the same key — like one product id during a flash sale — always hashes to the same partition, so uneven demand for one specific key still concentrates on one partition",
      "Hot spots only occur under key-range partitioning, never under hash partitioning",
      "Hashing always assigns identical keys to different partitions on every request",
    ],
    correctIndex: 1,
    explanation:
      "Hashing distributes distinct keys evenly, but it can't help when demand itself is concentrated on one key — every request for that key hashes to the same value and lands on the same partition regardless of how well-distributed the hash function is in general.",
  },
  {
    id: "part-local-vs-global-index",
    prompt:
      "What's the core tradeoff between document-partitioned (local) and term-partitioned (global) secondary indexes?",
    choices: [
      "Local indexes keep writes cheap (touching only the record's own partition) but require scatter-gather across every partition on reads; global indexes keep reads cheap by routing straight to the relevant partition but often require writes to touch multiple partitions and update asynchronously",
      "Local indexes are always faster for both reads and writes",
      "Global indexes eliminate the need for any indexing at all",
      "There is no difference between the two approaches",
    ],
    correctIndex: 0,
    explanation:
      "A local index only ever touches the partition a record already lives on when writing, but a read has to fan out to every partition since matches could be anywhere. A global index partitioned by term makes reads for that term cheap, but a single record's write can touch several term partitions, often applied asynchronously.",
  },
  {
    id: "part-rebalancing-strategies",
    prompt:
      "What is the advantage of dynamic partitioning over a fixed partition count decided at cluster creation?",
    choices: [
      "Dynamic partitioning requires no rebalancing logic whatsoever",
      "A fixed partition count chosen up front can be wrong for a dataset that grows far beyond what was originally anticipated; dynamic partitioning splits and merges partitions as data grows and shrinks, so the count adapts over time",
      "Dynamic partitioning guarantees automatic rebalancing is always safe to run",
      "Dynamic partitioning means partitions never need to move between nodes",
    ],
    correctIndex: 1,
    explanation:
      "Choosing a fixed partition count in advance locks a system into that choice even if the dataset later grows well beyond expectations. Dynamic partitioning instead splits partitions that grow past a size threshold and merges shrinking ones, similar to how a B-tree splits and merges pages.",
  },
  {
    id: "part-automatic-rebalancing-risk",
    prompt:
      "According to the chapter, why is fully automatic rebalancing risky even though it's convenient?",
    choices: [
      "Automatic rebalancing is always slower than manual rebalancing",
      "Rebalancing is a heavy, network- and disk-intensive operation, and an automated system reacting to what looks like a slow or unhealthy node can start moving data at the worst moment, compounding a transient problem into a bigger one",
      "Automatic rebalancing cannot be combined with any partitioning strategy",
      "Automatic rebalancing always causes permanent data loss",
    ],
    correctIndex: 1,
    explanation:
      "Because rebalancing itself consumes significant network and disk resources, an automated trigger reacting to a temporarily slow or unreachable node risks making things worse by moving load around while the underlying issue is still unclear — which is why many systems keep the decision to execute a rebalance in a human operator's hands.",
  },
];
