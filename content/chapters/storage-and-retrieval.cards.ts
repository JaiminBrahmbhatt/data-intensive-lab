import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const storageAndRetrievalFlashcards: Flashcard[] = [
  {
    id: "hash-index",
    term: "Hash index",
    definition:
      "An in-memory hash map from each key to the byte offset of that key's most recent write in an append-only log file, so a read is one hash lookup plus one disk read at that offset.",
  },
  {
    id: "compaction",
    term: "Compaction",
    definition:
      "A background process that discards superseded entries (old values overwritten by a later write, or keys marked as deleted) from an append-only storage engine, keeping disk usage from growing without bound.",
  },
  {
    id: "sstable",
    term: "SSTable (sorted string table)",
    definition:
      "An immutable, on-disk file segment whose key-value entries are stored sorted by key, which makes merging multiple segments during compaction a simple sequential merge and allows a sparse in-memory index instead of one entry per key.",
  },
  {
    id: "lsm-tree",
    term: "LSM-tree",
    definition:
      "A storage engine design that buffers recent writes in an in-memory memtable, periodically flushes the memtable to disk as a new sorted segment, and merges segments together through compaction — favoring sequential writes over in-place updates.",
  },
  {
    id: "b-tree",
    term: "B-tree",
    definition:
      "A storage structure that organizes data into fixed-size pages arranged in a tree, where a page that exceeds its capacity splits into two pages; the dominant indexing structure in most relational databases.",
  },
  {
    id: "write-ahead-log",
    term: "Write-ahead log (WAL)",
    definition:
      "An append-only log of every modification, written before the corresponding in-place page update is applied, so a B-tree's on-disk pages can be reconstructed correctly after a crash that interrupts a write.",
  },
  {
    id: "oltp-vs-olap",
    term: "OLTP vs. OLAP",
    definition:
      "Two contrasting workload patterns: online transaction processing (OLTP) reads or writes a small number of records by key with low latency, while online analytical processing (OLAP) scans a huge number of records but touches only a few columns to compute aggregates.",
  },
  {
    id: "star-schema",
    term: "Star schema",
    definition:
      "A data warehouse modeling pattern with one large fact table (one row per event, mostly foreign keys plus a few numeric measures) surrounded by smaller dimension tables describing those foreign keys.",
  },
  {
    id: "snowflake-schema",
    term: "Snowflake schema",
    definition:
      "A variant of the star schema where dimension tables are further normalized into sub-dimension tables, reducing redundancy at the cost of more joins per query.",
  },
  {
    id: "column-oriented-storage",
    term: "Column-oriented storage",
    definition:
      "A storage layout that keeps each column's values contiguous on disk rather than each row's, so a query that only needs a few columns can avoid reading the rest — well suited to analytic workloads that scan many rows but few columns.",
  },
];
