"use client";

import { useState } from "react";

// A neighborhood lending library's event log, and four derived views built
// by replaying it. Purely presentational — static config plus a single
// selected-view index, the same pattern DataModelToggle.tsx uses. No
// extractable pure logic, so no accompanying *-logic.ts / test file.

type ViewId = "search" | "cache" | "analytics" | "loans";

type DerivedView = {
  id: ViewId;
  x: number;
  label: string;
  sublabel: string;
  optimizedFor: string;
  caption: string;
  colorClasses: string;
};

const LOG_X = 410;
const LOG_Y = 46;
const NODE_Y = 232;

const derivedViews: DerivedView[] = [
  {
    id: "search",
    x: 110,
    label: "Search index",
    sublabel: "title / author lookup",
    optimizedFor: "full-text search",
    caption:
      "Optimized for full-text lookup by title or author across the whole catalog. Rebuilt by replaying every BookAdded event into an inverted index — a search query never touches the log directly, only this index.",
    colorClasses: "fill-purple-100 dark:fill-purple-950 stroke-purple-500 dark:stroke-purple-400",
  },
  {
    id: "cache",
    x: 310,
    label: "Availability cache",
    sublabel: "is this copy free right now?",
    optimizedFor: "low-latency point reads",
    caption:
      "Optimized for answering “is this book available at this branch?” in well under a millisecond. Held in memory and updated in place as CheckedOut and Returned events replay past it, keeping only the current count rather than any history.",
    colorClasses: "fill-blue-100 dark:fill-blue-950 stroke-blue-500 dark:stroke-blue-400",
  },
  {
    id: "analytics",
    x: 510,
    label: "Circulation analytics",
    sublabel: "checkouts by genre, by month",
    optimizedFor: "aggregate scans over history",
    caption:
      "Optimized for scanning large swaths of history at once, like checkouts per genre per month. Laid out as wide, append-heavy rows rather than one row per book, trading single-record lookup speed for fast aggregation.",
    colorClasses: "fill-emerald-100 dark:fill-emerald-950 stroke-emerald-500 dark:stroke-emerald-400",
  },
  {
    id: "loans",
    x: 710,
    label: "“My Loans” view",
    sublabel: "one member's current loans",
    optimizedFor: "per-member instant lookup",
    caption:
      "Optimized for instantly answering one member's own current loans and due dates without scanning the whole log. Indexed by member ID and updated only as that member's own checkout and return events replay past it.",
    colorClasses: "fill-orange-100 dark:fill-orange-950 stroke-orange-500 dark:stroke-orange-400",
  },
];

const NODE_WIDTH = 160;
const NODE_HEIGHT = 74;

export function UnbundlingDiagram() {
  const [selected, setSelected] = useState<ViewId | null>(null);

  const selectedView = derivedViews.find((v) => v.id === selected) ?? null;

  return (
    <div className="space-y-3 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <p className="text-sm font-medium">
        One log, four derived views
      </p>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        A neighborhood library&rsquo;s event log records every BookAdded,
        CheckedOut, and Returned event. Nothing downstream is written to
        directly &mdash; each view below is entirely rebuilt by consuming
        that same log. Click a view to trace its path from the log and see
        what it&rsquo;s optimized for.
      </p>

      <div className="overflow-x-auto">
        <svg viewBox="0 0 820 300" className="w-full min-w-[680px] h-auto">
          {derivedViews.map((v) => {
            const isSelected = selected === v.id;
            return (
              <line
                key={`edge-${v.id}`}
                x1={LOG_X}
                y1={LOG_Y + 26}
                x2={v.x + NODE_WIDTH / 2}
                y2={NODE_Y - NODE_HEIGHT / 2}
                strokeWidth={isSelected ? 3 : 1.5}
                className={
                  isSelected
                    ? "stroke-orange-500 dark:stroke-orange-400"
                    : "stroke-neutral-300 dark:stroke-neutral-700"
                }
              />
            );
          })}

          {/* Log node */}
          <g>
            <rect
              x={LOG_X - 130}
              y={LOG_Y - 26}
              width={260}
              height={52}
              rx={6}
              className={
                selected
                  ? "fill-orange-100 dark:fill-orange-950 stroke-orange-500 dark:stroke-orange-400"
                  : "fill-neutral-100 dark:fill-neutral-900 stroke-neutral-500 dark:stroke-neutral-500"
              }
              strokeWidth={2}
            />
            <text
              x={LOG_X}
              y={LOG_Y - 4}
              textAnchor="middle"
              className="fill-neutral-900 dark:fill-neutral-100 font-medium"
              fontSize={13}
            >
              Library event log
            </text>
            <text
              x={LOG_X}
              y={LOG_Y + 14}
              textAnchor="middle"
              className="fill-neutral-500 dark:fill-neutral-400"
              fontSize={10}
            >
              BookAdded · CheckedOut · Returned
            </text>
          </g>

          {/* Derived view nodes */}
          {derivedViews.map((v) => {
            const isSelected = selected === v.id;
            return (
              <g
                key={v.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${v.label}: ${v.optimizedFor}. Show what this view is optimized for and highlight its path from the log.`}
                onClick={() => setSelected(isSelected ? null : v.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(isSelected ? null : v.id);
                  }
                }}
                className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 dark:focus-visible:outline-orange-400"
              >
                <rect
                  x={v.x}
                  y={NODE_Y - NODE_HEIGHT / 2}
                  width={NODE_WIDTH}
                  height={NODE_HEIGHT}
                  rx={6}
                  strokeWidth={isSelected ? 3 : 1.5}
                  className={v.colorClasses}
                />
                {isSelected && (
                  <rect
                    x={v.x - 3}
                    y={NODE_Y - NODE_HEIGHT / 2 - 3}
                    width={NODE_WIDTH + 6}
                    height={NODE_HEIGHT + 6}
                    rx={8}
                    fill="none"
                    className="stroke-orange-500 dark:stroke-orange-400"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                )}
                <text
                  x={v.x + NODE_WIDTH / 2}
                  y={NODE_Y - 8}
                  textAnchor="middle"
                  className="fill-neutral-900 dark:fill-neutral-100 font-medium"
                  fontSize={12}
                >
                  {v.label}
                </text>
                <text
                  x={v.x + NODE_WIDTH / 2}
                  y={NODE_Y + 10}
                  textAnchor="middle"
                  className="fill-neutral-600 dark:fill-neutral-400"
                  fontSize={9.5}
                >
                  {v.sublabel}
                </text>
                <text
                  x={v.x + NODE_WIDTH / 2}
                  y={NODE_Y + 26}
                  textAnchor="middle"
                  className="fill-neutral-500 dark:fill-neutral-500 italic"
                  fontSize={9}
                >
                  {v.optimizedFor}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className="text-sm min-h-[3.5rem] border-t border-neutral-200 dark:border-neutral-800 pt-3"
        aria-live="polite"
        aria-atomic="true"
      >
        {selectedView ? (
          <>
            <span className="font-medium">{selectedView.label}: </span>
            {selectedView.caption}
          </>
        ) : (
          <span className="text-neutral-500 dark:text-neutral-400 italic">
            No view selected. Click any derived view above to trace its path
            from the log and read what it&rsquo;s optimized for.
          </span>
        )}
      </div>
    </div>
  );
}
