export type PingOutcome = "delivered-in-time" | "delivered-late" | "dropped";

export function classifyPing(
  dropped: boolean,
  actualDelayMs: number,
  timeoutMs: number
): PingOutcome {
  if (dropped) return "dropped";
  return actualDelayMs <= timeoutMs ? "delivered-in-time" : "delivered-late";
}
