"use client";

import { useEffect, useReducer, useState } from "react";
import { Button, Card, type CardVariant } from "@astryxdesign/core";
import { map, shuffle, reduce } from "./mapreduce-logic";

// A small internal analytics dashboard's access log: which route each
// request hit. Deliberately fixed and deterministic (no Math.random, no
// Date.now) so the server-rendered markup and the client's first render are
// byte-for-byte identical.
const LOG_LINES = [
  "/dashboard",
  "/reports/weekly",
  "/dashboard",
  "/api/export",
  "/reports/weekly",
  "/settings",
  "/dashboard",
  "/api/export",
];

const STAGE_LABELS = ["map", "shuffle", "reduce"] as const;
type StageLabel = (typeof STAGE_LABELS)[number];

const NARRATIONS: Record<"idle" | StageLabel, string> = {
  idle: `Press "Step" to run the Map phase over the ${LOG_LINES.length} input lines below.`,
  map: "Map phase: each input line is processed independently — by a different mapper task, possibly on a different machine — and emits a (url, 1) pair. A mapper never looks at any other line.",
  shuffle:
    "Shuffle phase: the framework partitions and sorts every emitted pair by its key, so every pair sharing the same url is routed to the same reducer, forming one bucket per distinct url.",
  reduce:
    "Reduce phase: each reducer receives one bucket — the full list of 1s for its url — and sums them, producing the job's final output: a request count per url.",
};

type VizState = { stepIndex: number };

type VizAction = { type: "step" } | { type: "back" } | { type: "reset" };

// Pure: the entire next state is derived from the current state alone,
// clamped against the fixed number of stages. Safe for React to invoke
// twice under StrictMode.
function vizReducer(state: VizState, action: VizAction): VizState {
  switch (action.type) {
    case "step":
      return { stepIndex: Math.min(state.stepIndex + 1, STAGE_LABELS.length - 1) };
    case "back":
      return { stepIndex: Math.max(state.stepIndex - 1, -1) };
    case "reset":
      return { stepIndex: -1 };
    default:
      return state;
  }
}

function AnimatedCard({
  children,
  variant = "default",
  className = "",
}: {
  children: React.ReactNode;
  variant?: CardVariant;
  className?: string;
}) {
  const [entered, setEntered] = useState(false);

  // Mounts in its "before" state, then flips to "after" on the next frame so
  // the browser has something to transition from. Client-only by nature of
  // useEffect, so it never affects the server-rendered markup; dispatched
  // twice under StrictMode is harmless since setEntered(true) is idempotent.
  // This is pure state + className toggling — no ref/DOM manipulation — so
  // it works unchanged regardless of what root element Card renders.
  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <Card
      variant={variant}
      padding={1}
      className={`text-xs font-mono transition-all duration-300 ease-out ${
        entered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"
      } ${className}`}
    >
      {children}
    </Card>
  );
}

function StageColumn({
  title,
  description,
  active,
  children,
}: {
  title: string;
  description: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex-1 min-w-0 rounded border p-3 space-y-2 transition-colors ${
        active
          ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent-muted)]"
          : "border-[color:var(--color-border-default)]"
      }`}
    >
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-secondary">{description}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 min-h-[2rem]">{children}</div>
    </div>
  );
}

export function MapReduceVisualizer() {
  const [state, dispatch] = useReducer(vizReducer, { stepIndex: -1 });

  const mapped = map(LOG_LINES);
  const grouped = shuffle(mapped);
  const summed = reduce(grouped);

  const showMap = state.stepIndex >= 0;
  const showShuffle = state.stepIndex >= 1;
  const showReduce = state.stepIndex >= 2;
  const atEnd = state.stepIndex >= STAGE_LABELS.length - 1;
  const started = state.stepIndex >= 0;

  const currentNarration = started ? NARRATIONS[STAGE_LABELS[state.stepIndex]] : NARRATIONS.idle;

  return (
    <div className="space-y-6 border border-[color:var(--color-border-default)] rounded p-6">
      <div>
        <p className="text-sm font-medium mb-1">Input log lines ({LOG_LINES.length})</p>
        <p className="text-xs font-mono text-secondary break-all">
          {LOG_LINES.join("  ")}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          label="Step back one phase"
          variant="secondary"
          onClick={() => dispatch({ type: "back" })}
          isDisabled={!started}
        >
          ← Back
        </Button>
        <Button
          label="Step forward one phase"
          variant="primary"
          onClick={() => dispatch({ type: "step" })}
          isDisabled={atEnd}
        >
          Step →
        </Button>
        <Button label="Reset" variant="secondary" onClick={() => dispatch({ type: "reset" })} />
        <span className="text-xs text-secondary">
          {started ? `Phase ${state.stepIndex + 1} of ${STAGE_LABELS.length}` : "Not started"}
        </span>
      </div>

      <p className="text-sm min-h-[2.5rem]" aria-live="polite" aria-atomic="true">
        {currentNarration}
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <StageColumn
          title="Map"
          description="(url, 1) pairs, one per input line"
          active={state.stepIndex === 0}
        >
          {showMap
            ? mapped.map(([url, one], i) => (
                <AnimatedCard
                  key={`map-${i}`}
                  variant="blue"
                  className="border border-[color:var(--color-border-blue)] text-[color:var(--color-text-blue)]"
                >
                  ({url}, {one})
                </AnimatedCard>
              ))
            : (
                <span className="text-xs text-secondary italic">
                  Waiting for the Map phase.
                </span>
              )}
        </StageColumn>

        <StageColumn
          title="Shuffle"
          description="pairs grouped into one bucket per url"
          active={state.stepIndex === 1}
        >
          {showShuffle
            ? Object.entries(grouped).map(([url, values]) => (
                <AnimatedCard
                  key={`shuffle-${url}`}
                  variant="purple"
                  className="border border-[color:var(--color-border-purple)] text-[color:var(--color-text-purple)]"
                >
                  {url}: [{values.join(", ")}]
                </AnimatedCard>
              ))
            : (
                <span className="text-xs text-secondary italic">
                  Waiting for the Shuffle phase.
                </span>
              )}
        </StageColumn>

        <StageColumn
          title="Reduce"
          description="each bucket summed to a final count"
          active={state.stepIndex === 2}
        >
          {showReduce
            ? Object.entries(summed).map(([url, count]) => (
                <AnimatedCard
                  key={`reduce-${url}`}
                  variant="green"
                  className="border border-[color:var(--color-border-green)] text-[color:var(--color-text-green)]"
                >
                  {url} → {count}
                </AnimatedCard>
              ))
            : (
                <span className="text-xs text-secondary italic">
                  Waiting for the Reduce phase.
                </span>
              )}
        </StageColumn>
      </div>
    </div>
  );
}
