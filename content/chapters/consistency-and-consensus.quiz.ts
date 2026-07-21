import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const consistencyAndConsensusQuizQuestions: QuizQuestion[] = [
  {
    id: "cc-eventual-vs-strong",
    prompt:
      "According to the chapter, what does eventual consistency actually promise, and why is that sometimes too weak?",
    choices: [
      "It only guarantees that replicas converge to the same value once writes stop arriving, with no promise about how stale a read can be, or whether two clients reading at the same time see mutually consistent values, before that convergence happens",
      "It guarantees every read reflects the most recent write, just with added latency",
      "It guarantees replicas never disagree, only that they might be slow to respond",
      "It is identical to linearizability but with a different name",
    ],
    correctIndex: 0,
    explanation:
      "Eventual consistency only promises convergence in the absence of new writes — it says nothing about staleness or cross-client agreement in the meantime, which is exactly the gap linearizability closes.",
  },
  {
    id: "cc-linearizability-definition",
    prompt:
      "What makes a system linearizable, per the chapter's definition?",
    choices: [
      "Every operation appears to take effect atomically at some point between its invocation and completion, consistent with real-time order, so all clients agree on results as though there were only a single copy of the data",
      "Every replica eventually converges to the same value, regardless of read timing",
      "Every write is applied to all replicas simultaneously in physical time",
      "Every operation is assigned a Lamport timestamp instead of a real-time ordering",
    ],
    correctIndex: 0,
    explanation:
      "Linearizability requires that operations appear to happen atomically at a single point consistent with real time, with every client agreeing — a stronger promise than just eventual convergence.",
  },
  {
    id: "cc-flight-booking-example",
    prompt:
      "In the chapter's airline seat-booking example, what would happen without linearizability?",
    choices: [
      "A gate agent's availability check on a different terminal could hit a replica that hasn't received the booking write yet, report the seat as open, and let a second customer book the same already-taken seat",
      "The booking itself would fail to be recorded at all",
      "The customer's app would show an error instead of confirming the booking",
      "Nothing would change, because seat bookings don't depend on cross-replica reads",
    ],
    correctIndex: 0,
    explanation:
      "The example illustrates cross-channel timing: one actor's write (the booking) needs to be immediately visible to a different actor's read (the gate agent's check) through a different path, or a stale read can cause a double-booking.",
  },
  {
    id: "cc-quorum-overlap",
    prompt:
      "How does the chapter explain the W + R > N quorum rule used to implement linearizable reads?",
    choices: [
      "If W nodes must acknowledge every write and R nodes must be consulted on every read, then when W + R > N, any W-sized write set and any R-sized read set out of N total nodes are mathematically guaranteed to share at least one node",
      "W + R > N guarantees that every node in the cluster always has identical data at all times",
      "The rule only applies to consensus algorithms, not to quorum-based reads and writes",
      "W + R > N is required only to reduce network latency, not to guarantee overlap",
    ],
    correctIndex: 0,
    explanation:
      "This is the pigeonhole-style guarantee behind quorum reads and writes, and it's exactly what the Quorum Simulator visualization lets you verify by picking specific node sets yourself.",
  },
  {
    id: "cc-cost-of-linearizability",
    prompt:
      "What two costs does the chapter attribute to linearizability?",
    choices: [
      "Higher latency, because a linearizable operation can't return until it hears back from other nodes rather than the single nearest replica; and reduced availability during a network partition, since a minority-side replica must refuse to serve requests rather than risk violating the guarantee",
      "Higher storage cost only, with no effect on latency or availability",
      "It has no real costs — it is strictly better than eventual consistency in every situation",
      "It only affects write latency, never read latency or availability",
    ],
    correctIndex: 0,
    explanation:
      "The chapter ties this directly to the CAP theorem's tension: a system can't be both linearizable and fully available during a network partition.",
  },
  {
    id: "cc-causal-consistency",
    prompt:
      "In the chapter's warehouse example, what goes wrong if a replica applies a sale event before the catalog-add event it depends on, and how does causal consistency prevent it?",
    choices: [
      "The replica has no stock record to decrement against, so it either rejects the sale or silently creates a negative-stock placeholder record; causal consistency prevents this by having a replica hold a dependent write back until the write it depends on has already been applied locally",
      "Nothing goes wrong, because sales and catalog-adds are always causally unrelated to each other",
      "The example shows that causal consistency is equivalent to full linearizability",
      "Causal consistency requires that every write in the system, related or not, be applied in the exact same order on every replica",
    ],
    correctIndex: 0,
    explanation:
      "Causal consistency is weaker than linearizability: it only orders operations that are causally related (like a sale and the catalog-add its stock count depends on), leaving unrelated operations free to be applied in different orders on different replicas.",
  },
  {
    id: "cc-2pc-blocking",
    prompt:
      "According to the chapter, what is the sharp failure mode two-phase commit introduces once a participant has voted yes in the prepare phase?",
    choices: [
      "The participant must hold its locks and wait, unable to unilaterally commit or abort, until it hears the coordinator's final decision — so if the coordinator crashes after collecting votes but before deciding, the participant is stuck blocking other transactions indefinitely",
      "The participant automatically commits regardless of what the other participants voted",
      "The participant automatically aborts if it doesn't hear back within one second",
      "Two-phase commit has no failure modes once every participant has voted yes",
    ],
    correctIndex: 0,
    explanation:
      "Voting yes is a promise to commit if told to, which means the participant can't safely back out on its own — making the coordinator a single point of blocking if it fails at the wrong moment.",
  },
  {
    id: "cc-consensus-and-raft-election",
    prompt:
      "How does the chapter connect fault-tolerant consensus algorithms like Raft to the quorum overlap idea introduced earlier, and what does the Raft election animation show?",
    choices: [
      "A proposing node must collect acknowledgment from a majority of the cluster before a value is considered decided, and because any two majorities of the same fixed set overlap, two different values can never both separately win — the animation shows each node counting down a randomized timeout, with the first to reach zero becoming a candidate and requesting votes, becoming leader only after winning a majority",
      "Raft avoids majorities entirely by having a single fixed node always act as leader",
      "The animation shows nodes voting for whichever candidate proposes the highest numeric ID, unrelated to timeouts",
      "Consensus algorithms guarantee agreement without needing any node to communicate with a majority of the cluster",
    ],
    correctIndex: 0,
    explanation:
      "The chapter explicitly draws the parallel between quorum overlap (W + R > N) and consensus's majority-vote requirement — both rely on the fact that two majorities of a fixed set can't stay disjoint.",
  },
];
