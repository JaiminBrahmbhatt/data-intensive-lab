import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const streamProcessingQuizQuestions: QuizQuestion[] = [
  {
    id: "sp-batch-vs-stream",
    prompt:
      "According to the chapter, what fundamentally distinguishes stream processing from the batch processing covered in the previous chapter?",
    choices: [
      "A stream processor treats data as an unbounded, ongoing sequence of events and processes each one as it arrives, rather than waiting for a bounded dataset to be fully collected before processing it",
      "Stream processing only works on data that fits entirely in memory, while batch processing works on disk-resident data",
      "Stream processing and batch processing solve identical problems and differ only in programming language",
      "Batch processing is simply stream processing with a larger buffer size",
    ],
    correctIndex: 0,
    explanation:
      "The chapter frames the shift as moving from a bounded pile of data with a beginning and an end to an unbounded, ongoing sequence of events that a processor reacts to as they arrive.",
  },
  {
    id: "sp-windowing-strategies",
    prompt:
      "A team wants to group each warehouse worker's scans into one continuous shift-segment, without knowing ahead of time how long that segment will last. Per the chapter's windowing-strategies discussion, which window type fits, and why?",
    choices: [
      "A session window, since it has no fixed size and stays open as long as events keep arriving within some maximum gap of each other, closing once that gap is exceeded",
      "A tumbling window, since it is fixed-size and non-overlapping, which guarantees every scan lands in the correct shift",
      "A sliding window, since sliding windows are defined as having no size limit at all",
      "None of the chapter's windowing strategies can group events without a predetermined size",
    ],
    correctIndex: 0,
    explanation:
      "The chapter describes session windows as abandoning a fixed size entirely and instead staying open based on activity, closing once the gap since the last event exceeds a threshold — exactly what's needed to group a shift's scans without knowing its length in advance, unlike tumbling or sliding windows which are both fixed-size.",
  },
  {
    id: "sp-partitioned-log-offsets",
    prompt:
      "How does a log-based broker's use of partitions and offsets differ from a delete-on-read queue, according to the chapter?",
    choices: [
      "Reading an event in a partitioned log just advances that consumer's own offset rather than removing the event, so multiple consumers can read the same partition at their own pace, and a new consumer can later replay the log from the beginning",
      "Partitioned logs delete every event immediately after the first consumer reads it, identical to a plain queue",
      "Offsets are assigned randomly and cannot be used to resume reading after a crash",
      "Partitions exist only to slow down producers and have no effect on how consumers read the log",
    ],
    correctIndex: 0,
    explanation:
      "Because reading doesn't delete anything, multiple consumers can read at independent paces and a brand-new consumer can replay the retained log from the start — something a delete-on-read queue can't support once original messages are gone.",
  },
  {
    id: "sp-cdc-mechanism",
    prompt:
      "What is the general mechanism the chapter describes for change data capture (CDC)?",
    choices: [
      "It taps into a database's existing internal record of changes — which the database already maintains for crash recovery — and republishes each row-level insert, update, and delete as a stream event for downstream consumers",
      "It requires application code to write to the database and the search index in two separate, uncoordinated writes",
      "It works by periodically re-running a full export of the entire database on a fixed schedule",
      "It is a technique exclusive to one specific commercial database product and cannot be generalized",
    ],
    correctIndex: 0,
    explanation:
      "The chapter describes CDC as building on a change record every general-purpose database already keeps internally, rather than requiring the application to perform separate, fragile writes to each downstream system.",
  },
  {
    id: "sp-event-sourcing",
    prompt:
      "In the chess-app example, what does event sourcing treat as the primary, permanent record?",
    choices: [
      "The immutable sequence of moves actually played, with the current board position (and any other derived view) computed by replaying that sequence",
      "A single mutable row holding only the current board position, with move history discarded",
      "A snapshot of the board taken once per day, with individual moves never recorded",
      "The player's final win/loss result, with no record of individual moves at all",
    ],
    correctIndex: 0,
    explanation:
      "Event sourcing makes the log of what happened (the sequence of moves) the source of truth, treating any 'current state' as a view that can always be rebuilt by replaying that log.",
  },
  {
    id: "sp-watermark-lateness",
    prompt:
      "In the warehouse barcode-scanner example used for reasoning about time, what causes a scan's event-time to trail its arrival-time, and what does the allowed-lateness threshold control?",
    choices: [
      "Scanners buffer scans locally while offline and upload them in a batch once docked, so a scan can arrive long after it happened; the allowed-lateness threshold controls how far behind the watermark a late event can be while still being folded into its window instead of dropped",
      "Scans always arrive in the exact order they happened, so there is no such thing as a late event in this example",
      "The allowed-lateness threshold controls how many scanners can be docked to the same cradle at once",
      "Event-time and arrival-time are defined as always being identical by the chapter",
    ],
    correctIndex: 0,
    explanation:
      "Because scanners upload buffered scans in a batch on docking, a scan's event-time can lag its arrival-time substantially; the allowed-lateness threshold is the cutoff for how late an event can still be included in windowed processing before it's dropped.",
  },
  {
    id: "sp-stream-joins",
    prompt:
      "What distinguishes the elevator hall-call/car-arrival join from the order-status/restaurant-metadata join in the chapter's stream-joins discussion?",
    choices: [
      "The elevator example is a stream-stream join that holds one side in memory waiting for a matching later event, while the restaurant example is a stream-table join against a small, slow-changing table kept as a continuously-updated local copy",
      "Both examples are the exact same kind of join with no meaningful difference in mechanism",
      "The elevator example requires no matching key at all, unlike the restaurant example",
      "The restaurant example is a stream-stream join and the elevator example is a stream-table join",
    ],
    correctIndex: 0,
    explanation:
      "The chapter distinguishes a stream-stream join (buffering call events until a matching car-arrival event shows up) from a stream-table join (attaching context from a small, slow-changing table kept in memory).",
  },
  {
    id: "sp-fault-tolerance-idempotent",
    prompt:
      "Per the chapter's fault-tolerance discussion, why does an idempotent write matter for a stream processor that resumes from a saved offset after a crash?",
    choices: [
      "Because the processor may re-read and reapply the handful of events it hadn't finished before crashing, and only an idempotent write produces the same result whether it's applied once or more than once",
      "Idempotent writes are only relevant to batch jobs and have no bearing on stream processors",
      "Idempotency guarantees a stream processor will never crash in the first place",
      "An idempotent write is one that is applied exactly once by definition, so replay can never occur",
    ],
    correctIndex: 0,
    explanation:
      "Resuming from a saved offset can mean reprocessing events already partially applied before a crash; an idempotent write (like setting a total rather than incrementing it) makes that replay safe rather than double-counting.",
  },
];
