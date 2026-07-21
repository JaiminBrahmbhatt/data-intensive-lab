import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const troubleWithDistributedSystemsFlashcards: Flashcard[] = [
  {
    id: "partial-failure",
    term: "Partial failure",
    definition:
      "A failure mode unique to distributed systems where some nodes are healthy and others are unreachable, slow, or misbehaving at the same time, and the healthy nodes often can't reliably tell which state any given unresponsive node is actually in.",
  },
  {
    id: "shared-nothing-system",
    term: "Shared-nothing system",
    definition:
      "A distributed system built from independent machines with no shared memory or shared disk, communicating solely by sending messages over a network — the model this chapter assumes throughout.",
  },
  {
    id: "network-fault",
    term: "Network fault",
    definition:
      "A message being dropped, delayed unpredictably, delivered out of order, duplicated, or a connection severed mid-exchange — caused by mundane, constant issues like damaged cables, misconfigured firewalls, congestion, or software bugs in the networking stack.",
  },
  {
    id: "timeout",
    term: "Timeout",
    definition:
      "A guessed threshold used to detect a likely-failed node when the network gives no positive failure signal; too short and it falsely flags slow-but-alive nodes as dead, too long and real failures take longer to notice.",
  },
  {
    id: "sync-vs-async-network",
    term: "Synchronous vs. asynchronous network",
    definition:
      "A synchronous network (like a circuit-switched phone line) reserves bandwidth in advance for bounded, predictable latency; an asynchronous network (like packet-switched IP) shares links opportunistically for better utilization but provides no bound on delay.",
  },
  {
    id: "monotonic-clock",
    term: "Monotonic clock",
    definition:
      "A clock guaranteed to only ever move forward, tracking elapsed time from an arbitrary machine-specific reference point; correct for measuring durations, but meaningless when compared against another machine's monotonic clock.",
  },
  {
    id: "time-of-day-clock",
    term: "Time-of-day clock",
    definition:
      "A wall-clock reading synchronized against external time servers (e.g. via NTP) that can jump forward or backward when synchronization corrects drift, making it unsuitable for measuring elapsed durations.",
  },
  {
    id: "process-pause",
    term: "Process pause",
    definition:
      "A stretch of time a process simply stops running without being able to notice — caused by garbage collection, OS memory swapping, thread scheduling starvation, or a hypervisor freezing a virtual machine during live migration.",
  },
  {
    id: "fencing-token",
    term: "Fencing token",
    definition:
      "A monotonically increasing number attached to each lease or lock grant; the protected resource checks that a request carries the current token before accepting it, so a process that resumes after a long pause with a stale lease is rejected rather than allowed to act as if it still holds the lease.",
  },
  {
    id: "byzantine-fault",
    term: "Byzantine fault",
    definition:
      "A fault where a node keeps participating but sends wrong, inconsistent, or contradictory information — as opposed to a crash fault, where a node simply stops. Tolerating Byzantine faults requires substantially more replicas and message rounds than tolerating crash faults.",
  },
];
