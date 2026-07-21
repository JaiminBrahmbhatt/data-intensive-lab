export function hashToRingPosition(key: string, ringSize: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % ringSize;
}

export function assignKeyToNode(
  keyPosition: number,
  nodes: { id: string; position: number }[]
): string {
  const sorted = [...nodes].sort((a, b) => a.position - b.position);
  const next = sorted.find((n) => n.position >= keyPosition);
  return (next ?? sorted[0]).id;
}
