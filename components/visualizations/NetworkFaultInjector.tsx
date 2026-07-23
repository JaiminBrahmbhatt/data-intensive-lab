"use client";

import { useEffect, useReducer, useState } from "react";
import { Badge, Button, Slider, Switch } from "@astryxdesign/core";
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

const OUTCOME_VARIANT: Record<PingOutcome, "success" | "warning" | "error"> = {
  "delivered-in-time": "success",
  "delivered-late": "warning",
  dropped: "error",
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
    const interval = setInterval(sendPing, 900);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    <div className="space-y-6 border border-[color:var(--color-border-default)] rounded p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 flex-1">
          <div className="flex flex-col items-center gap-1">
            <div className="w-16 h-16 rounded-full border-2 border-orange-600 dark:border-orange-500 flex items-center justify-center text-sm font-medium">
              Node A
            </div>
            <span className="text-xs text-secondary">sends pings</span>
          </div>
          <div className="flex-1 h-px bg-[color:var(--color-border-default)] relative">
            {latest && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <Badge
                  variant={OUTCOME_VARIANT[latest.outcome]}
                  label={OUTCOME_LABEL[latest.outcome]}
                />
              </span>
            )}
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="w-16 h-16 rounded-full border-2 border-[color:var(--color-border-default)] flex items-center justify-center text-sm font-medium">
              Node B
            </div>
            <span className="text-xs text-secondary">always alive</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Slider props are a discriminated union (single vs. range), so
            TS can't infer inline callback param types — annotate explicitly. */}
        <Slider
          label="Drop rate"
          value={dropRatePct}
          onChange={(value: number) => setDropRatePct(value)}
          min={0}
          max={100}
          step={1}
          valueDisplay="text"
          formatValue={(value: number) => `${value}%`}
        />
        <Slider
          label="Timeout threshold"
          value={timeoutMs}
          onChange={(value: number) => setTimeoutMs(value)}
          min={50}
          max={2000}
          step={10}
          valueDisplay="text"
          formatValue={(value: number) => `${value}ms`}
        />
        <Slider
          label="Minimum delay"
          value={minDelayMs}
          onChange={(value: number) => setMinDelayMs(Math.min(value, maxDelayMs))}
          min={0}
          max={2000}
          step={10}
          valueDisplay="text"
          formatValue={(value: number) => `${value}ms`}
        />
        <Slider
          label="Maximum delay"
          value={maxDelayMs}
          onChange={(value: number) => setMaxDelayMs(Math.max(value, minDelayMs))}
          min={0}
          max={2000}
          step={10}
          valueDisplay="text"
          formatValue={(value: number) => `${value}ms`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button label="Send ping" variant="primary" onClick={sendPing} />
        <Switch
          label="Auto-send every ~900ms"
          value={autoSend}
          onChange={(checked) => setAutoSend(checked)}
        />
        <Button
          label="Reset log"
          variant="secondary"
          onClick={() => dispatch({ type: "reset" })}
        />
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
        <div className="border border-[color:var(--color-border-default)] rounded p-3 space-y-2">
          <Badge variant="success" label={OUTCOME_LABEL["delivered-in-time"]} />
          <p className="text-2xl font-semibold">{counts["delivered-in-time"]}</p>
        </div>
        <div className="border border-[color:var(--color-border-default)] rounded p-3 space-y-2">
          <Badge variant="warning" label={OUTCOME_LABEL["delivered-late"]} />
          <p className="text-2xl font-semibold">{counts["delivered-late"]}</p>
          <p className="text-xs text-secondary">(falsely suspected dead)</p>
        </div>
        <div className="border border-[color:var(--color-border-default)] rounded p-3 space-y-2">
          <Badge variant="error" label={OUTCOME_LABEL.dropped} />
          <p className="text-2xl font-semibold">{counts.dropped}</p>
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-secondary">Ping log (most recent first)</p>
        <ul
          className="max-h-56 overflow-y-auto text-xs font-mono space-y-1"
          aria-label="Ping outcome log"
        >
          {state.log.length === 0 && (
            <li className="text-secondary font-sans italic">
              Send a ping to see it logged here.
            </li>
          )}
          {state.log.map((record) => (
            <li
              key={record.id}
              className="flex items-center justify-between border border-[color:var(--color-border-default)] rounded px-2 py-1"
            >
              <Badge variant={OUTCOME_VARIANT[record.outcome]} label={OUTCOME_LABEL[record.outcome]} />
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
