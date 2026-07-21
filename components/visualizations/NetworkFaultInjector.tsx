"use client";

import { useEffect, useReducer, useState } from "react";
import { classifyPing, PingOutcome } from "./network-logic";

type PingRecord = {
  id: number;
  outcome: PingOutcome;
  delayMs: number;
};

type NetworkState = {
  log: PingRecord[];
  nextId: number;
};

type NetworkAction =
  | { type: "ping"; outcome: PingOutcome; delayMs: number }
  | { type: "reset" };

const MAX_LOG_ENTRIES = 20;

// Pure: the next state is computed entirely from the current state and the
// action's already-sampled outcome/delay. All randomness happens before
// dispatch, outside this function, so it's safe for React to invoke twice
// under StrictMode.
function networkReducer(state: NetworkState, action: NetworkAction): NetworkState {
  switch (action.type) {
    case "ping": {
      const record: PingRecord = {
        id: state.nextId,
        outcome: action.outcome,
        delayMs: action.delayMs,
      };
      return {
        nextId: state.nextId + 1,
        log: [record, ...state.log].slice(0, MAX_LOG_ENTRIES),
      };
    }
    case "reset":
      return { log: [], nextId: 0 };
    default:
      return state;
  }
}

// Randomness lives here, outside classifyPing, so the classification logic
// stays pure and testable on its own.
function samplePingOutcome(
  dropRatePct: number,
  minDelayMs: number,
  maxDelayMs: number,
  timeoutMs: number
): { outcome: PingOutcome; delayMs: number } {
  const dropped = Math.random() * 100 < dropRatePct;
  const actualDelayMs = Math.round(
    minDelayMs + Math.random() * (maxDelayMs - minDelayMs)
  );
  return { outcome: classifyPing(dropped, actualDelayMs, timeoutMs), delayMs: actualDelayMs };
}

const OUTCOME_LABEL: Record<PingOutcome, string> = {
  "delivered-in-time": "Delivered in time",
  "delivered-late": "Delivered late",
  dropped: "Dropped",
};

const OUTCOME_CLASSES: Record<PingOutcome, string> = {
  "delivered-in-time":
    "bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-400 border-green-300 dark:border-green-800",
  "delivered-late":
    "bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-800",
  dropped:
    "bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-400 border-red-300 dark:border-red-800",
};

export function NetworkFaultInjector() {
  const [dropRatePct, setDropRatePct] = useState(15);
  const [minDelayMs, setMinDelayMs] = useState(20);
  const [maxDelayMs, setMaxDelayMs] = useState(600);
  const [timeoutMs, setTimeoutMs] = useState(400);
  const [autoSend, setAutoSend] = useState(false);
  const [state, dispatch] = useReducer(networkReducer, { log: [], nextId: 0 });

  function sendPing() {
    const { outcome, delayMs } = samplePingOutcome(
      dropRatePct,
      minDelayMs,
      maxDelayMs,
      timeoutMs
    );
    dispatch({ type: "ping", outcome, delayMs });
  }

  useEffect(() => {
    if (!autoSend) return;
    const interval = setInterval(() => {
      const { outcome, delayMs } = samplePingOutcome(
        dropRatePct,
        minDelayMs,
        maxDelayMs,
        timeoutMs
      );
      dispatch({ type: "ping", outcome, delayMs });
    }, 900);
    return () => clearInterval(interval);
  }, [autoSend, dropRatePct, minDelayMs, maxDelayMs, timeoutMs]);

  const counts = state.log.reduce(
    (acc, record) => {
      acc[record.outcome] += 1;
      return acc;
    },
    { "delivered-in-time": 0, "delivered-late": 0, dropped: 0 } as Record<
      PingOutcome,
      number
    >
  );

  const latest = state.log[0];

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 flex-1">
          <div className="flex flex-col items-center gap-1">
            <div className="w-16 h-16 rounded-full border-2 border-orange-600 dark:border-orange-500 flex items-center justify-center text-sm font-medium">
              Node A
            </div>
            <span className="text-xs text-neutral-600 dark:text-neutral-400">
              sends pings
            </span>
          </div>
          <div className="flex-1 h-px bg-neutral-300 dark:bg-neutral-700 relative">
            {latest && (
              <span
                className={`absolute -top-3 left-1/2 -translate-x-1/2 text-xs px-2 py-0.5 rounded border whitespace-nowrap ${OUTCOME_CLASSES[latest.outcome]}`}
              >
                {OUTCOME_LABEL[latest.outcome]}
              </span>
            )}
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="w-16 h-16 rounded-full border-2 border-neutral-500 dark:border-neutral-400 flex items-center justify-center text-sm font-medium">
              Node B
            </div>
            <span className="text-xs text-neutral-600 dark:text-neutral-400">
              always alive
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Drop rate: {dropRatePct}%
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={dropRatePct}
            onChange={(e) => setDropRatePct(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Timeout threshold: {timeoutMs}ms
          <input
            type="range"
            min={50}
            max={2000}
            step={10}
            value={timeoutMs}
            onChange={(e) => setTimeoutMs(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Minimum delay: {minDelayMs}ms
          <input
            type="range"
            min={0}
            max={2000}
            step={10}
            value={minDelayMs}
            onChange={(e) =>
              setMinDelayMs(Math.min(Number(e.target.value), maxDelayMs))
            }
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Maximum delay: {maxDelayMs}ms
          <input
            type="range"
            min={0}
            max={2000}
            step={10}
            value={maxDelayMs}
            onChange={(e) =>
              setMaxDelayMs(Math.max(Number(e.target.value), minDelayMs))
            }
            className="w-full"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={sendPing}
          className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600 text-sm"
        >
          Send ping
        </button>
        <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={autoSend}
            onChange={(e) => setAutoSend(e.target.checked)}
          />
          Auto-send every ~900ms
        </label>
        <button
          onClick={() => dispatch({ type: "reset" })}
          className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm"
        >
          Reset log
        </button>
      </div>

      <p className="text-sm min-h-[1.5rem]" aria-live="polite" aria-atomic="true">
        {latest
          ? `Last ping: ${OUTCOME_LABEL[latest.outcome]} (${latest.delayMs}ms).${
              latest.outcome === "delivered-late"
                ? " A timeout-based failure detector watching this link would already have declared Node B dead before this reply arrived — Node B was alive the whole time."
                : ""
            }`
          : "No pings sent yet."}
      </p>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="border border-green-300 dark:border-green-800 rounded p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Delivered in time
          </p>
          <p className="text-2xl font-semibold text-green-700 dark:text-green-400">
            {counts["delivered-in-time"]}
          </p>
        </div>
        <div className="border border-amber-300 dark:border-amber-800 rounded p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Delivered late (falsely suspected dead)
          </p>
          <p className="text-2xl font-semibold text-amber-700 dark:text-amber-400">
            {counts["delivered-late"]}
          </p>
        </div>
        <div className="border border-red-300 dark:border-red-800 rounded p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Dropped</p>
          <p className="text-2xl font-semibold text-red-700 dark:text-red-400">
            {counts.dropped}
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Ping log (most recent first)
        </p>
        <ul
          className="max-h-56 overflow-y-auto text-xs font-mono space-y-1"
          aria-label="Ping outcome log"
        >
          {state.log.length === 0 && (
            <li className="text-neutral-500 dark:text-neutral-500 font-sans italic">
              Send a ping to see it logged here.
            </li>
          )}
          {state.log.map((record) => (
            <li
              key={record.id}
              className={`flex items-center justify-between border rounded px-2 py-1 ${OUTCOME_CLASSES[record.outcome]}`}
            >
              <span>{OUTCOME_LABEL[record.outcome]}</span>
              <span>
                {record.outcome === "dropped" ? "n/a" : `${record.delayMs}ms`}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
