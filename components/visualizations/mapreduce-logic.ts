export function map(lines: string[]): [string, number][] {
  return lines.map((line) => [line, 1]);
}

export function shuffle(pairs: [string, number][]): Record<string, number[]> {
  const grouped: Record<string, number[]> = {};
  for (const [key, value] of pairs) {
    grouped[key] = grouped[key] ?? [];
    grouped[key].push(value);
  }
  return grouped;
}

export function reduce(grouped: Record<string, number[]>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(grouped).map(([key, values]) => [key, values.reduce((a, b) => a + b, 0)])
  );
}
