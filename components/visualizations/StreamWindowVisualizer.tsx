"use client";

import { useReducer } from "react";
import {
  StreamEvent,
  ProcessedEvent,
  processArrivals,
  tumblingWindowIndex,
  slidingWindowStarts,
  assignSessionWindows,
} from "./window-logic";

// A warehouse's handheld barcode scanners work offline for most of a shift and only
// upload their buffered scans in one batch each time a worker docks the device in a
// charging cradle — so a scan's event-time (when the barcode was actually read) can
// trail well behind its arrival-time (when the stream processor first sees it).
// Fixed and deterministic (no Math.random, no Date.now) so server- and client-rendered
// markup match exactly.
const SCAN_EVENTS: StreamEvent[] = [
  { id: "p1", eventTimeMs: 1000, arrivalTimeMs: 1000 },
  { id: "p2", eventTimeMs: 2200, arrivalTimeMs: 2200 },
  { id: "p3", eventTimeMs: 3100, arrivalTimeMs: 3100 },
  { id: "p4", eventTimeMs: 4600, arrivalTimeMs: 4600 },
  { id: "p5", eventTimeMs: 6200, arrivalTimeMs: 6200 },
  { id: "p6", eventTimeMs: 2900, arrivalTimeMs: 7000 },
  { id: "p7", eventTimeMs: 7800, arrivalTimeMs: 7800 },
  { id: "p8", eventTimeMs: 9100, arrivalTimeMs: 9100 },
  { id: "p9", eventTimeMs: 5000, arrivalTimeMs: 11000 },
  { id: "p10", eventTimeMs: 11500, arrivalTimeMs: 11500 },
  { id: "p11", eventTimeMs: 12800, arrivalTimeMs: 12800 },
  { id: "p12", eventTimeMs: 13600, arrivalTimeMs: 13600 },
];

const ARRIVAL_ORDER = [...SCAN_EVENTS].sort((a, b) => a.arrivalTimeMs - b.arrivalTimeMs);

const WINDOW_SIZE_MS = 5000;
const SLIDE_MS = 2500;
const SESSION_GAP_MS = 2000;

const ALLOWED_LATENESS_OPTIONS = [0, 1500, 3500, 6000] as const;

const WINDOW_TYPES = ["tumbling", "sliding", "session"] as const;
type WindowType = (typeof WINDOW_TYPES)[number];

const WINDOW_TYPE_LABELS: Record<WindowType, string> = {
  tumbling: "Tumbling (fixed, non-overlapping)",
  sliding: "Sliding (fixed, overlapping)",
  session: "Session (gap-based, variable length)",
};

// Every bucket that any scan could ever land in, computed once from the full fixed
// dataset so tumbling/sliding buckets stay visible (empty) before their events arrive,
// the same "always show the shape, fill it in as steps happen" approach used by
// MapReduceVisualizer's stage columns.
const ALL_TUMBLING_INDICES = Array.from(
  new Set(SCAN_EVENTS.map((e) => tumblingWindowIndex(e.eventTimeMs, WINDOW_SIZE_MS)))
).sort((a, b) => a - b);

const ALL_SLIDING_STARTS = Array.from(
  new Set(SCAN_EVENTS.flatMap((e) => slidingWindowStarts(e.eventTimeMs, WINDOW_SIZE_MS, SLIDE_MS)))
).sort((a, b) => a - b);

type VizState = {
  stepIndex: number;
  windowType: WindowType;
  allowedLatenessMs: number;
};

type VizAction =
  | { type: "step" }
  | { type: "back" }
  | { type: "reset" }
  | { type: "setWindowType"; windowType: WindowType }
  | { type: "setAllowedLateness"; allowedLatenessMs: number };

const INITIAL_STATE: VizState = {
  stepIndex: -1,
  windowType: "tumbling",
  allowedLatenessMs: 3500,
};

// Pure: the next state is derived entirely from the current state and the action, so
// this is safe for React to invoke twice under StrictMode. Changing the window type or
// the allowed-lateness threshold resets the step counter rather than trying to
// reconcile events already "arrived" under different settings, which would otherwise
// leave the visualization showing a bucket assignment that no longer matches the
// controls on screen.
function vizReducer(state: VizState, action: VizAction): VizState {
  switch (action.type) {
    case "step":
      return { ...state, stepIndex: Math.min(state.stepIndex + 1, ARRIVAL_ORDER.length - 1) };
    case "back":
      return { ...state, stepIndex: Math.max(state.stepIndex - 1, -1) };
    case "reset":
      return { ...state, stepIndex: -1 };
    case "setWindowType":
      return { ...state, windowType: action.windowType, stepIndex: -1 };
    case "setAllowedLateness":
      return { ...state, allowedLatenessMs: action.allowedLatenessMs, stepIndex: -1 };
    default:
      return state;
  }
}

function EventChip({ event, wasLate }: { event: ProcessedEvent; wasLate: boolean }) {
  return (
    <span
      className={`inline-block rounded border px-2 py-0.5 text-xs font-mono ${
        wasLate
          ? "border-amber-400 dark:border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300"
          : "border-blue-400 dark:border-blue-600 bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300"
      }`}
    >
      {event.id} ({event.eventTimeMs}ms)
    </span>
  );
}

export function StreamWindowVisualizer() {
  const [state, dispatch] = useReducer(vizReducer, INITIAL_STATE);

  const processed = processArrivals(ARRIVAL_ORDER, state.allowedLatenessMs);
  const started = state.stepIndex >= 0;
  const atEnd = state.stepIndex >= ARRIVAL_ORDER.length - 1;
  const visible = processed.slice(0, state.stepIndex + 1);
  const included = visible.filter((e) => !e.dropped);
  const dropped = visible.filter((e) => e.dropped);
  const currentEvent = started ? visible[visible.length - 1] : null;
  const currentWatermarkMs =
    visible.length > 0 ? Math.max(...visible.map((e) => e.eventTimeMs)) : null;

  let narration: string;
  if (!currentEvent) {
    narration = `Press "Step" to let scans arrive one at a time, in the order the warehouse's stream processor actually received them (not necessarily event-time order).`;
  } else if (currentEvent.dropped) {
    narration = `${currentEvent.id} was scanned at ${currentEvent.eventTimeMs}ms but didn't arrive until ${currentEvent.arrivalTimeMs}ms. The watermark had already advanced to ${currentEvent.watermarkAtArrivalMs}ms, and ${currentEvent.id} trails that by more than the ${state.allowedLatenessMs}ms allowed-lateness threshold — so it's dropped, and never assigned to a window.`;
  } else if (currentEvent.wasLate) {
    narration = `${currentEvent.id} was scanned at ${currentEvent.eventTimeMs}ms but didn't arrive until ${currentEvent.arrivalTimeMs}ms, after the watermark had already reached ${currentEvent.watermarkAtArrivalMs}ms. It's within the ${state.allowedLatenessMs}ms allowed-lateness threshold, so it's still folded into its window.`;
  } else {
    narration = `${currentEvent.id} arrived on time: scanned and processed at ${currentEvent.eventTimeMs}ms, no lateness involved.`;
  }

  const sessionAssignments =
    state.windowType === "session"
      ? assignSessionWindows(
          included.map((e) => ({ id: e.id, eventTimeMs: e.eventTimeMs })),
          SESSION_GAP_MS
        )
      : [];
  const sessionCount = sessionAssignments.length > 0 ? Math.max(...sessionAssignments) + 1 : 0;

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div>
        <p className="text-sm font-medium mb-1">
          Warehouse scan stream ({SCAN_EVENTS.length} scans, arriving out of event-time order)
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Scanners buffer scans locally and upload them in a batch when docked, so a
          scan&rsquo;s event-time (when it happened) can lag well behind its arrival-time
          (when the stream processor sees it).
        </p>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium mb-1">Window type</legend>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Window type">
          {WINDOW_TYPES.map((wt) => (
            <button
              key={wt}
              type="button"
              aria-pressed={state.windowType === wt}
              onClick={() => dispatch({ type: "setWindowType", windowType: wt })}
              className={`px-2.5 py-1 rounded border text-xs ${
                state.windowType === wt
                  ? "border-orange-500 dark:border-orange-400 bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-300"
                  : "border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400"
              }`}
            >
              {WINDOW_TYPE_LABELS[wt]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium mb-1">Allowed lateness</legend>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Allowed lateness threshold">
          {ALLOWED_LATENESS_OPTIONS.map((ms) => (
            <button
              key={ms}
              type="button"
              aria-pressed={state.allowedLatenessMs === ms}
              onClick={() => dispatch({ type: "setAllowedLateness", allowedLatenessMs: ms })}
              className={`px-2.5 py-1 rounded border text-xs font-mono ${
                state.allowedLatenessMs === ms
                  ? "border-orange-500 dark:border-orange-400 bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-300"
                  : "border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400"
              }`}
            >
              {ms}ms
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => dispatch({ type: "back" })}
          disabled={!started}
          aria-label="Step back one scan"
          className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm disabled:opacity-30"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "step" })}
          disabled={atEnd}
          aria-label="Step forward one scan"
          className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600 text-sm disabled:opacity-40"
        >
          Step →
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "reset" })}
          className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm"
        >
          Reset
        </button>
        <span className="text-xs text-neutral-500 dark:text-neutral-500">
          {started ? `Scan ${state.stepIndex + 1} of ${ARRIVAL_ORDER.length}` : "Not started"}
          {currentWatermarkMs !== null ? ` · watermark ${currentWatermarkMs}ms` : ""}
        </span>
      </div>

      <p className="text-sm min-h-[3rem]" aria-live="polite" aria-atomic="true">
        {narration}
      </p>

      <div>
        <p className="text-sm font-medium mb-2">Window buckets</p>
        {state.windowType === "tumbling" && (
          <div className="flex flex-wrap gap-3">
            {ALL_TUMBLING_INDICES.map((idx) => {
              const members = included.filter(
                (e) => tumblingWindowIndex(e.eventTimeMs, WINDOW_SIZE_MS) === idx
              );
              return (
                <div
                  key={idx}
                  className="min-w-[9rem] rounded border border-neutral-300 dark:border-neutral-700 p-2 space-y-1.5"
                >
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Window {idx} [{idx * WINDOW_SIZE_MS}–{(idx + 1) * WINDOW_SIZE_MS}ms)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {members.length > 0 ? (
                      members.map((e) => <EventChip key={e.id} event={e} wasLate={e.wasLate} />)
                    ) : (
                      <span className="text-xs text-neutral-400 dark:text-neutral-600 italic">empty</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {state.windowType === "sliding" && (
          <div className="flex flex-wrap gap-3">
            {ALL_SLIDING_STARTS.map((start) => {
              const members = included.filter((e) =>
                slidingWindowStarts(e.eventTimeMs, WINDOW_SIZE_MS, SLIDE_MS).includes(start)
              );
              return (
                <div
                  key={start}
                  className="min-w-[9rem] rounded border border-neutral-300 dark:border-neutral-700 p-2 space-y-1.5"
                >
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Window @{start} [{start}–{start + WINDOW_SIZE_MS}ms)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {members.length > 0 ? (
                      members.map((e) => <EventChip key={e.id} event={e} wasLate={e.wasLate} />)
                    ) : (
                      <span className="text-xs text-neutral-400 dark:text-neutral-600 italic">empty</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {state.windowType === "session" && (
          <div className="flex flex-wrap gap-3">
            {sessionCount === 0 && (
              <span className="text-xs text-neutral-400 dark:text-neutral-600 italic">
                No sessions yet — step forward to admit scans.
              </span>
            )}
            {Array.from({ length: sessionCount }, (_, sessionIdx) => {
              const members = included.filter((_, i) => sessionAssignments[i] === sessionIdx);
              return (
                <div
                  key={sessionIdx}
                  className="min-w-[9rem] rounded border border-neutral-300 dark:border-neutral-700 p-2 space-y-1.5"
                >
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Session {sessionIdx} (closes after a {SESSION_GAP_MS}ms gap with no scans)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {members.map((e) => (
                      <EventChip key={e.id} event={e} wasLate={e.wasLate} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <p className="text-sm font-medium mb-2">
          Dropped (arrived more than {state.allowedLatenessMs}ms behind the watermark)
        </p>
        <div className="flex flex-wrap gap-1.5 min-h-[1.75rem]">
          {dropped.length > 0 ? (
            dropped.map((e) => (
              <span
                key={e.id}
                className="inline-block rounded border border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300 px-2 py-0.5 text-xs font-mono line-through decoration-red-500"
              >
                {e.id} ({e.eventTimeMs}ms)
              </span>
            ))
          ) : (
            <span className="text-xs text-neutral-400 dark:text-neutral-600 italic">none yet</span>
          )}
        </div>
      </div>
    </div>
  );
}
