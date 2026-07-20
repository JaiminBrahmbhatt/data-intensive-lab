import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const storageAndRetrievalQuizQuestions: QuizQuestion[] = [
  {
    id: "sr-hash-index",
    prompt:
      "In a hash-index storage engine backed by an append-only log, what does the in-memory hash map actually store for each key?",
    choices: [
      "A full copy of the key's current value, so reads never touch disk",
      "The byte offset in the log file where that key's most recent write can be found",
      "A list of every value ever written for that key, in order",
      "A checksum used to detect corruption in the log file",
    ],
    correctIndex: 1,
    explanation:
      "The log itself holds every write, old and new. The hash map only needs to remember where on disk the latest write for each key landed, so a read is one hash lookup followed by one disk read at that offset.",
  },
  {
    id: "sr-compaction",
    prompt:
      "Why do append-only log storage engines need a compaction process?",
    choices: [
      "To sort the keys alphabetically for faster binary search",
      "To reclaim space from overwritten and deleted keys, since old, superseded values otherwise stay on disk forever",
      "To encrypt data that was written in plaintext",
      "To convert the log from a hash index into a B-tree",
    ],
    correctIndex: 1,
    explanation:
      "An append-only log never edits data in place, so every update or delete just appends a new entry rather than removing the old one. Compaction throws away entries that have been superseded by a later write for the same key, keeping disk usage bounded.",
  },
  {
    id: "sr-sstable-merge",
    prompt:
      "What property of an SSTable (sorted string table) segment makes merging several segments together during compaction efficient?",
    choices: [
      "SSTables are always small enough to fit entirely in memory",
      "Each segment's keys are already sorted, so merging multiple segments is a straightforward sequential merge, similar to merging sorted lists",
      "SSTables store only fixed-length keys and values",
      "SSTables use the same hash function across all segments",
    ],
    correctIndex: 1,
    explanation:
      "Because each segment is internally sorted by key, combining several of them just means walking through each in order and outputting the smallest remaining key at each step, keeping only the most recent value when the same key appears in more than one segment.",
  },
  {
    id: "sr-btree-page-split",
    prompt:
      "In a B-tree, what happens when a page that is already at its capacity receives one more key that needs to go into it?",
    choices: [
      "The write is rejected until the administrator manually resizes the page",
      "The page splits into two pages, each holding roughly half the keys, and a reference to the new page is added to the parent",
      "The oldest key in the page is silently deleted to make room",
      "The entire tree is rebuilt from scratch",
    ],
    correctIndex: 1,
    explanation:
      "A full page splits into two roughly half-full pages so the new key has somewhere to go, and the parent page gains a new pointer marking the boundary between the two resulting pages. Splits can cascade upward if a parent page is also full.",
  },
  {
    id: "sr-lsm-vs-btree-writes",
    prompt:
      "What is a key structural reason LSM-tree-based engines are often described as friendlier to high write throughput than B-tree-based engines?",
    choices: [
      "LSM-trees never write to disk at all",
      "LSM-tree writes are appended sequentially (to the log and to new segments) rather than requiring in-place modification of existing on-disk pages, which tends to make better use of sequential disk write throughput",
      "B-trees cannot support concurrent writes from multiple clients",
      "LSM-trees do not need to sort data before writing it",
    ],
    correctIndex: 1,
    explanation:
      "B-trees typically overwrite individual pages in place, which can mean more scattered disk writes and copy-on-write or logging overhead to stay crash-safe. LSM-trees instead just append new data sequentially and defer reorganization to background compaction.",
  },
  {
    id: "sr-oltp-vs-olap",
    prompt:
      "What is the main access-pattern difference between transaction processing (OLTP) workloads and analytic (OLAP) workloads?",
    choices: [
      "OLTP queries never write data, while OLAP queries only write data",
      "OLTP typically reads or writes a small number of records by key with low latency; OLAP typically scans a huge number of records but touches only a few columns, computing aggregates rather than returning raw rows",
      "OLAP always runs on the same server as OLTP, just at a different time of day",
      "There is no meaningful difference; the terms describe the same workload",
    ],
    correctIndex: 1,
    explanation:
      "OLTP is the interactive, per-request workload of an application (fetch or update a specific record by key). OLAP is the reporting workload of scanning large swaths of historical data to compute aggregate statistics, usually touching far fewer columns per row than OLTP.",
  },
  {
    id: "sr-star-schema",
    prompt:
      "In a star schema, what do the fact table and the dimension tables each represent?",
    choices: [
      "The fact table stores descriptive attributes, while dimension tables store numeric measurements",
      "The fact table has one row per event and mostly holds foreign keys plus a few numeric measures, while the smaller dimension tables describe the who/what/where/when of each event",
      "Fact and dimension tables are two names for the same kind of table",
      "The fact table is always smaller than any of the dimension tables",
    ],
    correctIndex: 1,
    explanation:
      "A star schema centers on a large fact table (one row per event, referencing dimensions by foreign key, plus a handful of measures) surrounded by smaller dimension tables that describe those foreign keys — the diagram of a fact table with dimensions radiating outward looks like a star.",
  },
  {
    id: "sr-column-store-reason",
    prompt:
      "Why does column-oriented storage tend to speed up typical analytic queries compared to row-oriented storage?",
    choices: [
      "Column stores eliminate the need for indexes entirely",
      "An analytic query usually only needs a handful of columns out of many, and column-oriented storage lets the engine read just those columns' data from disk instead of loading entire rows",
      "Column stores replicate every row to every machine in the cluster",
      "Column-oriented storage removes the need to ever sort data",
    ],
    correctIndex: 1,
    explanation:
      "Because each column's values are stored contiguously, a query that references only a few columns can skip reading the rest entirely — unlike row-oriented storage, where reading any column of a row means pulling the whole row off disk.",
  },
];
