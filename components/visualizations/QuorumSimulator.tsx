"use client";

import { useReducer } from "react";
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
  | { type: "setReadQueries"; ids: string[] }
  | { type: "clearSelections" };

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
    case "clearSelections":
      return { ...state, writeAcks: [], readQueries: [] };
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
  colorClass,
}: {
  nodeIds: string[];
  selected: string[];
  onToggle: (id: string) => void;
  selectedLabel: (id: string) => string;
  colorClass: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {nodeIds.map((id) => {
        const isSelected = selected.includes(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${id}, ${isSelected ? selectedLabel(id) : "not selected"}`}
            onClick={() => onToggle(id)}
            className={`w-12 h-12 rounded-full border-2 text-xs font-medium flex items-center justify-center transition-colors ${
              isSelected
                ? colorClass
                : "border-neutral-300 dark:border-neutral-700 text-neutral-500 dark:text-neutral-500"
            }`}
          >
            {id}
          </button>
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
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          N (total nodes): {state.n}
          <input
            type="range"
            min={MIN_N}
            max={MAX_N}
            step={1}
            value={state.n}
            onChange={(e) => dispatch({ type: "setN", n: Number(e.target.value) })}
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          W (write quorum): {state.w}
          <input
            type="range"
            min={1}
            max={state.n}
            step={1}
            value={state.w}
            onChange={(e) => dispatch({ type: "setW", w: Number(e.target.value) })}
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          R (read quorum): {state.r}
          <input
            type="range"
            min={1}
            max={state.n}
            step={1}
            value={state.r}
            onChange={(e) => dispatch({ type: "setR", r: Number(e.target.value) })}
            className="w-full"
          />
        </label>
      </div>

      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        W + R = {state.w + state.r}, N = {state.n} — this configuration is{" "}
        <span className={guaranteed ? "text-green-700 dark:text-green-400 font-medium" : "text-amber-700 dark:text-amber-400 font-medium"}>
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
            <button
              type="button"
              onClick={() =>
                dispatch({ type: "setWriteAcks", ids: pickRandomNodes(nodeIds, state.w) })
              }
              className="px-2 py-1 text-xs border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300"
            >
              Randomize
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: "setWriteAcks", ids: [] })}
              className="px-2 py-1 text-xs border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300"
            >
              Clear
            </button>
          </div>
        </div>
        <NodeToggleGrid
          nodeIds={nodeIds}
          selected={state.writeAcks}
          onToggle={(id) => dispatch({ type: "toggleWriteAck", id })}
          selectedLabel={() => "acknowledged the write"}
          colorClass="border-orange-600 dark:border-orange-500 bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-400"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">
            Read query set ({state.readQueries.length} of {state.r} selected)
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                dispatch({ type: "setReadQueries", ids: pickRandomNodes(nodeIds, state.r) })
              }
              className="px-2 py-1 text-xs border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300"
            >
              Randomize
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: "setReadQueries", ids: [] })}
              className="px-2 py-1 text-xs border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300"
            >
              Clear
            </button>
          </div>
        </div>
        <NodeToggleGrid
          nodeIds={nodeIds}
          selected={state.readQueries}
          onToggle={(id) => dispatch({ type: "toggleReadQuery", id })}
          selectedLabel={() => "queried by the read"}
          colorClass="border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400"
        />
      </div>

      <div
        className={`rounded p-3 text-sm ${
          overlaps === null
            ? "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400"
            : overlaps
              ? "bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-400"
              : "bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-400"
        }`}
        aria-live="polite"
        aria-atomic="true"
      >
        {resultMessage}
      </div>
    </div>
  );
}
