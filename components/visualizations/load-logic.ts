/**
 * Computes the p-th percentile of a set of latency samples.
 *
 * IMPORTANT: `sortedLatenciesMs` must already be sorted in ascending
 * order. This function does not sort its input — it simply indexes
 * into the array assuming that order. Passing unsorted data will
 * silently produce a meaningless result instead of a percentile.
 */
export function percentile(sortedLatenciesMs: number[], p: number): number {
  if (sortedLatenciesMs.length === 0) return 0;
  const index = Math.ceil((p / 100) * sortedLatenciesMs.length) - 1;
  return sortedLatenciesMs[Math.max(0, Math.min(index, sortedLatenciesMs.length - 1))];
}

export type HistogramBucket = {
  bucketStart: number;
  bucketEnd: number;
  count: number;
  heightPct: number;
};

export type Histogram = {
  buckets: HistogramBucket[];
  min: number;
  max: number;
};

/**
 * Buckets a set of latency samples into `bucketCount` equal-width buckets
 * for rendering as a histogram.
 *
 * Like `percentile`, this assumes `sortedLatenciesMs` is already sorted in
 * ascending order — it reads the min/max off the first and last elements
 * rather than scanning for them.
 */
export function buildHistogram(
  sortedLatenciesMs: number[],
  bucketCount: number
): Histogram {
  if (sortedLatenciesMs.length === 0) return { buckets: [], min: 0, max: 0 };

  const min = sortedLatenciesMs[0];
  const max = sortedLatenciesMs[sortedLatenciesMs.length - 1];
  // Guard against a zero-width span (e.g. a single distinct value), which
  // would otherwise divide by zero below.
  const span = Math.max(1, max - min);
  const bucketWidth = span / bucketCount;

  const counts = new Array(bucketCount).fill(0);
  for (const value of sortedLatenciesMs) {
    const idx = Math.min(
      bucketCount - 1,
      Math.floor((value - min) / bucketWidth)
    );
    counts[idx]++;
  }

  const maxCount = Math.max(...counts);
  const buckets: HistogramBucket[] = counts.map((count, i) => ({
    bucketStart: Math.round(min + i * bucketWidth),
    bucketEnd: Math.round(min + (i + 1) * bucketWidth),
    count,
    heightPct: maxCount === 0 ? 0 : (count / maxCount) * 100,
  }));

  return { buckets, min, max };
}
