"use client";

import { useEffect, useMemo, useState } from "react";
import { Slider } from "@astryxdesign/core";
import { percentile, buildHistogram } from "./load-logic";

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
    <div className="space-y-6 border border-[color:var(--color-border-default)] rounded p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Slider props are a discriminated union (single vs. range), so TS
            can't infer inline callback param types — annotate explicitly. */}
        <Slider
          label="Request rate"
          value={requestRate}
          onChange={(value: number) => setRequestRate(value)}
          min={1}
          max={1000}
          step={1}
          valueDisplay="text"
          formatValue={(value: number) => `${value} req/s`}
        />
        <Slider
          label="Mean latency"
          value={meanMs}
          onChange={(value: number) => setMeanMs(value)}
          min={5}
          max={500}
          step={5}
          valueDisplay="text"
          formatValue={(value: number) => `${value}ms`}
        />
        <Slider
          label="Latency variance (stddev)"
          value={stddevMs}
          onChange={(value: number) => setStddevMs(value)}
          min={0}
          max={200}
          step={5}
          valueDisplay="text"
          formatValue={(value: number) => `${value}ms`}
        />
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="border border-[color:var(--color-border-default)] rounded p-3">
          <p className="text-xs text-secondary">p50</p>
          <p className="text-2xl font-semibold">{p50}ms</p>
        </div>
        <div className="border border-[color:var(--color-border-default)] rounded p-3">
          <p className="text-xs text-secondary">p95</p>
          <p className="text-2xl font-semibold">{p95}ms</p>
        </div>
        <div className="border border-[color:var(--color-border-default)] rounded p-3">
          <p className="text-xs text-secondary">p99</p>
          <p className="text-2xl font-semibold">{p99}ms</p>
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-secondary">
          Latency distribution ({sorted.length} sampled requests)
        </p>
        <div className="flex items-end gap-0.5 h-32">
          {histogram.buckets.map((bucket, i) => (
            <div
              key={i}
              title={`${bucket.bucketStart}-${bucket.bucketEnd}ms: ${bucket.count} requests`}
              className="flex-1 bg-orange-600 dark:bg-orange-500 rounded-t"
              style={{ height: `${Math.max(2, bucket.heightPct)}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-secondary">
          <span>{histogram.min}ms</span>
          <span>{histogram.max}ms</span>
        </div>
      </div>
    </div>
  );
}
