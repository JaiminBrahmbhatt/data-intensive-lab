export type ReplicationEvent = {
  id: string;
  committedAtMs: number;
};

export type FollowerConfig = {
  id: string;
  lagMs: number;
  alive: boolean;
};

export function visibleEventsForFollower(
  events: ReplicationEvent[],
  follower: FollowerConfig,
  nowMs: number
): ReplicationEvent[] {
  if (!follower.alive) return [];
  return events.filter((e) => e.committedAtMs + follower.lagMs <= nowMs);
}
