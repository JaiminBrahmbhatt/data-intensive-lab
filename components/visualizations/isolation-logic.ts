export type IsolationLevel = "read-committed" | "snapshot-isolation" | "serializable";

export type TxStep = {
  tx: "T1" | "T2";
  op: "read" | "write" | "insert" | "commit";
  key?: string;
  value?: number;
};

const DEFAULT_KEY = "x";

function keyOf(step: TxStep): string {
  return step.key ?? DEFAULT_KEY;
}

export function detectsLostUpdate(steps: TxStep[], level: IsolationLevel): boolean {
  const writes = steps.filter((s) => s.op === "write");
  const bothWrote = new Set(writes.map((w) => w.tx)).size === 2;
  if (!bothWrote) return false;
  return level === "read-committed";
}

// A dirty read (observing another transaction's *uncommitted* write) is
// only possible under "read uncommitted." Read Committed, Snapshot
// Isolation, and Serializable all guarantee -- by definition -- that a
// transaction never reads data that hasn't committed yet; that guarantee is
// what gives Read Committed its name. Since this playground only offers
// those three levels, a `detectsDirtyRead(steps, level)` function would
// return `false` for every level it could ever be called with, adding a
// detector with no distinguishing signal. We explain dirty reads in the
// chapter prose instead, and scope the interactive detectors to the three
// anomalies that actually vary across Read Committed, Snapshot Isolation,
// and Serializable: lost updates, write skew, and phantom writes.

export function detectsWriteSkew(steps: TxStep[], level: IsolationLevel): boolean {
  const writes = steps.filter((s) => s.op === "write");
  const bothWrote = new Set(writes.map((w) => w.tx)).size === 2;
  const distinctKeys = new Set(writes.map(keyOf));
  // Write skew requires each transaction to write a *different* key after
  // reading some shared condition. If both transactions wrote the same key,
  // any conflict between them is a lost update, not write skew.
  if (!bothWrote || distinctKeys.size < 2) return false;
  // Snapshot isolation's write-conflict check (first-committer-wins) only
  // fires when two transactions try to write the *same* row, so it has
  // nothing to catch here -- each transaction's write succeeds against its
  // own, uncontested row. Only serializable execution, which also tracks
  // the dependency between one transaction's read and the other's write,
  // catches the anomaly. This is the key point that distinguishes write
  // skew from a lost update: snapshot isolation prevents the latter but
  // not the former.
  return level !== "serializable";
}

export function detectsPhantom(steps: TxStep[], level: IsolationLevel): boolean {
  const inserts = steps.filter((s) => s.op === "insert");
  const bothInserted = new Set(inserts.map((i) => i.tx)).size === 2;
  if (!bothInserted) return false;
  // A phantom write is write skew's cousin: the conflicting operation is a
  // brand-new row rather than a write to an existing one, so there is no
  // existing row for snapshot isolation's write-conflict check to catch
  // either transaction against -- the row each transaction inserts didn't
  // exist for the other to conflict with. Only serializable execution,
  // which has to account for predicate reads ("how many rows currently
  // match this condition?") rather than just reads of specific existing
  // rows, catches it.
  return level !== "serializable";
}

// Replays `steps[0..index]` and returns the store of values that have been
// committed by that point (a write or insert only becomes visible once its
// owning transaction's "commit" step has been replayed).
function committedStoreAsOf(steps: TxStep[], index: number): Record<string, number> {
  const store: Record<string, number> = {};
  if (index < 0) return store;
  const pending: Record<"T1" | "T2", Record<string, number>> = { T1: {}, T2: {} };
  for (let i = 0; i <= index; i++) {
    const step = steps[i];
    if (step.op === "write" || step.op === "insert") {
      pending[step.tx][keyOf(step)] = step.value ?? 0;
    } else if (step.op === "commit") {
      Object.assign(store, pending[step.tx]);
      pending[step.tx] = {};
    }
  }
  return store;
}

// All of `forTx`'s own writes/inserts up to `index`, committed or not -- a
// transaction always sees the effect of its own writes, regardless of
// isolation level.
function ownWritesAsOf(
  steps: TxStep[],
  index: number,
  forTx: "T1" | "T2"
): Record<string, number> {
  const result: Record<string, number> = {};
  for (let i = 0; i <= index; i++) {
    const step = steps[i];
    if (step.tx === forTx && (step.op === "write" || step.op === "insert")) {
      result[keyOf(step)] = step.value ?? 0;
    }
  }
  return result;
}

function firstStepIndex(steps: TxStep[], forTx: "T1" | "T2"): number {
  return steps.findIndex((s) => s.tx === forTx);
}

// What `forTx` sees of the shared store after replaying `steps[0..index]`,
// under the given isolation level:
//
// - Read Committed reads whatever is committed *right now* -- a write from
//   the other transaction becomes visible the moment it commits, even in
//   the middle of `forTx`'s own transaction.
// - Snapshot Isolation and Serializable both read from a consistent
//   snapshot taken when `forTx` started, so a commit from the other
//   transaction that lands after `forTx` began stays invisible until
//   `forTx` itself commits and starts a new transaction. (Serializable
//   snapshot isolation reuses exactly this snapshot-read behavior; what it
//   adds on top is aborting the transaction when it detects a dangerous
//   read/write dependency, which is why the anomaly detectors above treat
//   "serializable" separately even though the visible values here are the
//   same as under snapshot isolation.)
export function snapshotAt(
  steps: TxStep[],
  index: number,
  forTx: "T1" | "T2",
  level: IsolationLevel
): Record<string, number> {
  const snapshotIndex =
    level === "read-committed" ? index : firstStepIndex(steps, forTx) - 1;
  const base = committedStoreAsOf(steps, snapshotIndex);
  const own = ownWritesAsOf(steps, index, forTx);
  return { ...base, ...own };
}
