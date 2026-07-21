import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const streamProcessingFlashcards: Flashcard[] = [
  {
    id: "stream-processing",
    term: "Stream processing",
    definition:
      "Processing an unbounded, ongoing sequence of timestamped events as they arrive, rather than waiting for a bounded dataset to be fully collected the way a batch job does.",
  },
  {
    id: "message-broker",
    term: "Message broker",
    definition:
      "A system that sits between event producers and consumers, buffering events so producers don't need to know who is listening and slow or offline consumers don't block producers.",
  },
  {
    id: "windowing-strategies",
    term: "Windowing strategies",
    definition:
      "Tumbling windows are fixed-size and non-overlapping; sliding windows are also fixed-size but overlap by advancing in steps smaller than their size; session windows have no fixed size and instead stay open until the gap since the last event exceeds a threshold.",
  },
  {
    id: "partitioned-log",
    term: "Partitioned log",
    definition:
      "An append-only, ordered log split into independent partitions, where reading an event advances a consumer's own offset instead of deleting the event, allowing multiple consumers to read at their own pace and new consumers to replay history.",
  },
  {
    id: "offset",
    term: "Offset",
    definition:
      "A consumer's own bookmark of how far it has read into a partitioned log, tracked per-consumer rather than mutating the log itself.",
  },
  {
    id: "change-data-capture",
    term: "Change data capture (CDC)",
    definition:
      "Republishing a database's existing internal record of row-level inserts, updates, and deletes as a stream of events, so downstream systems stay in sync by subscribing to that stream instead of receiving separate, uncoordinated writes.",
  },
  {
    id: "event-sourcing",
    term: "Event sourcing",
    definition:
      "Treating an immutable log of events (like a chess game's move history) as the primary source of truth, with any 'current state' computed as a view that can be rebuilt by replaying that log.",
  },
  {
    id: "watermark",
    term: "Watermark",
    definition:
      "A stream processor's evolving estimate that no event with an earlier timestamp than the watermark should still be outstanding, used to decide when a window can be considered complete.",
  },
  {
    id: "allowed-lateness",
    term: "Allowed lateness",
    definition:
      "A configured threshold for how far behind the watermark a late-arriving event can be while still being folded into its window; events later than that are dropped from the computation.",
  },
  {
    id: "stream-table-join",
    term: "Stream-table join",
    definition:
      "Joining a stream of events against a small, slow-changing table by keeping a continuously-updated local copy of that table in memory, rather than buffering two comparably-sized streams against each other the way a stream-stream join does.",
  },
];
