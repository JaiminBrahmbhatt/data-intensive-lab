"use client";

import { useReducer } from "react";
import { Button, Slider } from "@astryxdesign/core";
import { quorumGuaranteesConsistency, readSetOverlapsWriteSet } from "./quorum-logic";

const MIN_N = 3;
const MAX_N = 7;

type QuorumState = {
  n: number;
  w: number;
  r: number;
  writeAcks: string[];
  readQueries: string[];
};

type QuorumAction =
  | { type: "setN"; n: number }
  | { type: "setW"; w: number }
  | { type: "setR"; r: number }
  | { type: "toggleWriteAck"; id: string }
  | { type: "toggleReadQuery"; id: string }
  | { type: "setWriteAcks"; ids: string[] }
  | { type: "setReadQueries"; ids: string[] };

function nodeIdsFor(n: number): string[] {
  return Array.from({ length: n }, (_, i) => `N${i + 1}`);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Pure: every action derives the next state entirely from the current state
// and its own already-decided payload (random node picks are sampled outside
// the reducer, in pickRandomNodes, then passed in as plain ids). Safe for
// React to invoke twice under StrictMode.
function quorumReducer(state: QuorumState, action: QuorumAction): QuorumState {
  switch (action.type) {
    case "setN": {
      const n = clamp(action.n, MIN_N, MAX_N);
      const w = Math.min(state.w, n);
      const r = Math.min(state.r, n);
      return { n, w, r, writeAcks: [], readQueries: [] };
    }
    case "setW": {
      const w = clamp(action.w, 1, state.n);
      return { ...state, w, writeAcks: [] };
    }
    case "setR": {
      const r = clamp(action.r, 1, state.n);
      return { ...state, r, readQueries: [] };
    }
    case "toggleWriteAck": {
      if (state.writeAcks.includes(action.id)) {
        return { ...state, writeAcks: state.writeAcks.filter((id) => id !== action.id) };
      }
      if (state.writeAcks.length >= state.w) return state;
      return { ...state, writeAcks: [...state.writeAcks, action.id] };
    }
    case "toggleReadQuery": {
      if (state.readQueries.includes(action.id)) {
        return { ...state, readQueries: state.readQueries.filter((id) => id !== action.id) };
      }
      if (state.readQueries.length >= state.r) return state;
      return { ...state, readQueries: [...state.readQueries, action.id] };
    }
    case "setWriteAcks":
      return { ...state, writeAcks: action.ids };
    case "setReadQueries":
      return { ...state, readQueries: action.ids };
    default:
      return state;
  }
}

// Randomness lives here, outside the reducer, so quorumReducer stays pure.
function pickRandomNodes(nodeIds: string[], count: number): string[] {
  const shuffled = [...nodeIds].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function NodeToggleGrid({
  nodeIds,
  selected,
  onToggle,
  selectedLabel,
}: {
  nodeIds: string[];
  selected: string[];
  onToggle: (id: string) => void;
  selectedLabel: (id: string) => string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {nodeIds.map((id) => {
        const isSelected = selected.includes(id);
        return (
          <Button
            key={id}
            label={id}
            variant={isSelected ? "primary" : "ghost"}
            aria-pressed={isSelected}
            aria-label={`${id}, ${isSelected ? selectedLabel(id) : "not selected"}`}
            onClick={() => onToggle(id)}
          />
        );
      })}
    </div>
  );
}

export function QuorumSimulator() {
  const [state, dispatch] = useReducer(quorumReducer, {
    n: 5,
    w: 3,
    r: 3,
    writeAcks: [],
    readQueries: [],
  });

  const nodeIds = nodeIdsFor(state.n);
  const guaranteed = quorumGuaranteesConsistency(state.n, state.w, state.r);
  const writeComplete = state.writeAcks.length === state.w;
  const readComplete = state.readQueries.length === state.r;
  const overlaps =
    writeComplete && readComplete
      ? readSetOverlapsWriteSet(state.writeAcks, state.readQueries)
      : null;

  let resultMessage: string;
  if (!writeComplete || !readComplete) {
    resultMessage = `Select ${state.w} node${state.w === 1 ? "" : "s"} that acknowledged the write and ${state.r} node${state.r === 1 ? "" : "s"} for the read to run the check.`;
  } else if (overlaps) {
    resultMessage = guaranteed
      ? `Overlap found. W + R (${state.w + state.r}) > N (${state.n}), so any read set of this size is guaranteed to share at least one node with any write set of this size — this is just one example of that guarantee holding.`
      : `Overlap found this time, but W + R (${state.w + state.r}) ≤ N (${state.n}) means this was luck, not a guarantee. Try different nodes below — a disjoint read is still possible with this configuration.`;
  } else {
    resultMessage = `No overlap. The read queried none of the nodes that acknowledged the write, so it can return stale data. This is only possible because W + R (${state.w + state.r}) ≤ N (${state.n}) — the quorum math promises nothing here.`;
  }

  return (
    <div className="space-y-6 border border-[color:var(--color-border-default)] rounded p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Slider props are a discriminated union (single vs. range), so
            TS can't infer inline callback param types — annotate explicitly. */}
        <Slider
          label="N (total nodes)"
          value={state.n}
          onChange={(value: number) => dispatch({ type: "setN", n: value })}
          min={MIN_N}
          max={MAX_N}
          step={1}
          valueDisplay="text"
        />
        <Slider
          label="W (write quorum)"
          value={state.w}
          onChange={(value: number) => dispatch({ type: "setW", w: value })}
          min={1}
          max={state.n}
          step={1}
          valueDisplay="text"
        />
        <Slider
          label="R (read quorum)"
          value={state.r}
          onChange={(value: number) => dispatch({ type: "setR", r: value })}
          min={1}
          max={state.n}
          step={1}
          valueDisplay="text"
        />
      </div>

      <p className="text-xs text-secondary">
        W + R = {state.w + state.r}, N = {state.n} — this configuration is{" "}
        <span className={guaranteed ? "text-success font-medium" : "text-warning font-medium"}>
          {guaranteed ? "guaranteed to overlap" : "not guaranteed to overlap"}
        </span>{" "}
        (W + R {guaranteed ? ">" : "≤"} N).
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">
            Write acknowledgments ({state.writeAcks.length} of {state.w} selected)
          </p>
          <div className="flex gap-2">
            <Button
              label="Randomize"
              variant="secondary"
              size="sm"
              onClick={() =>
                dispatch({ type: "setWriteAcks", ids: pickRandomNodes(nodeIds, state.w) })
              }
            />
            <Button
              label="Clear"
              variant="secondary"
              size="sm"
              onClick={() => dispatch({ type: "setWriteAcks", ids: [] })}
            />
          </div>
        </div>
        <NodeToggleGrid
          nodeIds={nodeIds}
          selected={state.writeAcks}
          onToggle={(id) => dispatch({ type: "toggleWriteAck", id })}
          selectedLabel={() => "acknowledged the write"}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">
            Read query set ({state.readQueries.length} of {state.r} selected)
          </p>
          <div className="flex gap-2">
            <Button
              label="Randomize"
              variant="secondary"
              size="sm"
              onClick={() =>
                dispatch({ type: "setReadQueries", ids: pickRandomNodes(nodeIds, state.r) })
              }
            />
            <Button
              label="Clear"
              variant="secondary"
              size="sm"
              onClick={() => dispatch({ type: "setReadQueries", ids: [] })}
            />
          </div>
        </div>
        <NodeToggleGrid
          nodeIds={nodeIds}
          selected={state.readQueries}
          onToggle={(id) => dispatch({ type: "toggleReadQuery", id })}
          selectedLabel={() => "queried by the read"}
        />
      </div>

      <div
        className={`rounded p-3 text-sm ${
          overlaps === null
            ? "bg-muted text-secondary"
            : overlaps
              ? "bg-success-muted text-success"
              : "bg-error-muted text-error"
        }`}
        aria-live="polite"
        aria-atomic="true"
      >
        {resultMessage}
      </div>
    </div>
  );
}
