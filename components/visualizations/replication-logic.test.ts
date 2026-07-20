import { describe, it, expect } from "vitest";
import { visibleEventsForFollower, ReplicationEvent, FollowerConfig } from "./replication-logic";

describe("visibleEventsForFollower", () => {
  const events: ReplicationEvent[] = [
    { id: "e1", committedAtMs: 0 },
    { id: "e2", committedAtMs: 1000 },
    { id: "e3", committedAtMs: 2000 },
  ];

  it("shows only events whose lag has elapsed", () => {
    const follower: FollowerConfig = { id: "f1", lagMs: 1500, alive: true };
    const visible = visibleEventsForFollower(events, follower, 2000);
    expect(visible.map((e) => e.id)).toEqual(["e1"]);
  });

  it("shows nothing for a dead follower", () => {
    const follower: FollowerConfig = { id: "f1", lagMs: 0, alive: false };
    const visible = visibleEventsForFollower(events, follower, 5000);
    expect(visible).toHaveLength(0);
  });

  it("shows everything once enough time has passed", () => {
    const follower: FollowerConfig = { id: "f1", lagMs: 100, alive: true };
    const visible = visibleEventsForFollower(events, follower, 10000);
    expect(visible).toHaveLength(3);
  });
});
