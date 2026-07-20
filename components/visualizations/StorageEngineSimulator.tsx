"use client";

import { useEffect, useRef, useState } from "react";
import { shouldFlush, shouldSplitPage, compactSegments } from "./storage-logic";

const PAGE_CAPACITY = 4;
const MEMTABLE_THRESHOLD = 4;
const MAX_SEGMENTS = 3;
const AUTOPLAY_MS = 900;
const HIGHLIGHT_MS = 700;

type Mode = "btree" | "lsm";

type Page = { id: number; keys: number[] };
type Segment = { id: number; keys: number[] };

let nextId = 1;
function freshId(): number {
  return nextId++;
}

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

export function StorageEngineSimulator() {
  const [mode, setMode] = useState<Mode>("lsm");
  const [pages, setPages] = useState<Page[]>([{ id: freshId(), keys: [] }]);
  const [memtable, setMemtable] = useState<number[]>([]);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [insertCount, setInsertCount] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [flashIds, setFlashIds] = useState<Set<number>>(new Set());
  const [lastEvent, setLastEvent] = useState<string>("Insert a key to begin.");

  const flash = (ids: number[]) => {
    setFlashIds(new Set(ids));
    window.setTimeout(() => {
      setFlashIds(new Set());
    }, HIGHLIGHT_MS);
  };

  const insertKey = (key: number) => {
    setInsertCount((n) => n + 1);

    if (mode === "btree") {
      setPages((prev) => {
        const idx = findTargetPageIndex(prev, key);
        const updatedKeys = insertSorted(prev[idx].keys, key);

        if (!shouldSplitPage(updatedKeys.length, PAGE_CAPACITY)) {
          const next = [...prev];
          next[idx] = { ...prev[idx], keys: updatedKeys };
          flash([next[idx].id]);
          setLastEvent(`Inserted ${key} into page ${next[idx].id}.`);
          return next;
        }

        const mid = Math.ceil(updatedKeys.length / 2);
        const left: Page = { id: freshId(), keys: updatedKeys.slice(0, mid) };
        const right: Page = { id: freshId(), keys: updatedKeys.slice(mid) };
        const next = [...prev];
        next.splice(idx, 1, left, right);
        flash([left.id, right.id]);
        setLastEvent(
          `Inserted ${key}; page exceeded capacity (${PAGE_CAPACITY}) and split into two pages.`
        );
        return next;
      });
      return;
    }

    // LSM-tree mode
    setMemtable((prevMemtable) => {
      const updatedMemtable = insertSorted(prevMemtable, key);

      if (!shouldFlush(updatedMemtable.length, MEMTABLE_THRESHOLD)) {
        setLastEvent(`Inserted ${key} into the memtable.`);
        return updatedMemtable;
      }

      setSegments((prevSegments) => {
        const flushed: Segment = { id: freshId(), keys: updatedMemtable };
        const withFlushed = [...prevSegments, flushed];

        const sizes = withFlushed.map((s) => s.keys.length);
        const compacted = compactSegments(sizes, MAX_SEGMENTS);

        if (compacted.length === withFlushed.length) {
          flash([flushed.id]);
          setLastEvent(
            `Memtable reached ${MEMTABLE_THRESHOLD} entries and flushed to a new sorted segment.`
          );
          return withFlushed;
        }

        const mergedKeys = withFlushed
          .flatMap((s) => s.keys)
          .sort((a, b) => a - b);
        const merged: Segment = { id: freshId(), keys: mergedKeys };
        flash([merged.id]);
        setLastEvent(
          `Memtable flushed, pushing segment count over ${MAX_SEGMENTS}; segments compacted into one.`
        );
        return [merged];
      });

      return [];
    });
  };

  const insertRandomKey = () => insertKey(Math.floor(Math.random() * 900) + 100);

  const reset = () => {
    setPages([{ id: freshId(), keys: [] }]);
    setMemtable([]);
    setSegments([]);
    setInsertCount(0);
    setLastEvent("Insert a key to begin.");
    setAutoplay(false);
  };

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    reset();
  };

  const autoplayRef = useRef(insertRandomKey);
  useEffect(() => {
    autoplayRef.current = insertRandomKey;
  });

  useEffect(() => {
    if (!autoplay) return;
    const interval = setInterval(() => autoplayRef.current(), AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [autoplay]);

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "lsm"}
            onChange={() => switchMode("lsm")}
          />
          LSM-tree
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "btree"}
            onChange={() => switchMode("btree")}
          />
          B-tree
        </label>
        <button
          onClick={() => insertRandomKey()}
          className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600"
        >
          Insert key
        </button>
        <button
          onClick={() => setAutoplay((p) => !p)}
          className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300"
        >
          {autoplay ? "Stop auto-insert" : "Auto-insert"}
        </button>
        <button
          onClick={reset}
          className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300"
        >
          Reset
        </button>
        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          {insertCount} inserted
        </span>
      </div>

      <p className="text-sm text-neutral-700 dark:text-neutral-300 min-h-[1.5rem]">
        {lastEvent}
      </p>

      {mode === "btree" ? (
        <div className="space-y-2">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Leaf pages (capacity {PAGE_CAPACITY} keys each; a full page splits
            in two on the next insert)
          </p>
          <div className="flex flex-wrap gap-3">
            {pages.map((page) => (
              <div
                key={page.id}
                className={`min-w-[7rem] border rounded p-3 transition-colors duration-300 ${
                  flashIds.has(page.id)
                    ? "border-orange-500 bg-orange-50 dark:bg-orange-950"
                    : "border-neutral-300 dark:border-neutral-700"
                }`}
              >
                <p className="text-xs text-neutral-500 dark:text-neutral-500 mb-1">
                  page {page.id}
                </p>
                <p className="font-mono text-sm">
                  {page.keys.length === 0 ? "empty" : page.keys.join(", ")}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">
                  {page.keys.length}/{PAGE_CAPACITY}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Memtable (flushes to disk at {MEMTABLE_THRESHOLD} entries)
            </p>
            <div className="min-w-[10rem] inline-block border border-neutral-300 dark:border-neutral-700 rounded p-3">
              <p className="font-mono text-sm">
                {memtable.length === 0 ? "empty" : memtable.join(", ")}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">
                {memtable.length}/{MEMTABLE_THRESHOLD}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              On-disk segments (compact into one past {MAX_SEGMENTS} segments)
            </p>
            <div className="flex flex-wrap gap-3">
              {segments.length === 0 ? (
                <p className="text-sm text-neutral-500 dark:text-neutral-500">
                  none yet
                </p>
              ) : (
                segments.map((segment) => (
                  <div
                    key={segment.id}
                    className={`min-w-[7rem] border rounded p-3 transition-colors duration-300 ${
                      flashIds.has(segment.id)
                        ? "border-orange-500 bg-orange-50 dark:bg-orange-950"
                        : "border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    <p className="text-xs text-neutral-500 dark:text-neutral-500 mb-1">
                      segment {segment.id}
                    </p>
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
