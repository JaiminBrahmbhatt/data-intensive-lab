"use client";

import { useEffect, useState } from "react";
import { Button, SegmentedControl, SegmentedControlItem, Slider } from "@astryxdesign/core";
import {
  ReplicationEvent,
  FollowerConfig,
  visibleEventsForFollower,
} from "./replication-logic";

export function ReplicationSimulator() {
  const [mode, setMode] = useState<"sync" | "async">("async");
  const [events, setEvents] = useState<ReplicationEvent[]>([]);
  const [followers, setFollowers] = useState<FollowerConfig[]>([
    { id: "follower-1", lagMs: 500, alive: true },
    { id: "follower-2", lagMs: 1500, alive: true },
    { id: "follower-3", lagMs: 3000, alive: true },
  ]);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => setNowMs(Date.now() - start), 100);
    return () => clearInterval(interval);
  }, []);

  const allCaughtUp = followers
    .filter((f) => f.alive)
    .every(
      (f) => visibleEventsForFollower(events, f, nowMs).length === events.length
    );

  const write = () => {
    if (mode === "sync" && !allCaughtUp) return;
    setEvents((prev) => [...prev, { id: `e${prev.length}`, committedAtMs: nowMs }]);
  };

  const setLag = (id: string, lagMs: number) =>
    setFollowers((prev) => prev.map((f) => (f.id === id ? { ...f, lagMs } : f)));

  const toggleAlive = (id: string) =>
    setFollowers((prev) =>
      prev.map((f) => (f.id === id ? { ...f, alive: !f.alive } : f))
    );

  return (
    <div className="space-y-6 border border-[color:var(--color-border-default)] rounded p-6">
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl
          label="Replication mode"
          value={mode}
          onChange={(value) => setMode(value === "sync" ? "sync" : "async")}
        >
          <SegmentedControlItem value="async" label="Async" />
          <SegmentedControlItem value="sync" label="Sync" />
        </SegmentedControl>
        <Button
          label={mode === "sync" && !allCaughtUp ? "Waiting..." : "Write"}
          variant="primary"
          isDisabled={mode === "sync" && !allCaughtUp}
          onClick={write}
        />
        <span className="text-sm text-secondary">
          Leader log: {events.length} events
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {followers.map((f) => {
          const visible = visibleEventsForFollower(events, f, nowMs);
          return (
            <div
              key={f.id}
              className="border border-[color:var(--color-border-default)] rounded p-3 space-y-2"
            >
              <p className="font-medium">{f.id}</p>
              <p className="text-sm text-secondary">
                {f.alive
                  ? `${visible.length} / ${events.length} events visible`
                  : "down"}
              </p>
              {/* Slider props are a discriminated union (single vs. range), so
                  TS can't infer inline callback param types — annotate explicitly. */}
              <Slider
                label={`${f.id} lag`}
                value={f.lagMs}
                onChange={(value: number) => setLag(f.id, value)}
                min={0}
                max={3000}
                step={100}
                valueDisplay="text"
                formatValue={(value: number) => `${value}ms`}
              />
              <Button
                label={f.alive ? "Kill node" : "Revive node"}
                variant="ghost"
                size="sm"
                onClick={() => toggleAlive(f.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
