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
