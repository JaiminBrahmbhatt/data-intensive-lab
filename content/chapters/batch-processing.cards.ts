import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const batchProcessingFlashcards: Flashcard[] = [
  {
    id: "batch-processing",
    term: "Batch processing",
    definition:
      "Processing a bounded, already-collected dataset with a job that runs unattended for seconds to hours, optimizing for total throughput over the whole dataset rather than the latency of any single operation.",
  },
  {
    id: "unix-pipeline",
    term: "Unix pipeline",
    definition:
      "A chain of small, single-purpose programs connected so each one's output streams directly into the next one's input as plain, line-oriented text, letting tools that know nothing about each other compose freely.",
  },
  {
    id: "uniq-c-precondition",
    term: "uniq -c's sort precondition",
    definition:
      "uniq -c only collapses consecutive identical lines into a count; it requires a preceding sort to bring matching lines adjacent to each other, or it will miss duplicates that aren't next to one another.",
  },
  {
    id: "mapreduce-job",
    term: "MapReduce job",
    definition:
      "A distributed computation split into a map phase (a function applied independently to each input record), a shuffle phase (grouping emitted records by key across the cluster), and a reduce phase (a function applied to each key's full group).",
  },
  {
    id: "data-locality",
    term: "Data locality",
    definition:
      "Scheduling a mapper task on a machine that already holds a local copy of the input chunk it needs, so the large raw input never crosses the network — only the mapper's much smaller output does.",
  },
  {
    id: "reduce-side-join",
    term: "Reduce-side join",
    definition:
      "A join where the map phase tags records from each source with a shared key, the shuffle phase groups every record sharing that key onto one reducer regardless of source, and the reducer performs the actual join.",
  },
  {
    id: "map-side-join",
    term: "Map-side join",
    definition:
      "A join that skips the shuffle entirely by distributing a small dataset to every mapper's in-memory hash table, letting each mapper join its input chunk against that table directly — only viable when the small side fits in memory.",
  },
  {
    id: "materialization",
    term: "Materialization of intermediate state",
    definition:
      "Writing a job's full output to durable, replicated storage before the next job reads it back in — necessary between independent MapReduce jobs, but a cost that dataflow engines reduce by keeping short-lived intermediate data in memory across a whole pipeline.",
  },
  {
    id: "superstep",
    term: "Superstep",
    definition:
      "One synchronized round in a \"think like a vertex\" graph processing model, in which every node processes messages received in the previous round, updates its state, and optionally sends new messages — repeating until no node has anything left to send.",
  },
  {
    id: "declarative-batch-language",
    term: "Declarative batch query language",
    definition:
      "A higher-level language layered over batch execution that lets an engineer describe what a job should produce (e.g. a join and aggregation) while a query planner decides how to execute it, including choosing between a map-side and reduce-side join.",
  },
];
