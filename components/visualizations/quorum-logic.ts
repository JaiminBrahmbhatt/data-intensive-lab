export function quorumGuaranteesConsistency(n: number, w: number, r: number): boolean {
  return w + r > n;
}

export function readSetOverlapsWriteSet(
  writeAckNodeIds: string[],
  readQueryNodeIds: string[]
): boolean {
  return readQueryNodeIds.some((id) => writeAckNodeIds.includes(id));
}
