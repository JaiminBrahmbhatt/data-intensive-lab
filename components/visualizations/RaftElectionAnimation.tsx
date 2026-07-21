"use client";

import { useEffect, useReducer } from "react";

const TOTAL_NODES = 5;
const MIN_TIMEOUT_MS = 3000;
const MAX_TIMEOUT_MS = 6000;
const TICK_MS = 100;
const VOTE_ANIMATION_MS = 700;
const LEADER_HOLD_MS = 2600;

const CENTER = 160;
const RADIUS = 110;

type Role = "follower" | "candidate" | "leader";
type Phase = "counting" | "requesting-votes" | "leader-hold";

type RaftNode = {
  id: number;
  role: Role;
  remainingMs: number;
};

type RaftState = {
  nodes: RaftNode[];
  phase: Phase;
  candidateId: number | null;
  votesGranted: number;
  announcement: string;
};

const MAJORITY_THRESHOLD = Math.floor(TOTAL_NODES / 2) + 1;

type RaftAction =
  | { type: "tick" }
  | { type: "grantVotes"; votes: number }
  | { type: "resetCycle"; nodes: RaftNode[]; reason: "initial" | "term-ended" };

function randomTimeoutMs(): number {
  return MIN_TIMEOUT_MS + Math.random() * (MAX_TIMEOUT_MS - MIN_TIMEOUT_MS);
}

function makeInitialNodes(): RaftNode[] {
  return Array.from({ length: TOTAL_NODES }, (_, id) => ({
    id,
    role: "follower" as Role,
    remainingMs: randomTimeoutMs(),
  }));
}

// Randomness lives here, outside the reducer: a real election only needs a
// majority, not unanimity, so the count of granted votes varies between a
// bare majority and every node voting yes, rather than always landing on
// the full cluster.
function sampleGrantedVotes(): number {
  return MAJORITY_THRESHOLD + Math.floor(Math.random() * (TOTAL_NODES - MAJORITY_THRESHOLD + 1));
}

// Deterministic, so server-rendered HTML and the client's first render match
// exactly — no Math.random() here. The real randomized countdowns are
// assigned client-side, after mount, by dispatching "resetCycle" once
// hydration has completed (see the mount effect below).
function makeDeterministicNodes(): RaftNode[] {
  return Array.from({ length: TOTAL_NODES }, (_, id) => ({
    id,
    role: "follower" as Role,
    remainingMs: MAX_TIMEOUT_MS,
  }));
}

function initialRaftState(): RaftState {
  return {
    nodes: makeDeterministicNodes(),
    phase: "counting",
    candidateId: null,
    votesGranted: 0,
    announcement: "Each node is counting down a randomized election timeout.",
  };
}

function pointOnCircle(index: number, total: number, radius: number) {
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
}

// Pure: every action derives the next state entirely from the current state
// and its own payload. The only randomness (fresh countdowns on "resetCycle")
// is sampled outside the reducer, in makeInitialNodes, before dispatch. The
// per-tick countdown and the "did someone time out" check live in the same
// "tick" action, so there's no separate effect deriving state from other
// state — timers only ever dispatch, never call setState directly. Safe for
// React to invoke twice under StrictMode.
function raftReducer(state: RaftState, action: RaftAction): RaftState {
  switch (action.type) {
    case "tick": {
      if (state.phase !== "counting") return state;
      const nextNodes = state.nodes.map((n) =>
        n.role === "follower" ? { ...n, remainingMs: n.remainingMs - TICK_MS } : n
      );
      const timedOut = nextNodes.find((n) => n.role === "follower" && n.remainingMs <= 0);
      if (!timedOut) return { ...state, nodes: nextNodes };
      return {
        ...state,
        nodes: nextNodes.map((n) => (n.id === timedOut.id ? { ...n, role: "candidate" } : n)),
        phase: "requesting-votes",
        candidateId: timedOut.id,
        votesGranted: 1, // the candidate votes for itself
        announcement: `Node ${timedOut.id + 1}'s election timeout expired first. It becomes a candidate and requests votes from the other nodes.`,
      };
    }
    case "grantVotes": {
      if (state.phase !== "requesting-votes" || state.candidateId === null) return state;
      // A majority is more than half the cluster — a trivial derivative of
      // the same quorum math the QuorumSimulator demonstrates elsewhere in
      // this chapter (W + R > N), applied here to votes instead of reads
      // and writes: any candidate that clears TOTAL_NODES / 2 votes cannot
      // be beaten by a rival candidate, since two disjoint majorities of a
      // fixed set can't both exist. The sampled vote count varies between a
      // bare majority and a unanimous cluster, so this check is doing real
      // work rather than always evaluating the same constant.
      const wonMajority = action.votes > TOTAL_NODES / 2;
      const candidateId = state.candidateId;
      return {
        ...state,
        nodes: wonMajority
          ? state.nodes.map((n) => (n.id === candidateId ? { ...n, role: "leader" } : n))
          : state.nodes,
        votesGranted: action.votes,
        phase: "leader-hold",
        announcement: wonMajority
          ? `Node ${candidateId + 1} received ${action.votes} of ${TOTAL_NODES} votes — a majority — and becomes leader.`
          : `Node ${candidateId + 1} failed to win a majority.`,
      };
    }
    case "resetCycle":
      return {
        nodes: action.nodes,
        phase: "counting",
        candidateId: null,
        votesGranted: 0,
        announcement:
          action.reason === "initial"
            ? "Each node is counting down a randomized election timeout."
            : "The leader's term ends, timers reset for every node, and a new election cycle begins.",
      };
    default:
      return state;
  }
}

export function RaftElectionAnimation() {
  const [state, dispatch] = useReducer(raftReducer, undefined, initialRaftState);
  const { nodes, phase, candidateId, votesGranted, announcement } = state;

  // Runs once after hydration to replace the deterministic placeholder
  // countdowns with real randomized ones. Deliberately client-only (effects
  // never run during SSR), which is what keeps the server-rendered markup
  // and the client's first render identical and avoids a hydration
  // mismatch. Dispatching twice under StrictMode is harmless: it just
  // re-randomizes before the first tick, with no leaked timers or duplicated
  // subscriptions.
  useEffect(() => {
    dispatch({ type: "resetCycle", nodes: makeInitialNodes(), reason: "initial" });
  }, []);

  // Ticks every node's countdown down while everyone is still a follower;
  // the reducer itself detects when a node has timed out.
  useEffect(() => {
    if (phase !== "counting") return;
    const interval = setInterval(() => dispatch({ type: "tick" }), TICK_MS);
    return () => clearInterval(interval);
  }, [phase]);

  // After the vote-request animation plays, the other nodes grant their votes at once.
  useEffect(() => {
    if (phase !== "requesting-votes") return;
    const timeout = setTimeout(
      () => dispatch({ type: "grantVotes", votes: sampleGrantedVotes() }),
      VOTE_ANIMATION_MS
    );
    return () => clearTimeout(timeout);
  }, [phase]);

  // Holds the leader on screen briefly, then resets everyone's timers for the next cycle.
  useEffect(() => {
    if (phase !== "leader-hold") return;
    const timeout = setTimeout(
      () => dispatch({ type: "resetCycle", nodes: makeInitialNodes(), reason: "term-ended" }),
      LEADER_HOLD_MS
    );
    return () => clearTimeout(timeout);
  }, [phase]);

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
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
          {phase === "requesting-votes" &&
            candidateId !== null &&
            nodes
              .filter((n) => n.id !== candidateId)
              .map((n) => {
                const from = pointOnCircle(candidateId, TOTAL_NODES, RADIUS);
                const to = pointOnCircle(n.id, TOTAL_NODES, RADIUS);
                return (
                  <line
                    key={`arrow-${n.id}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    className="stroke-orange-500 dark:stroke-orange-400 transition-opacity duration-500"
                    strokeWidth={2}
                    markerEnd="url(#raft-vote-arrowhead)"
                  />
                );
              })}
          <defs>
            <marker
              id="raft-vote-arrowhead"
              markerWidth={8}
              markerHeight={8}
              refX={6}
              refY={4}
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 Z" className="fill-orange-500 dark:fill-orange-400" />
            </marker>
          </defs>
          {nodes.map((node) => {
            const { x, y } = pointOnCircle(node.id, TOTAL_NODES, RADIUS);
            const seconds = Math.max(0, node.remainingMs / 1000).toFixed(1);
            return (
              <g key={node.id}>
                <circle
                  cx={x}
                  cy={y}
                  r={18}
                  strokeWidth={2}
                  className={
                    node.role === "leader"
                      ? "fill-amber-400 dark:fill-amber-500 stroke-amber-600 dark:stroke-amber-300"
                      : node.role === "candidate"
                        ? "fill-orange-200 dark:fill-orange-900 stroke-orange-600 dark:stroke-orange-400"
                        : "fill-neutral-100 dark:fill-neutral-800 stroke-neutral-400 dark:stroke-neutral-600"
                  }
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize={11}
                  className="fill-neutral-800 dark:fill-neutral-200 font-medium"
                >
                  {node.role === "leader" ? "★" : `N${node.id + 1}`}
                </text>
                <text
                  x={x}
                  y={y + (y > CENTER ? 34 : -26)}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-neutral-500 dark:fill-neutral-400"
                >
                  {node.role === "leader"
                    ? "leader"
                    : node.role === "candidate"
                      ? "candidate"
                      : `${seconds}s`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-xs text-neutral-600 dark:text-neutral-400 text-center">
        {phase === "requesting-votes" && candidateId !== null
          ? `Votes for Node ${candidateId + 1}: ${votesGranted} of ${TOTAL_NODES} (majority is ${MAJORITY_THRESHOLD})`
          : phase === "leader-hold" && candidateId !== null
            ? `Node ${candidateId + 1} is leader with ${votesGranted} of ${TOTAL_NODES} votes.`
            : "Waiting for a node's randomized timeout to expire."}
      </p>

      <p className="text-sm min-h-[1.5rem] text-center" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}
