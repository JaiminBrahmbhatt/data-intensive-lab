import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const troubleWithDistributedSystemsQuizQuestions: QuizQuestion[] = [
  {
    id: "dist-partial-failure",
    prompt:
      "What does the chapter mean by 'partial failure,' and why is it harder to deal with than a single computer's failure?",
    choices: [
      "Some machines in a distributed system can be healthy while others are unreachable, slow, or misbehaving, and the healthy nodes often can't reliably tell which category an unresponsive node falls into — unlike a single computer, whose failure is usually total and obvious",
      "Partial failure means a program only executes half of its instructions before crashing, which also happens on a single computer",
      "Partial failure only refers to disk failures, never network or process failures",
      "Partial failure is a term for when a distributed system runs slower than expected but never actually fails",
    ],
    correctIndex: 0,
    explanation:
      "A single computer's failure is usually total and obvious. A distributed system can have some nodes healthy and others failed, unreachable, or slow at the same time, and the healthy nodes typically have no reliable way to distinguish those cases from the outside.",
  },
  {
    id: "dist-hpc-vs-cloud",
    prompt:
      "How does the chapter contrast high-performance computing (supercomputing) with commodity cloud infrastructure in how each handles node failure?",
    choices: [
      "HPC clusters typically treat any node failure as fatal to the whole computation and restart from a checkpoint, since nodes are tightly coupled; cloud infrastructure is built assuming failures are a routine, continuous condition tolerated through redundancy and retries rather than a reason to stop everything",
      "HPC and cloud infrastructure handle node failure identically",
      "Cloud infrastructure always halts the entire service on any single node failure, just like HPC",
      "HPC clusters never checkpoint their work, making restarts impossible",
    ],
    correctIndex: 0,
    explanation:
      "HPC's tightly coupled nodes make partial failure not worth tolerating, so the standard response is checkpoint-and-restart-the-whole-job. Cloud infrastructure, built from many comparatively unreliable machines, treats individual failure as routine background noise to route around rather than stop for.",
  },
  {
    id: "dist-timeout-tradeoff",
    prompt:
      "What is the fundamental tradeoff in choosing a timeout value for detecting a failed node, according to the chapter?",
    choices: [
      "A short timeout risks misclassifying a merely slow, still-alive node as dead (a false suspicion), forcing costly undo/reconciliation once it turns out to be alive; a long timeout is more accurate but delays reacting to genuine failures",
      "There is no tradeoff — longer timeouts are always strictly better with no downside",
      "Timeouts are only relevant for measuring clock drift, not for detecting node failure",
      "Short timeouts guarantee zero false positives as long as the network is fast enough",
    ],
    correctIndex: 0,
    explanation:
      "Because the network provides no bound on delivery time, any fixed timeout is a guess: too short and slow-but-alive nodes get falsely flagged as dead; too long and real failures take longer to detect. This is exactly what the Network Fault Injector visualization demonstrates.",
  },
  {
    id: "dist-sync-vs-async-network",
    prompt:
      "How does the chapter distinguish a synchronous network (like the traditional circuit-switched telephone network) from the asynchronous, packet-switched networks distributed systems actually run on?",
    choices: [
      "A synchronous network reserves a fixed bandwidth slice for a connection's duration, giving bounded latency but wasting capacity when idle; an asynchronous network shares links opportunistically across flows for better utilization, but gives up any bound on delay",
      "Synchronous networks are strictly slower than asynchronous networks in every case",
      "Asynchronous networks guarantee that every packet arrives within a fixed, known time limit",
      "There is no meaningful difference between the two for distributed systems design",
    ],
    correctIndex: 0,
    explanation:
      "Circuit-switching reserves capacity in advance, giving predictable bounded latency at the cost of wasted idle capacity. Packet-switched networks queue opportunistically for better utilization but, as a consequence, provide no guaranteed upper bound on delay — which is the model real distributed systems must be designed around.",
  },
  {
    id: "dist-monotonic-vs-timeofday",
    prompt:
      "Why does the chapter say a monotonic clock, not a time-of-day clock, should be used to measure how long an operation took?",
    choices: [
      "A time-of-day clock can jump forward or backward when synchronization corrects accumulated drift, which could make an operation appear to take negative time; a monotonic clock is guaranteed to only ever move forward, though it can't be compared across different machines",
      "A time-of-day clock is always more accurate than a monotonic clock",
      "Monotonic clocks are synchronized across machines via NTP, while time-of-day clocks are not",
      "There's no practical difference between the two clock types",
    ],
    correctIndex: 0,
    explanation:
      "Time-of-day clocks can jump due to synchronization corrections, making elapsed-time calculations unreliable. Monotonic clocks always move forward, which makes them right for measuring durations — but they have no shared reference point across machines, so they can't be compared between nodes.",
  },
  {
    id: "dist-lww-clock-skew",
    prompt:
      "According to the chapter, how can last-write-wins (LWW) conflict resolution silently discard the more recent write?",
    choices: [
      "If two nodes' clocks are skewed relative to each other, a write that actually happened later in real time, but on the node with the slower clock, can be assigned an earlier timestamp than an actually-earlier write from the node with the faster clock, and LWW keeps the higher timestamp regardless of true order",
      "LWW never compares timestamps, so clock skew is irrelevant to it",
      "LWW always keeps the write with the lowest timestamp, so clock skew has no effect",
      "LWW only fails when both writes happen on the exact same node",
    ],
    correctIndex: 0,
    explanation:
      "Because LWW trusts locally-assigned timestamps and clocks across nodes are never perfectly synchronized, a genuinely later write on a slightly slower clock can carry an earlier timestamp than a genuinely earlier write on a faster clock — and get silently discarded.",
  },
  {
    id: "dist-process-pause-fencing",
    prompt:
      "In the chapter's cache-recompute example, what causes epoch 12's write to be rejected, and how does a fencing token fix it?",
    choices: [
      "While the node was frozen by a GC pause, its lease's TTL simply expired and the cache itself advanced its internal epoch to 13, marking the slot stale — with no other node ever taking over the job; when the frozen node resumes and tries to write its epoch-12 result, the cache rejects it because the epoch it's carrying no longer matches",
      "A second node took over the recompute while the first was paused, finished first, and its result is what blocks the first node's write",
      "The pause causes the node's process to crash permanently, so no conflicting write is possible",
      "The fencing token is a timestamp the node checks against its own clock before resuming",
    ],
    correctIndex: 0,
    explanation:
      "There is no second actor in this example — the cache's own bookkeeping advances the epoch on its own once the lease goes silent, because it can no longer tell whether the holder is still working. The paused node has no way of knowing this happened, so it finishes and tries to write anyway; the epoch (the fencing token) attached to its stale lease no longer matches the cache's current counter, so the write is rejected regardless of whether anyone else ever recomputes the value.",
  },
  {
    id: "dist-byzantine-vs-crash",
    prompt:
      "How does the chapter distinguish a Byzantine fault from an ordinary crash fault, and why do most datacenter systems not defend against Byzantine faults?",
    choices: [
      "A crash fault means a node stops entirely and produces no further output, while a Byzantine fault means a node keeps participating but sends wrong, inconsistent, or contradictory information; most datacenter systems skip Byzantine fault tolerance because all nodes are typically owned by one trusted organization, and cheaper defenses like checksums and authentication already catch the common causes of bad data",
      "Byzantine faults and crash faults are the same thing, just different names",
      "Byzantine fault tolerance is cheaper to implement than crash fault tolerance, so all systems use it by default",
      "Datacenter systems avoid Byzantine fault tolerance because crash faults never happen in datacenters",
    ],
    correctIndex: 0,
    explanation:
      "Crash faults are silent (a node simply stops); Byzantine faults involve a node actively sending incorrect or contradictory information while still participating. Byzantine fault tolerance is expensive (needing more than 3x the replicas of crash tolerance for the same number of faults), so most single-organization datacenter systems rely on cheaper defenses instead, reserving BFT for high-stakes or cross-organization settings.",
  },
];
