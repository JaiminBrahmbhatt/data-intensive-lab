import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const batchProcessingQuizQuestions: QuizQuestion[] = [
  {
    id: "bp-online-vs-batch",
    prompt:
      "According to the chapter, what is the key difference in what online systems and batch systems each optimize for?",
    choices: [
      "Online systems optimize the latency of a single request-response round trip, while batch systems optimize the total throughput of processing an entire bounded dataset",
      "Online systems process bounded datasets, while batch systems process unbounded streams",
      "Online systems and batch systems optimize for the same metric, just at different scales",
      "Batch systems are simply online systems with a longer timeout",
    ],
    correctIndex: 0,
    explanation:
      "Nobody is blocked waiting on a batch job's output the way a user is blocked on a page load, which frees batch systems to optimize for throughput over an entire dataset instead of the latency of any single operation.",
  },
  {
    id: "bp-uniq-c-precondition",
    prompt:
      "In the CI test-log pipeline (`grep FAIL ci.log | awk '{print $3}' | sort | uniq -c | sort -nr | head -5`), why does `sort` have to run immediately before `uniq -c`?",
    choices: [
      "uniq -c only collapses lines into a count if they are already adjacent, and sort is what guarantees identical test-file lines end up next to each other",
      "uniq -c requires its input to already be numeric",
      "sort removes duplicate lines itself, so uniq -c has nothing left to do without it",
      "awk cannot produce output that uniq -c can read directly, so sort reformats it first",
    ],
    correctIndex: 0,
    explanation:
      "uniq -c only notices that two lines are identical if they are sitting next to each other in the stream — the preceding sort is what arranges identical test-file paths adjacently so uniq -c can collapse them into counts.",
  },
  {
    id: "bp-unix-philosophy",
    prompt:
      "The chapter attributes the reusability of the Unix pipeline example to a specific design principle. What is it?",
    choices: [
      "Each program does one job well, and every program communicates through a shared, tool-agnostic interchange format — plain, line-oriented text — so any tool's output can feed any other tool's input",
      "Every tool in the pipeline must be written by the same author to guarantee compatibility",
      "Pipelines only work because grep, sort, and uniq were specifically designed to process log files",
      "Unix pipelines require every stage to buffer its entire input before producing any output",
    ],
    correctIndex: 0,
    explanation:
      "Because every tool honors the same lines-in, lines-out contract, none of them needs to know anything about where its input came from or where its output is going, which is exactly what let the same pipeline shape apply to a completely different log format later in the chapter.",
  },
  {
    id: "bp-data-locality",
    prompt:
      "What does the chapter say \"data locality\" accomplishes during MapReduce job execution?",
    choices: [
      "The scheduler runs each mapper task on a machine that already holds a local copy of its input chunk, so the large raw input never has to cross the network — only the much smaller mapper output does",
      "It guarantees every reducer runs on the same physical machine as its corresponding mapper",
      "It ensures all input data is copied to a single machine before any mapper starts",
      "It refers to caching reduce output locally so a repeated job can skip recomputation entirely",
    ],
    correctIndex: 0,
    explanation:
      "By scheduling mappers on machines that already hold the relevant input chunk, only the smaller per-mapper output has to travel across the network during shuffle, not the much larger raw input.",
  },
  {
    id: "bp-reduce-side-join",
    prompt:
      "In the chapter's sensor-readings-and-device-metadata example, what makes a join a reduce-side join specifically?",
    choices: [
      "The map phase just tags each record with its source and key, and the actual matching of a device's readings to its metadata happens in the reducer, after shuffle has grouped everything by device_id",
      "The join only works if the metadata file is sorted before the job starts",
      "It requires the reduce phase to run before the map phase",
      "It means the readings file is discarded and only the metadata file is processed",
    ],
    correctIndex: 0,
    explanation:
      "A reduce-side join relies on the shuffle phase to bring every record sharing a key to the same reducer regardless of source file, with the reducer doing the actual join logic once that group is assembled.",
  },
  {
    id: "bp-map-side-join-tradeoff",
    prompt:
      "Per the chapter, what has to be true for a map-side join to be usable instead of a reduce-side join, and what happens if that condition breaks?",
    choices: [
      "One side of the join must fit entirely in memory on every mapper; if that smaller dataset grows too large to fit, the approach breaks and the job has to fall back to a reduce-side join",
      "Both datasets must be exactly the same size, or the join produces incorrect results",
      "The join must not use any key at all, since map-side joins are keyless by definition",
      "A map-side join always works regardless of dataset size, making the reduce-side approach unnecessary",
    ],
    correctIndex: 0,
    explanation:
      "A map-side join depends on distributing the smaller dataset to every mapper and holding it entirely in an in-memory hash table; once that dataset no longer fits in memory, the technique no longer applies.",
  },
  {
    id: "bp-batch-vs-database",
    prompt:
      "How does the chapter distinguish what a distributed database is optimized for versus what a batch system is optimized for?",
    choices: [
      "A database is optimized for many small, low-latency, schema-validated operations, while a batch system is optimized for one large operation touching most or all of a dataset, tolerating failures by re-running individual tasks",
      "A database and a batch system are optimized for identical workloads and differ only in programming language",
      "A database can only store small datasets, while a batch system is required for anything over a few gigabytes",
      "A batch system always outperforms a database on single-row lookups",
    ],
    correctIndex: 0,
    explanation:
      "The chapter frames these as built for genuinely different workload shapes — millisecond-latency point operations for databases versus whole-dataset throughput for batch systems — rather than one being a strictly better version of the other.",
  },
  {
    id: "bp-graph-supersteps",
    prompt:
      "What problem do \"think like a vertex\" graph processing frameworks solve that plain chained MapReduce jobs handle poorly, according to the chapter?",
    choices: [
      "Iterative graph algorithms need to repeat a message-passing step many times; chaining MapReduce jobs for this means rewriting the whole graph to the distributed filesystem after every round, even when only a small fraction of nodes changed, whereas a superstep model keeps the graph resident and passes only messages between rounds",
      "MapReduce cannot represent a graph's edges at all, so no graph algorithm can run on it in any form",
      "Graph frameworks eliminate the need for a shuffle phase entirely, even for non-graph jobs",
      "Superstep-based frameworks remove the need for any convergence condition, running forever by design",
    ],
    correctIndex: 0,
    explanation:
      "The chapter explains that superstep-based graph frameworks avoid rewriting the entire graph to disk on every iteration by keeping its structure resident and passing only messages between vertices each round, terminating automatically once no vertex has anything left to send.",
  },
];
