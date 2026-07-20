import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const reliableScalableMaintainableFlashcards: Flashcard[] = [
  {
    id: "reliability",
    term: "Reliability",
    definition:
      "The property of a system continuing to work correctly — performing the expected function at the expected performance level — even when hardware, software, or people don't behave perfectly.",
  },
  {
    id: "fault-vs-failure",
    term: "Fault vs. failure",
    definition:
      "A fault is one component deviating from its expected behavior; a failure is the system as a whole ceasing to provide the required service. Fault-tolerant systems are designed so faults don't cascade into failures.",
  },
  {
    id: "cascading-failure",
    term: "Cascading failure",
    definition:
      "A failure mode where one component's slowdown or crash causes load or errors to pile up on the components that depend on it, potentially bringing down a much larger part of the system than the original fault.",
  },
  {
    id: "scalability",
    term: "Scalability",
    definition:
      "A system's ability to cope with increased load — more data, more traffic, or more complexity — by adding resources, described in terms of specific load parameters rather than a single fixed number.",
  },
  {
    id: "load-parameters",
    term: "Load parameters",
    definition:
      "The specific numbers used to describe load on a system, chosen based on its architecture — for example requests per second, the ratio of reads to writes, or the number of simultaneously active users.",
  },
  {
    id: "throughput-vs-response-time",
    term: "Throughput vs. response time",
    definition:
      "Throughput is the number of operations a system processes per unit time (relevant for batch workloads); response time is how long a single client waits for a reply (relevant for online, interactive workloads).",
  },
  {
    id: "percentile",
    term: "Percentile",
    definition:
      "A value below which a given percentage of observations fall — e.g. the p95 response time is the value below which 95% of requests complete, used to characterize the slow tail of a latency distribution rather than just its average.",
  },
  {
    id: "tail-latency-amplification",
    term: "Tail latency amplification",
    definition:
      "The effect where, when a single request depends on several backend calls completing, the chance that at least one of them is slow — and therefore the whole request is slow — increases as more calls are added.",
  },
  {
    id: "scaling-up-vs-out",
    term: "Scaling up vs. scaling out",
    definition:
      "Scaling up (vertical scaling) means moving to a more powerful single machine; scaling out (horizontal scaling) means distributing load across many smaller machines, which is generally easier for stateless components than for stateful ones.",
  },
  {
    id: "maintainability-principles",
    term: "Operability, simplicity, evolvability",
    definition:
      "The three design principles for maintainability: operability (easy for operators to keep running smoothly), simplicity (managing complexity via good abstractions), and evolvability (easy to adapt as requirements change).",
  },
];
