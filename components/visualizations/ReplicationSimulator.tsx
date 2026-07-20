"use client";

import { useEffect, useState } from "react";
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
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "async"}
            onChange={() => setMode("async")}
          />
          Async
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "sync"}
            onChange={() => setMode("sync")}
          />
          Sync
        </label>
        <button
          onClick={write}
          disabled={mode === "sync" && !allCaughtUp}
          className="px-3 py-1 bg-orange-600 rounded text-white hover:bg-orange-700 disabled:opacity-40"
        >
          {mode === "sync" && !allCaughtUp ? "Waiting..." : "Write"}
        </button>
        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          Leader log: {events.length} events
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {followers.map((f) => {
          const visible = visibleEventsForFollower(events, f, nowMs);
          return (
            <div
              key={f.id}
              className="border border-neutral-300 dark:border-neutral-700 rounded p-3 space-y-2"
            >
              <p className="font-medium">{f.id}</p>
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                {f.alive
                  ? `${visible.length} / ${events.length} events visible`
                  : "down"}
              </p>
              <label className="block text-xs text-neutral-600 dark:text-neutral-400">
                Lag: {f.lagMs}ms
                <input
                  type="range"
                  min={0}
                  max={3000}
                  step={100}
                  value={f.lagMs}
                  onChange={(e) => setLag(f.id, Number(e.target.value))}
                  className="w-full"
                />
              </label>
              <button
                onClick={() => toggleAlive(f.id)}
                className="text-xs underline text-neutral-700 dark:text-neutral-300"
              >
                {f.alive ? "Kill node" : "Revive node"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
