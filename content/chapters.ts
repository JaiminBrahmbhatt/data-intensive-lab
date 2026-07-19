export type Chapter = {
  number: number;
  slug: string;
  title: string;
  part: "Foundations of Data Systems" | "Distributed Data" | "Derived Data";
};

export const chapters: Chapter[] = [
  { number: 1, slug: "reliable-scalable-maintainable", title: "Reliable, Scalable, and Maintainable Applications", part: "Foundations of Data Systems" },
  { number: 2, slug: "data-models-and-query-languages", title: "Data Models and Query Languages", part: "Foundations of Data Systems" },
  { number: 3, slug: "storage-and-retrieval", title: "Storage and Retrieval", part: "Foundations of Data Systems" },
  { number: 4, slug: "encoding-and-evolution", title: "Encoding and Evolution", part: "Foundations of Data Systems" },
  { number: 5, slug: "replication", title: "Replication", part: "Distributed Data" },
  { number: 6, slug: "partitioning", title: "Partitioning", part: "Distributed Data" },
  { number: 7, slug: "transactions", title: "Transactions", part: "Distributed Data" },
  { number: 8, slug: "trouble-with-distributed-systems", title: "The Trouble with Distributed Systems", part: "Distributed Data" },
  { number: 9, slug: "consistency-and-consensus", title: "Consistency and Consensus", part: "Distributed Data" },
  { number: 10, slug: "batch-processing", title: "Batch Processing", part: "Derived Data" },
  { number: 11, slug: "stream-processing", title: "Stream Processing", part: "Derived Data" },
  { number: 12, slug: "future-of-data-systems", title: "The Future of Data Systems", part: "Derived Data" },
];

export function getChapterBySlug(slug: string): Chapter | undefined {
  return chapters.find((c) => c.slug === slug);
}
