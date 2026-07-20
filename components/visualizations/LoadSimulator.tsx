"use client";

import { useEffect, useMemo, useState } from "react";
import { percentile } from "./load-logic";

const TICK_MS = 300;
const BUCKET_COUNT = 15;

// Box-Muller transform: turns two uniform randoms into one normally
// distributed random with mean 0, stddev 1.
function randomGaussian(): number {
  const u1 = Math.max(Math.random(), Number.EPSILON);
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function generateLatencySample(
  count: number,
  meanMs: number,
  stddevMs: number
): number[] {
  const sample: number[] = [];
  for (let i = 0; i < count; i++) {
    const latency = meanMs + randomGaussian() * stddevMs;
    sample.push(Math.max(1, Math.round(latency)));
  }
  return sample.sort((a, b) => a - b);
}

function buildHistogram(sorted: number[], bucketCount: number) {
  if (sorted.length === 0) return { buckets: [], min: 0, max: 0 };
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const span = Math.max(1, max - min);
  const bucketWidth = span / bucketCount;
  const counts = new Array(bucketCount).fill(0);
  for (const value of sorted) {
    const idx = Math.min(
      bucketCount - 1,
      Math.floor((value - min) / bucketWidth)
    );
    counts[idx]++;
  }
  const maxCount = Math.max(...counts);
  const buckets = counts.map((count, i) => ({
    rangeStart: Math.round(min + i * bucketWidth),
    count,
    heightPct: maxCount === 0 ? 0 : (count / maxCount) * 100,
  }));
  return { buckets, min, max };
}

export function LoadSimulator() {
  const [requestRate, setRequestRate] = useState(200);
  const [meanMs, setMeanMs] = useState(80);
  const [stddevMs, setStddevMs] = useState(30);
  const [sorted, setSorted] = useState<number[]>([]);

  useEffect(() => {
    const sampleSize = Math.max(10, Math.round(requestRate / 5));
    const tick = () => {
      setSorted(generateLatencySample(sampleSize, meanMs, stddevMs));
    };
    tick();
    const interval = setInterval(tick, TICK_MS);
    return () => clearInterval(interval);
  }, [requestRate, meanMs, stddevMs]);

  const p50 = percentile(sorted, 50);
  const p95 = percentile(sorted, 95);
  const p99 = percentile(sorted, 99);

  const histogram = useMemo(
    () => buildHistogram(sorted, BUCKET_COUNT),
    [sorted]
  );

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Request rate: {requestRate} req/s
          <input
            type="range"
            min={1}
            max={1000}
            step={1}
            value={requestRate}
            onChange={(e) => setRequestRate(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Mean latency: {meanMs}ms
          <input
            type="range"
            min={5}
            max={500}
            step={5}
            value={meanMs}
            onChange={(e) => setMeanMs(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="block text-sm text-neutral-700 dark:text-neutral-300">
          Latency variance (stddev): {stddevMs}ms
          <input
            type="range"
            min={0}
            max={200}
            step={5}
            value={stddevMs}
            onChange={(e) => setStddevMs(Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="border border-neutral-300 dark:border-neutral-700 rounded p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">p50</p>
          <p className="text-2xl font-semibold">{p50}ms</p>
        </div>
        <div className="border border-neutral-300 dark:border-neutral-700 rounded p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">p95</p>
          <p className="text-2xl font-semibold">{p95}ms</p>
        </div>
        <div className="border border-neutral-300 dark:border-neutral-700 rounded p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">p99</p>
          <p className="text-2xl font-semibold">{p99}ms</p>
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Latency distribution ({sorted.length} sampled requests)
        </p>
        <div className="flex items-end gap-0.5 h-32">
          {histogram.buckets.map((bucket, i) => (
            <div
              key={i}
              title={`${bucket.rangeStart}ms: ${bucket.count} requests`}
              className="flex-1 bg-orange-600 dark:bg-orange-500 rounded-t"
              style={{ height: `${Math.max(2, bucket.heightPct)}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
          <span>{histogram.min}ms</span>
          <span>{histogram.max}ms</span>
        </div>
      </div>
    </div>
  );
}
