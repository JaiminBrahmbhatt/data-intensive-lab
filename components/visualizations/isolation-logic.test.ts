import { describe, it, expect } from "vitest";
import {
  detectsLostUpdate,
  detectsWriteSkew,
  detectsPhantom,
  snapshotAt,
  IsolationLevel,
  TxStep,
} from "./isolation-logic";

describe("detectsLostUpdate", () => {
  const bothWrite: TxStep[] = [
    { tx: "T1", op: "write", value: 10 },
    { tx: "T2", op: "write", value: 20 },
  ];
  const oneWrite: TxStep[] = [{ tx: "T1", op: "write", value: 10 }];

  it("flags a lost update under read committed", () => {
    expect(detectsLostUpdate(bothWrite, "read-committed")).toBe(true);
  });

  it("does not flag a lost update under snapshot isolation", () => {
    expect(detectsLostUpdate(bothWrite, "snapshot-isolation")).toBe(false);
  });

  it("does not flag a lost update under serializable", () => {
    expect(detectsLostUpdate(bothWrite, "serializable")).toBe(false);
  });

  it("does not flag anything when only one transaction writes", () => {
    expect(detectsLostUpdate(oneWrite, "read-committed")).toBe(false);
  });
});

describe("detectsWriteSkew", () => {
  // Both transactions read a shared condition, then each writes a
  // *different* key -- the shape that makes write skew distinct from a
  // lost update.
  const differentKeys: TxStep[] = [
    { tx: "T1", op: "read", key: "zone-availability" },
    { tx: "T2", op: "read", key: "zone-availability" },
    { tx: "T1", op: "write", key: "driver-a", value: 0 },
    { tx: "T2", op: "write", key: "driver-b", value: 0 },
  ];
  const sameKey: TxStep[] = [
    { tx: "T1", op: "write", key: "driver-a", value: 0 },
    { tx: "T2", op: "write", key: "driver-a", value: 0 },
  ];
  const oneWrite: TxStep[] = [{ tx: "T1", op: "write", key: "driver-a", value: 0 }];

  it("flags write skew under read committed", () => {
    expect(detectsWriteSkew(differentKeys, "read-committed")).toBe(true);
  });

  it("flags write skew under snapshot isolation, because SI does not prevent it", () => {
    expect(detectsWriteSkew(differentKeys, "snapshot-isolation")).toBe(true);
  });

  it("does not flag write skew under serializable", () => {
    expect(detectsWriteSkew(differentKeys, "serializable")).toBe(false);
  });

  it("does not flag write skew when both transactions write the same key (that's a lost update)", () => {
    expect(detectsWriteSkew(sameKey, "read-committed")).toBe(false);
  });

  it("does not flag anything when only one transaction writes", () => {
    expect(detectsWriteSkew(oneWrite, "read-committed")).toBe(false);
  });
});

describe("detectsPhantom", () => {
  const bothInsert: TxStep[] = [
    { tx: "T1", op: "read", key: "spot-availability" },
    { tx: "T2", op: "read", key: "spot-availability" },
    { tx: "T1", op: "insert", key: "reservation-1", value: 1 },
    { tx: "T2", op: "insert", key: "reservation-2", value: 1 },
  ];
  const oneInsert: TxStep[] = [{ tx: "T1", op: "insert", key: "reservation-1", value: 1 }];

  it("flags a phantom under read committed", () => {
    expect(detectsPhantom(bothInsert, "read-committed")).toBe(true);
  });

  it("flags a phantom under snapshot isolation, because SI has no existing row to conflict on", () => {
    expect(detectsPhantom(bothInsert, "snapshot-isolation")).toBe(true);
  });

  it("does not flag a phantom under serializable", () => {
    expect(detectsPhantom(bothInsert, "serializable")).toBe(false);
  });

  it("does not flag anything when only one transaction inserts", () => {
    expect(detectsPhantom(oneInsert, "read-committed")).toBe(false);
  });
});

describe("snapshotAt", () => {
  const level = (l: IsolationLevel) => l;

  // T1 reads, then T2 writes-and-commits, then T1 reads again.
  const steps: TxStep[] = [
    { tx: "T1", op: "read", key: "balance" }, // 0: T1 starts, snapshot taken here
    { tx: "T2", op: "write", key: "balance", value: 50 }, // 1
    { tx: "T2", op: "commit" }, // 2: T2's write becomes visible to new readers
    { tx: "T1", op: "read", key: "balance" }, // 3: T1 reads again, still mid-transaction
  ];

  it("under read committed, a later read sees a commit that happened after the transaction started", () => {
    expect(snapshotAt(steps, 3, "T1", level("read-committed"))).toEqual({ balance: 50 });
  });

  it("under snapshot isolation, the transaction keeps seeing the snapshot from when it started", () => {
    expect(snapshotAt(steps, 3, "T1", level("snapshot-isolation"))).toEqual({});
  });

  it("a transaction always sees its own uncommitted writes", () => {
    const ownWrite: TxStep[] = [
      { tx: "T1", op: "read", key: "balance" },
      { tx: "T1", op: "write", key: "balance", value: 75 },
    ];
    expect(snapshotAt(ownWrite, 1, "T1", "snapshot-isolation")).toEqual({ balance: 75 });
  });

  it("before any commit, nothing is visible to a transaction that hasn't written it itself", () => {
    expect(snapshotAt(steps, 0, "T1", "read-committed")).toEqual({});
  });
});
