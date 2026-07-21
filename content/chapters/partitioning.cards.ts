import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const partitioningFlashcards: Flashcard[] = [
  {
    id: "partitioning",
    term: "Partitioning (sharding)",
    definition:
      "Splitting a dataset into smaller pieces (partitions or shards), each stored on its own node, so that both data volume and write/read throughput can scale by adding more machines rather than being capped by one node's capacity.",
  },
  {
    id: "key-range-partitioning",
    term: "Key-range partitioning",
    definition:
      "Assigning each partition a contiguous range of keys, which keeps range queries cheap since matching records stay contiguous, but risks concentrating writes on one partition when keys are generated in a clustered or sequential pattern.",
  },
  {
    id: "hash-partitioning",
    term: "Hash partitioning",
    definition:
      "Assigning a record's partition based on the hash of its key rather than the key itself, spreading write load evenly across partitions at the cost of making range queries require a fan-out across most or all partitions.",
  },
  {
    id: "consistent-hashing",
    term: "Consistent hashing",
    definition:
      "A hash-partitioning technique that places both partitions and keys on positions around a fixed circular hash space (a ring), assigning each key to the next partition clockwise, so adding or removing a partition only reassigns the keys between it and its nearest neighbor.",
  },
  {
    id: "hot-spot",
    term: "Hot spot",
    definition:
      "A partition that receives disproportionate load because real-world demand concentrates on one specific key — for example, every request touching the same product id during a flash sale — which even a well-distributed hash function cannot prevent, since it evens out load across keys, not across access to any single key.",
  },
  {
    id: "document-partitioned-index",
    term: "Document-partitioned (local) secondary index",
    definition:
      "A secondary index where each partition indexes only the records already stored on it, keeping writes cheap (touching one partition) but requiring a query to scatter-gather across every partition since matches could be on any of them.",
  },
  {
    id: "term-partitioned-index",
    term: "Term-partitioned (global) secondary index",
    definition:
      "A secondary index partitioned by the indexed term itself rather than by the underlying record's key, making reads for a given term cheap (routed to one or a few partitions) but often requiring a single write to touch multiple partitions, sometimes applied asynchronously.",
  },
  {
    id: "scatter-gather",
    term: "Scatter-gather",
    definition:
      "A query execution pattern where a request is sent to every partition in parallel and the partial results are merged afterward, used both for document-partitioned secondary index lookups and for general parallel analytic queries that aggregate across all partitions.",
  },
  {
    id: "rebalancing",
    term: "Rebalancing",
    definition:
      "The process of moving partitions between nodes as a cluster's shape changes — nodes added, removed, or replaced — to keep load reasonably even; strategies include a fixed partition count, dynamic splitting/merging as data grows and shrinks, and a partition count fixed per node.",
  },
  {
    id: "request-routing",
    term: "Request routing",
    definition:
      "The mechanism a client uses to find the right node for a partitioned request — forwarding through any node, going through a dedicated routing tier, or having partition-aware clients route directly — kept in sync with partition layout changes, often via a coordination service.",
  },
];
