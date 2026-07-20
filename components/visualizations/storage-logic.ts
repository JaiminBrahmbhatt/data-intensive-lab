/**
 * LSM-tree side: decides whether the in-memory memtable has grown large
 * enough that it should be written out to disk as a new sorted segment.
 */
export function shouldFlush(memtableSize: number, thresholdSize: number): boolean {
  return memtableSize >= thresholdSize;
}

/**
 * LSM-tree side: once there are more on-disk segments than the configured
 * maximum, merge all of them into a single compacted segment. The merged
 * segment's size is the sum of the inputs (this simulator doesn't model
 * discarding overwritten/deleted keys during the merge).
 */
export function compactSegments(segmentSizes: number[], maxSegments: number): number[] {
  if (segmentSizes.length <= maxSegments) return segmentSizes;
  const merged = segmentSizes.reduce((a, b) => a + b, 0);
  return [merged];
}

/**
 * B-tree side: decides whether a leaf page holding `entryCount` keys has
 * reached its fixed `pageCapacity` and needs to split into two pages.
 */
export function shouldSplitPage(entryCount: number, pageCapacity: number): boolean {
  return entryCount >= pageCapacity;
}
