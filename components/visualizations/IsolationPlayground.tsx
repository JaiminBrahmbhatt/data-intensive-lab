"use client";

import { useReducer } from "react";
import {
  IsolationLevel,
  TxStep,
  detectsLostUpdate,
  detectsWriteSkew,
  detectsPhantom,
  snapshotAt,
} from "./isolation-logic";

type ScenarioId = "lost-update" | "write-skew" | "phantom";

type Scenario = {
  id: ScenarioId;
  label: string;
  invariant: string;
  keysOfInterest: { key: string; label: string }[];
  initialValues: Record<string, number>;
  steps: TxStep[];
  narrations: string[];
  detect: (steps: TxStep[], level: IsolationLevel) => boolean;
  anomalyName: string;
};

const SCENARIOS: Scenario[] = [
  {
    id: "lost-update",
    label: "Lost update — last concert ticket",
    invariant:
      "Only one buyer should be able to claim the last remaining ticket.",
    keysOfInterest: [{ key: "ticketsRemaining", label: "tickets remaining" }],
    initialValues: { ticketsRemaining: 1 },
    steps: [
      { tx: "T1", op: "read", key: "ticketsRemaining" },
      { tx: "T2", op: "read", key: "ticketsRemaining" },
      { tx: "T1", op: "write", key: "ticketsRemaining", value: 0 },
      { tx: "T1", op: "commit" },
      { tx: "T2", op: "write", key: "ticketsRemaining", value: 0 },
      { tx: "T2", op: "commit" },
    ],
    narrations: [
      "T1 reads ticketsRemaining and sees 1 (the last ticket).",
      "T2 reads ticketsRemaining and also sees 1 — T1 hasn't written anything yet.",
      "T1 decides the ticket is available, sells it, and writes ticketsRemaining = 0.",
      "T1 commits. Its write is now durable.",
      "T2, still working from its own read of 1, also sells a ticket and writes ticketsRemaining = 0 — overwriting T1's update instead of building on it.",
      "T2 commits. Two tickets were sold for one remaining seat: T1's decrement was silently lost.",
    ],
    detect: detectsLostUpdate,
    anomalyName: "Lost update",
  },
  {
    id: "write-skew",
    label: "Write skew — shared expense-reimbursement budget",
    invariant:
      "Approved claims drawn from the pool must never exceed the pool's balance.",
    keysOfInterest: [
      { key: "poolRemaining", label: "budget pool balance (read)" },
      { key: "claimA", label: "claim A ($300 travel) approved amount" },
      { key: "claimB", label: "claim B ($250 conference) approved amount" },
    ],
    initialValues: { poolRemaining: 500 },
    steps: [
      { tx: "T1", op: "read", key: "poolRemaining" },
      { tx: "T2", op: "read", key: "poolRemaining" },
      { tx: "T1", op: "write", key: "claimA", value: 300 },
      { tx: "T2", op: "write", key: "claimB", value: 250 },
      { tx: "T1", op: "commit" },
      { tx: "T2", op: "commit" },
    ],
    narrations: [
      "T1 is approving a $300 travel claim and reads the pool balance: $500 remaining — enough to cover this claim on its own.",
      "T2 is approving a separate $250 conference claim and reads the same pool balance: also $500 remaining.",
      "T1 confirms $300 is within the $500 it read, and approves the travel claim.",
      "T2 confirms $250 is within the $500 it read, and approves the conference claim — neither has seen the other's approval.",
      "T1 commits.",
      "T2 commits. The two claims total $550 against a $500 pool: the budget is $50 overdrawn even though each approval's own check passed.",
    ],
    detect: detectsWriteSkew,
    anomalyName: "Write skew",
  },
  {
    id: "phantom",
    label: "Phantom write — support-ticket cap per agent",
    invariant: "An agent may have at most 3 open tickets at once.",
    keysOfInterest: [
      { key: "openTicketCount", label: "agent's open tickets (count read)" },
      { key: "ticket201", label: "new ticket #201" },
      { key: "ticket202", label: "new ticket #202" },
    ],
    initialValues: { openTicketCount: 2 },
    steps: [
      { tx: "T1", op: "read", key: "openTicketCount" },
      { tx: "T2", op: "read", key: "openTicketCount" },
      { tx: "T1", op: "insert", key: "ticket201", value: 1 },
      { tx: "T2", op: "insert", key: "ticket202", value: 1 },
      { tx: "T1", op: "commit" },
      { tx: "T2", op: "commit" },
    ],
    narrations: [
      "T1 is about to file ticket #201 for this agent and counts its currently open tickets: 2, under the cap of 3.",
      "T2 is about to file a different ticket, #202, for the same agent and also counts 2 open tickets — neither new ticket exists yet.",
      "T1 inserts ticket #201. From T1's point of view, the count it just ran still holds.",
      "T2 inserts ticket #202 for the same agent — its own count also still holds, because T1's new ticket wasn't part of what it counted.",
      "T1 commits.",
      "T2 commits. The agent now has 4 open tickets against a cap of 3: the row that would have pushed the second count to 3 didn't exist when either transaction ran its check.",
    ],
    detect: detectsPhantom,
    anomalyName: "Phantom write",
  },
];

const LEVELS: { id: IsolationLevel; label: string }[] = [
  { id: "read-committed", label: "Read Committed" },
  { id: "snapshot-isolation", label: "Snapshot Isolation" },
  { id: "serializable", label: "Serializable" },
];

type PlaygroundState = {
  scenarioId: ScenarioId;
  level: IsolationLevel;
  stepIndex: number;
};

type Action =
  | { type: "selectScenario"; id: ScenarioId }
  | { type: "selectLevel"; level: IsolationLevel }
  | { type: "step" }
  | { type: "back" }
  | { type: "reset" };

function scenarioFor(id: ScenarioId): Scenario {
  return SCENARIOS.find((s) => s.id === id)!;
}

// Pure: every action computes the entire next state from the current state
// and the static SCENARIOS table alone, with no side effects. Safe for
// React to invoke twice under StrictMode.
function reducer(state: PlaygroundState, action: Action): PlaygroundState {
  switch (action.type) {
    case "selectScenario":
      return { scenarioId: action.id, level: state.level, stepIndex: -1 };
    case "selectLevel":
      return { ...state, level: action.level };
    case "step": {
      const lastIndex = scenarioFor(state.scenarioId).steps.length - 1;
      return { ...state, stepIndex: Math.min(state.stepIndex + 1, lastIndex) };
    }
    case "back":
      return { ...state, stepIndex: Math.max(state.stepIndex - 1, -1) };
    case "reset":
      return { ...state, stepIndex: -1 };
    default:
      return state;
  }
}

function visibleStoreFor(
  scenario: Scenario,
  stepIndex: number,
  tx: "T1" | "T2",
  level: IsolationLevel
): Record<string, number> {
  return { ...scenario.initialValues, ...snapshotAt(scenario.steps, stepIndex, tx, level) };
}

export function IsolationPlayground() {
  const [state, dispatch] = useReducer(reducer, {
    scenarioId: "lost-update",
    level: "read-committed",
    stepIndex: -1,
  });

  const scenario = scenarioFor(state.scenarioId);
  const playedSteps = scenario.steps.slice(0, state.stepIndex + 1);
  const started = state.stepIndex >= 0;
  const atEnd = state.stepIndex >= scenario.steps.length - 1;

  const anomalyOccurred = started && scenario.detect(playedSteps, state.level);
  // Whether the conflicting operations have both happened at all, regardless
  // of isolation level — used to explain a "no anomaly" result under
  // Serializable as prevention-via-abort rather than "nothing happened."
  const conflictShapePresent =
    started && scenario.detect(playedSteps, "read-committed");
  const preventedBySerializable =
    state.level === "serializable" && conflictShapePresent && !anomalyOccurred;

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <fieldset className="space-y-2">
        <legend className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">
          Scenario
        </legend>
        <div className="flex flex-col gap-1">
          {SCENARIOS.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="scenario"
                checked={state.scenarioId === s.id}
                onChange={() => dispatch({ type: "selectScenario", id: s.id })}
              />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2 border-t border-neutral-200 dark:border-neutral-800 pt-4">
        <legend className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">
          Isolation level
        </legend>
        <div className="flex flex-wrap gap-4">
          {LEVELS.map((l) => (
            <label key={l.id} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="level"
                checked={state.level === l.id}
                onChange={() => dispatch({ type: "selectLevel", level: l.id })}
              />
              {l.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-3">
        <p className="text-xs text-neutral-600 dark:text-neutral-400 italic">
          Invariant: {scenario.invariant}
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch({ type: "back" })}
            disabled={!started}
            aria-label="Step back"
            className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm disabled:opacity-30"
          >
            ← Back
          </button>
          <button
            onClick={() => dispatch({ type: "step" })}
            disabled={atEnd}
            aria-label="Step forward"
            className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600 text-sm disabled:opacity-40"
          >
            Step →
          </button>
          <button
            onClick={() => dispatch({ type: "reset" })}
            className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm"
          >
            Reset
          </button>
          <span className="text-xs text-neutral-500 dark:text-neutral-500">
            {started
              ? `Step ${state.stepIndex + 1} of ${scenario.steps.length}`
              : "Not started"}
          </span>
        </div>

        <p className="text-sm min-h-[2.5rem]" aria-live="polite" aria-atomic="true">
          {started ? (
            <>
              <span className="font-mono text-xs mr-2 text-neutral-500 dark:text-neutral-500">
                {scenario.steps[state.stepIndex].tx}
              </span>
              {scenario.narrations[state.stepIndex]}
            </>
          ) : (
            "Press Step to begin walking through the two transactions."
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(["T1", "T2"] as const).map((tx) => {
          const store = visibleStoreFor(scenario, state.stepIndex, tx, state.level);
          return (
            <div
              key={tx}
              className="border border-neutral-300 dark:border-neutral-700 rounded p-3 space-y-2"
            >
              <p className="font-medium text-sm">What {tx} sees</p>
              <table className="text-xs w-full border-collapse">
                <tbody>
                  {scenario.keysOfInterest.map(({ key, label }) => (
                    <tr key={key} className="border-t border-neutral-200 dark:border-neutral-800">
                      <td className="py-1 pr-2 text-neutral-600 dark:text-neutral-400">
                        {label}
                      </td>
                      <td className="py-1 font-mono text-right">
                        {store[key] ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      <div
        className={`rounded p-3 text-sm ${
          !started
            ? "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400"
            : anomalyOccurred
              ? "bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-400"
              : "bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-400"
        }`}
        aria-live="polite"
        aria-atomic="true"
      >
        {!started
          ? "No steps played yet."
          : anomalyOccurred
            ? `${scenario.anomalyName} occurred under ${LEVELS.find((l) => l.id === state.level)?.label}.`
            : preventedBySerializable
              ? `No ${scenario.anomalyName.toLowerCase()}: under Serializable, this interleaving would have caused one transaction to be aborted and retried before reaching this point.`
              : `No ${scenario.anomalyName.toLowerCase()} so far.`}
      </div>
    </div>
  );
}
