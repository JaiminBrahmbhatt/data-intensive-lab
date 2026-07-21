"use client";

import { useEffect, useReducer, useState } from "react";
import { hashToRingPosition, assignKeyToNode } from "./partitioning-logic";

const RING_SIZE = 360;
const HIGHLIGHT_MS = 1400;
const CENTER = 160;
const RADIUS = 130;

type RingNode = { id: string; label: string; position: number; colorIndex: number };
type RingKey = { id: string; label: string; position: number; nodeId: string };

type RingState = {
  nodes: RingNode[];
  keys: RingKey[];
  nextNodeNum: number;
  nextKeyNum: number;
  movedKeyIds: string[];
};

type Action =
  | { type: "addNode"; label: string }
  | { type: "removeNode"; id: string }
  | { type: "addKey"; label: string }
  | { type: "removeKey"; id: string }
  | { type: "clearMoved" }
  | { type: "reset" };

const NODE_COLORS = [
  "text-orange-600 dark:text-orange-400",
  "text-blue-600 dark:text-blue-400",
  "text-emerald-600 dark:text-emerald-400",
  "text-purple-600 dark:text-purple-400",
  "text-pink-600 dark:text-pink-400",
  "text-cyan-600 dark:text-cyan-400",
];

const INITIAL_NODE_LABELS = ["node-18", "node-54", "node-90"];
const INITIAL_KEY_LABELS = ["apple", "banana", "cherry", "date", "fig"];

function reassignKeys(keys: RingKey[], nodes: RingNode[]): RingKey[] {
  return keys.map((k) => ({ ...k, nodeId: assignKeyToNode(k.position, nodes) }));
}

function movedIds(before: RingKey[], after: RingKey[]): string[] {
  const beforeById = new Map(before.map((k) => [k.id, k.nodeId]));
  return after
    .filter((k) => beforeById.get(k.id) !== k.nodeId)
    .map((k) => k.id);
}

function initialState(): RingState {
  const nodes: RingNode[] = INITIAL_NODE_LABELS.map((label, i) => ({
    id: `node-${i + 1}`,
    label,
    position: hashToRingPosition(label, RING_SIZE),
    colorIndex: i,
  }));
  const rawKeys: RingKey[] = INITIAL_KEY_LABELS.map((label, i) => ({
    id: `key-${i + 1}`,
    label,
    position: hashToRingPosition(label, RING_SIZE),
    nodeId: "",
  }));
  return {
    nodes,
    keys: reassignKeys(rawKeys, nodes),
    nextNodeNum: nodes.length + 1,
    nextKeyNum: rawKeys.length + 1,
    movedKeyIds: [],
  };
}

// Pure: every action computes the entire next state (ids, positions,
// reassignments, and which keys moved) from the current state alone, with
// no side effects. Safe for React to invoke twice under StrictMode.
function reducer(state: RingState, action: Action): RingState {
  switch (action.type) {
    case "addNode": {
      const label = action.label.trim();
      if (!label || state.nodes.some((n) => n.label === label)) return state;
      const node: RingNode = {
        id: `node-${state.nextNodeNum}`,
        label,
        position: hashToRingPosition(label, RING_SIZE),
        colorIndex: state.nextNodeNum - 1,
      };
      const nodes = [...state.nodes, node];
      const keys = reassignKeys(state.keys, nodes);
      return {
        ...state,
        nodes,
        keys,
        nextNodeNum: state.nextNodeNum + 1,
        movedKeyIds: movedIds(state.keys, keys),
      };
    }
    case "removeNode": {
      if (state.nodes.length <= 1) return state;
      const nodes = state.nodes.filter((n) => n.id !== action.id);
      const keys = reassignKeys(state.keys, nodes);
      return {
        ...state,
        nodes,
        keys,
        movedKeyIds: movedIds(state.keys, keys),
      };
    }
    case "addKey": {
      const label = action.label.trim();
      if (!label || state.keys.some((k) => k.label === label)) return state;
      const position = hashToRingPosition(label, RING_SIZE);
      const key: RingKey = {
        id: `key-${state.nextKeyNum}`,
        label,
        position,
        nodeId: assignKeyToNode(position, state.nodes),
      };
      return {
        ...state,
        keys: [...state.keys, key],
        nextKeyNum: state.nextKeyNum + 1,
        movedKeyIds: [],
      };
    }
    case "removeKey":
      return {
        ...state,
        keys: state.keys.filter((k) => k.id !== action.id),
        movedKeyIds: state.movedKeyIds.filter((id) => id !== action.id),
      };
    case "clearMoved":
      return state.movedKeyIds.length === 0 ? state : { ...state, movedKeyIds: [] };
    case "reset":
      return initialState();
    default:
      return state;
  }
}

function pointOnRing(position: number, radius: number) {
  const angle = (position / RING_SIZE) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
}

export function PartitioningRing() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [nodeLabel, setNodeLabel] = useState("");
  const [keyLabel, setKeyLabel] = useState("");

  useEffect(() => {
    if (state.movedKeyIds.length === 0) return;
    const timeout = setTimeout(() => dispatch({ type: "clearMoved" }), HIGHLIGHT_MS);
    return () => clearTimeout(timeout);
  }, [state.movedKeyIds]);

  const sortedNodes = [...state.nodes].sort((a, b) => a.position - b.position);
  const colorFor = (nodeId: string) => {
    const node = state.nodes.find((n) => n.id === nodeId);
    return NODE_COLORS[(node?.colorIndex ?? 0) % NODE_COLORS.length];
  };
  const movedSet = new Set(state.movedKeyIds);

  const submitNode = () => {
    dispatch({ type: "addNode", label: nodeLabel });
    setNodeLabel("");
  };
  const submitKey = () => {
    dispatch({ type: "addKey", label: keyLabel });
    setKeyLabel("");
  };

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="flex justify-center">
          <svg viewBox="0 0 320 320" className="w-full max-w-[320px]">
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              className="stroke-neutral-300 dark:stroke-neutral-700"
              strokeWidth={1.5}
            />
            {sortedNodes.length > 1 && sortedNodes.map((node, i) => {
              const prev = sortedNodes[(i - 1 + sortedNodes.length) % sortedNodes.length];
              const start = pointOnRing(prev.position, RADIUS);
              const end = pointOnRing(node.position, RADIUS);
              let sweep = node.position - prev.position;
              if (sweep <= 0) sweep += RING_SIZE;
              const largeArc = sweep > 180 ? 1 : 0;
              return (
                <path
                  key={`arc-${node.id}`}
                  d={`M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`}
                  fill="none"
                  strokeWidth={4}
                  strokeLinecap="round"
                  className={`${colorFor(node.id)} opacity-30`}
                  stroke="currentColor"
                />
              );
            })}
            {state.keys.map((key) => {
              const { x, y } = pointOnRing(key.position, RADIUS);
              const highlighted = movedSet.has(key.id);
              return (
                <g key={key.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={highlighted ? 7 : 5}
                    className={`${colorFor(key.nodeId)} transition-all duration-300`}
                    fill="currentColor"
                    stroke={highlighted ? "currentColor" : "none"}
                    strokeWidth={highlighted ? 2 : 0}
                    opacity={highlighted ? 1 : 0.85}
                  />
                  <text
                    x={x}
                    y={y - 10}
                    textAnchor="middle"
                    className="fill-neutral-500 dark:fill-neutral-400"
                    fontSize={8}
                  >
                    {key.label}
                  </text>
                </g>
              );
            })}
            {sortedNodes.map((node) => {
              const { x, y } = pointOnRing(node.position, RADIUS);
              return (
                <g key={node.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={9}
                    className={colorFor(node.id)}
                    fill="currentColor"
                    stroke="var(--background, white)"
                    strokeWidth={2}
                  />
                  <text
                    x={x}
                    y={y + (y > CENTER ? 20 : -14)}
                    textAnchor="middle"
                    className="fill-neutral-800 dark:fill-neutral-200 font-medium"
                    fontSize={10}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Nodes own the arc of the ring counter-clockwise back to the
              previous node — a key lands on whichever node is next
              clockwise from its hash position.
            </p>
            <div className="flex flex-wrap gap-2">
              {sortedNodes.map((node) => (
                <div
                  key={node.id}
                  className="flex items-center gap-2 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 text-xs"
                >
                  <span className={`w-2 h-2 rounded-full ${colorFor(node.id)}`} style={{ backgroundColor: "currentColor" }} />
                  <span className="font-mono">{node.label}</span>
                  <span className="text-neutral-500 dark:text-neutral-500">
                    {state.keys.filter((k) => k.nodeId === node.id).length} keys
                  </span>
                  <button
                    onClick={() => dispatch({ type: "removeNode", id: node.id })}
                    disabled={state.nodes.length <= 1}
                    className="text-red-600 dark:text-red-400 hover:underline disabled:opacity-30 disabled:no-underline"
                  >
                    remove
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={nodeLabel}
                onChange={(e) => setNodeLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitNode()}
                placeholder="new node name"
                className="border border-neutral-400 dark:border-neutral-600 rounded px-2 py-1 text-sm bg-transparent w-36"
              />
              <button
                onClick={submitNode}
                className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600 text-sm"
              >
                add node
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-neutral-200 dark:border-neutral-800 pt-4">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">Keys</p>
            <div className="flex flex-wrap gap-2">
              {state.keys.map((key) => (
                <div
                  key={key.id}
                  className={`flex items-center gap-1 border rounded px-2 py-1 text-xs ${
                    movedSet.has(key.id)
                      ? "border-orange-500 bg-orange-50 dark:bg-orange-950"
                      : "border-neutral-300 dark:border-neutral-700"
                  }`}
                >
                  <span className="font-mono">{key.label}</span>
                  <span className={`${colorFor(key.nodeId)}`}>
                    → {state.nodes.find((n) => n.id === key.nodeId)?.label}
                  </span>
                  <button
                    onClick={() => dispatch({ type: "removeKey", id: key.id })}
                    className="text-neutral-500 dark:text-neutral-500 hover:underline"
                  >
                    ×
                  </button>
                </div>
              ))}
              {state.keys.length === 0 && (
                <p className="text-sm text-neutral-500 dark:text-neutral-500">no keys yet</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={keyLabel}
                onChange={(e) => setKeyLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitKey()}
                placeholder="new key name"
                className="border border-neutral-400 dark:border-neutral-600 rounded px-2 py-1 text-sm bg-transparent w-36"
              />
              <button
                onClick={submitKey}
                className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600 text-sm"
              >
                add key
              </button>
              <button
                onClick={() => dispatch({ type: "reset" })}
                className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm"
              >
                reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
