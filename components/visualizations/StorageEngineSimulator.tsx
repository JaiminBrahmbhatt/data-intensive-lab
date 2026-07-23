"use client";

import { useEffect, useReducer, useState } from "react";
import { Button, SegmentedControl, SegmentedControlItem, Switch } from "@astryxdesign/core";
import { shouldFlush, shouldSplitPage, compactSegments } from "./storage-logic";

const PAGE_CAPACITY = 4;
const MEMTABLE_THRESHOLD = 4;
const MAX_SEGMENTS = 3;
const AUTOPLAY_MS = 900;
const HIGHLIGHT_MS = 700;

type Mode = "btree" | "lsm";

type Page = { id: number; keys: number[] };
type Segment = { id: number; keys: number[] };

type SimState = {
  mode: Mode;
  pages: Page[];
  memtable: number[];
  segments: Segment[];
  nextId: number;
  insertCount: number;
  lastEvent: string;
  flashIds: number[];
};

type Action =
  | { type: "insert"; key: number }
  | { type: "switchMode"; mode: Mode }
  | { type: "reset" }
  | { type: "clearFlash" };

function insertSorted(keys: number[], key: number): number[] {
  const next = [...keys, key];
  next.sort((a, b) => a - b);
  return next;
}

function findTargetPageIndex(pages: Page[], key: number): number {
  let idx = 0;
  for (let i = 0; i < pages.length; i++) {
    const first = pages[i].keys[0];
    if (first === undefined || first <= key) idx = i;
    else break;
  }
  return idx;
}

function freshState(mode: Mode, nextId: number): SimState {
  return {
    mode,
    pages: [{ id: nextId, keys: [] }],
    memtable: [],
    segments: [],
    nextId: nextId + 1,
    insertCount: 0,
    lastEvent: "Insert a key to begin.",
    flashIds: [],
  };
}

// Pure: computes the entire next state (including generated ids, which
// box(es) should flash, and the event description) from the current state
// and the key being inserted, with no side effects. Safe for React to
// invoke twice under StrictMode without generated ids visibly skipping.
function insertKeyIntoState(state: SimState, key: number): SimState {
  if (state.mode === "btree") {
    const idx = findTargetPageIndex(state.pages, key);
    const updatedKeys = insertSorted(state.pages[idx].keys, key);

    if (!shouldSplitPage(updatedKeys.length, PAGE_CAPACITY)) {
      const nextPages = [...state.pages];
      nextPages[idx] = { ...state.pages[idx], keys: updatedKeys };
      return {
        ...state,
        pages: nextPages,
        insertCount: state.insertCount + 1,
        lastEvent: `Inserted ${key} into page ${nextPages[idx].id}.`,
        flashIds: [nextPages[idx].id],
      };
    }

    const mid = Math.ceil(updatedKeys.length / 2);
    const left: Page = { id: state.nextId, keys: updatedKeys.slice(0, mid) };
    const right: Page = { id: state.nextId + 1, keys: updatedKeys.slice(mid) };
    const nextPages = [...state.pages];
    nextPages.splice(idx, 1, left, right);
    return {
      ...state,
      pages: nextPages,
      nextId: state.nextId + 2,
      insertCount: state.insertCount + 1,
      lastEvent: `Inserted ${key}; page exceeded capacity (${PAGE_CAPACITY}) and split into two pages.`,
      flashIds: [left.id, right.id],
    };
  }

  // LSM-tree mode
  const updatedMemtable = insertSorted(state.memtable, key);

  if (!shouldFlush(updatedMemtable.length, MEMTABLE_THRESHOLD)) {
    return {
      ...state,
      memtable: updatedMemtable,
      insertCount: state.insertCount + 1,
      lastEvent: `Inserted ${key} into the memtable.`,
      flashIds: [],
    };
  }

  const flushed: Segment = { id: state.nextId, keys: updatedMemtable };
  const withFlushed = [...state.segments, flushed];
  const sizes = withFlushed.map((s) => s.keys.length);
  const compacted = compactSegments(sizes, MAX_SEGMENTS);

  if (compacted.length === withFlushed.length) {
    return {
      ...state,
      memtable: [],
      segments: withFlushed,
      nextId: state.nextId + 1,
      insertCount: state.insertCount + 1,
      lastEvent: `Memtable reached ${MEMTABLE_THRESHOLD} entries and flushed to a new sorted segment.`,
      flashIds: [flushed.id],
    };
  }

  const mergedKeys = withFlushed.flatMap((s) => s.keys).sort((a, b) => a - b);
  const merged: Segment = { id: state.nextId + 1, keys: mergedKeys };
  return {
    ...state,
    memtable: [],
    segments: [merged],
    nextId: state.nextId + 2,
    insertCount: state.insertCount + 1,
    lastEvent: `Memtable flushed, pushing segment count over ${MAX_SEGMENTS}; segments compacted into one.`,
    flashIds: [merged.id],
  };
}

function reducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case "insert":
      return insertKeyIntoState(state, action.key);
    case "switchMode":
      return action.mode === state.mode ? state : freshState(action.mode, state.nextId);
    case "reset":
      return freshState(state.mode, state.nextId);
    case "clearFlash":
      return state.flashIds.length === 0 ? state : { ...state, flashIds: [] };
    default:
      return state;
  }
}

export function StorageEngineSimulator() {
  const [state, dispatch] = useReducer(reducer, undefined, () => freshState("lsm", 1));
  const [autoplay, setAutoplay] = useState(false);

  const insertRandomKey = () =>
    dispatch({ type: "insert", key: Math.floor(Math.random() * 900) + 100 });

  useEffect(() => {
    if (!autoplay) return;
    const interval = setInterval(insertRandomKey, AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [autoplay]);

  useEffect(() => {
    if (state.flashIds.length === 0) return;
    const timeout = setTimeout(() => dispatch({ type: "clearFlash" }), HIGHLIGHT_MS);
    return () => clearTimeout(timeout);
  }, [state.flashIds]);

  const flashSet = new Set(state.flashIds);

  return (
    <div className="space-y-6 border border-[color:var(--color-border-default)] rounded p-6">
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl
          label="Storage engine mode"
          value={state.mode}
          onChange={(value) =>
            dispatch({ type: "switchMode", mode: value === "btree" ? "btree" : "lsm" })
          }
        >
          <SegmentedControlItem value="lsm" label="LSM-tree" />
          <SegmentedControlItem value="btree" label="B-tree" />
        </SegmentedControl>
        <Button label="Insert key" variant="primary" onClick={insertRandomKey} />
        <Switch
          label="Auto-insert"
          value={autoplay}
          onChange={(checked) => setAutoplay(checked)}
        />
        <Button
          label="Reset"
          variant="secondary"
          onClick={() => {
            setAutoplay(false);
            dispatch({ type: "reset" });
          }}
        />
        <span className="text-sm text-secondary">{state.insertCount} inserted</span>
      </div>

      <p className="text-sm text-secondary min-h-[1.5rem]">{state.lastEvent}</p>

      {state.mode === "btree" ? (
        <div className="space-y-2">
          <p className="text-xs text-secondary">
            Leaf pages (capacity {PAGE_CAPACITY} keys each; a full page splits
            in two on the next insert)
          </p>
          <div className="flex flex-wrap gap-3">
            {state.pages.map((page) => (
              <div
                key={page.id}
                className={`min-w-[7rem] border rounded p-3 transition-colors duration-300 ${
                  flashSet.has(page.id)
                    ? "border-orange-500 bg-orange-50 dark:bg-orange-950"
                    : "border-[color:var(--color-border-default)]"
                }`}
              >
                <p className="text-xs text-secondary mb-1">page {page.id}</p>
                <p className="font-mono text-sm">
                  {page.keys.length === 0 ? "empty" : page.keys.join(", ")}
                </p>
                <p className="text-xs text-secondary mt-1">
                  {page.keys.length}/{PAGE_CAPACITY}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-secondary">
              Memtable (flushes to disk at {MEMTABLE_THRESHOLD} entries)
            </p>
            <div className="min-w-[10rem] inline-block border border-[color:var(--color-border-default)] rounded p-3">
              <p className="font-mono text-sm">
                {state.memtable.length === 0 ? "empty" : state.memtable.join(", ")}
              </p>
              <p className="text-xs text-secondary mt-1">
                {state.memtable.length}/{MEMTABLE_THRESHOLD}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-secondary">
              On-disk segments (compact into one past {MAX_SEGMENTS} segments)
            </p>
            <div className="flex flex-wrap gap-3">
              {state.segments.length === 0 ? (
                <p className="text-sm text-secondary">none yet</p>
              ) : (
                state.segments.map((segment) => (
                  <div
                    key={segment.id}
                    className={`min-w-[7rem] border rounded p-3 transition-colors duration-300 ${
                      flashSet.has(segment.id)
                        ? "border-orange-500 bg-orange-50 dark:bg-orange-950"
                        : "border-[color:var(--color-border-default)]"
                    }`}
                  >
                    <p className="text-xs text-secondary mb-1">segment {segment.id}</p>
                    <p className="font-mono text-sm">{segment.keys.join(", ")}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
