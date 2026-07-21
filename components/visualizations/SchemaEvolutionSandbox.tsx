"use client";

import { useReducer, useState } from "react";
import { isBackwardCompatible, Encoding, FieldChange } from "./schema-logic";

type DataType = "string" | "number" | "boolean" | "timestamp";

type Field = {
  id: string;
  name: string;
  dataType: DataType;
  required: boolean;
  hasDefault: boolean;
};

type ChangeLogEntry = {
  id: string;
  label: string;
  change: FieldChange;
};

type SandboxState = {
  fields: Field[];
  changeLog: ChangeLogEntry[];
  nextId: number;
};

type Action =
  | { type: "add"; name: string; dataType: DataType; required: boolean; hasDefault: boolean }
  | { type: "remove"; id: string }
  | { type: "rename"; id: string; newName: string }
  | { type: "reset" };

const INITIAL_FIELDS: Field[] = [
  { id: "f1", name: "reading_id", dataType: "string", required: true, hasDefault: false },
  { id: "f2", name: "sensor_id", dataType: "string", required: true, hasDefault: false },
  { id: "f3", name: "temperature_c", dataType: "number", required: true, hasDefault: false },
  { id: "f4", name: "recorded_at", dataType: "timestamp", required: true, hasDefault: false },
];

function initialState(): SandboxState {
  return { fields: INITIAL_FIELDS, changeLog: [], nextId: INITIAL_FIELDS.length + 1 };
}

const ENCODINGS: { id: Encoding; label: string; blurb: string }[] = [
  {
    id: "json-untagged",
    label: "JSON (untagged)",
    blurb: "Old reader only knows field names it was written to expect.",
  },
  {
    id: "tagged-fields",
    label: "Protobuf-style tagged fields",
    blurb: "Every field carries a numbered tag; unknown tags are skipped.",
  },
  {
    id: "schema-resolved",
    label: "Avro-style schema-resolved",
    blurb: "Reader's schema and writer's schema are reconciled field by field.",
  },
];

// Pure: computes the entire next state from the current state and an
// action, including generated ids and change-log entries. No side effects,
// so it is safe for React to invoke twice under StrictMode.
function reducer(state: SandboxState, action: Action): SandboxState {
  switch (action.type) {
    case "add": {
      const name = action.name.trim();
      if (!name || state.fields.some((f) => f.name === name)) return state;
      const field: Field = {
        id: `f${state.nextId}`,
        name,
        dataType: action.dataType,
        required: action.required,
        hasDefault: action.hasDefault,
      };
      const change: FieldChange = { type: "add", hasDefault: action.hasDefault };
      return {
        fields: [...state.fields, field],
        changeLog: [
          ...state.changeLog,
          { id: `c${state.nextId}`, label: `+ added "${name}"${action.hasDefault ? " (with a default)" : " (no default)"}`, change },
        ],
        nextId: state.nextId + 1,
      };
    }
    case "remove": {
      const field = state.fields.find((f) => f.id === action.id);
      if (!field) return state;
      const change: FieldChange = { type: "remove", wasRequired: field.required };
      return {
        fields: state.fields.filter((f) => f.id !== action.id),
        changeLog: [
          ...state.changeLog,
          { id: `c${state.nextId}`, label: `- removed "${field.name}"${field.required ? " (was required)" : " (was optional)"}`, change },
        ],
        nextId: state.nextId + 1,
      };
    }
    case "rename": {
      const newName = action.newName.trim();
      const field = state.fields.find((f) => f.id === action.id);
      if (!field || !newName || newName === field.name) return state;
      if (state.fields.some((f) => f.id !== action.id && f.name === newName)) return state;
      const change: FieldChange = { type: "rename" };
      return {
        fields: state.fields.map((f) => (f.id === action.id ? { ...f, name: newName } : f)),
        changeLog: [
          ...state.changeLog,
          { id: `c${state.nextId}`, label: `~ renamed "${field.name}" to "${newName}"`, change },
        ],
        nextId: state.nextId + 1,
      };
    }
    case "reset":
      return initialState();
    default:
      return state;
  }
}

function Indicator({ ok }: { ok: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
        ok
          ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400"
          : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400"
      }`}
    >
      {ok ? "can read" : "breaks"}
    </span>
  );
}

export function SchemaEvolutionSandbox() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [addName, setAddName] = useState("");
  const [addType, setAddType] = useState<DataType>("string");
  const [addRequired, setAddRequired] = useState(false);
  const [addHasDefault, setAddHasDefault] = useState(true);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const submitAdd = () => {
    dispatch({ type: "add", name: addName, dataType: addType, required: addRequired, hasDefault: addHasDefault });
    setAddName("");
  };

  const startRename = (field: Field) => {
    setRenamingId(field.id);
    setRenameValue(field.name);
  };

  const submitRename = () => {
    if (renamingId) dispatch({ type: "rename", id: renamingId, newName: renameValue });
    setRenamingId(null);
  };

  const overallCompat = ENCODINGS.map((e) => ({
    id: e.id,
    ok: state.changeLog.every((entry) => isBackwardCompatible(entry.change, e.id)),
  }));

  return (
    <div className="space-y-6 border border-neutral-300 dark:border-neutral-700 rounded p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Original schema (what the old reader was compiled/written against) —
            a sensor telemetry record
          </p>
          <div className="border border-neutral-300 dark:border-neutral-700 rounded overflow-hidden">
            <table className="text-xs w-full border-collapse">
              <thead>
                <tr className="bg-neutral-100 dark:bg-neutral-900">
                  <th className="text-left px-2 py-1 font-medium">field</th>
                  <th className="text-left px-2 py-1 font-medium">type</th>
                  <th className="text-left px-2 py-1 font-medium">required</th>
                </tr>
              </thead>
              <tbody>
                {INITIAL_FIELDS.map((f) => (
                  <tr key={f.id} className="border-t border-neutral-200 dark:border-neutral-800">
                    <td className="px-2 py-1 font-mono">{f.name}</td>
                    <td className="px-2 py-1">{f.dataType}</td>
                    <td className="px-2 py-1">{f.required ? "yes" : "no"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Current schema (what a new writer produces after your edits)
          </p>
          <div className="border border-neutral-300 dark:border-neutral-700 rounded overflow-hidden">
            <table className="text-xs w-full border-collapse">
              <thead>
                <tr className="bg-neutral-100 dark:bg-neutral-900">
                  <th className="text-left px-2 py-1 font-medium">field</th>
                  <th className="text-left px-2 py-1 font-medium">type</th>
                  <th className="text-left px-2 py-1 font-medium">required</th>
                  <th className="text-left px-2 py-1 font-medium">default?</th>
                  <th className="px-2 py-1"></th>
                </tr>
              </thead>
              <tbody>
                {state.fields.map((f) => (
                  <tr key={f.id} className="border-t border-neutral-200 dark:border-neutral-800">
                    <td className="px-2 py-1 font-mono">
                      {renamingId === f.id ? (
                        <input
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && submitRename()}
                          className="w-24 border border-neutral-400 dark:border-neutral-600 rounded px-1 bg-transparent"
                          autoFocus
                        />
                      ) : (
                        f.name
                      )}
                    </td>
                    <td className="px-2 py-1">{f.dataType}</td>
                    <td className="px-2 py-1">{f.required ? "yes" : "no"}</td>
                    <td className="px-2 py-1">{f.hasDefault ? "yes" : "no"}</td>
                    <td className="px-2 py-1 whitespace-nowrap">
                      {renamingId === f.id ? (
                        <button onClick={submitRename} className="text-orange-600 dark:text-orange-400 hover:underline mr-2">
                          save
                        </button>
                      ) : (
                        <button onClick={() => startRename(f)} className="text-neutral-600 dark:text-neutral-400 hover:underline mr-2">
                          rename
                        </button>
                      )}
                      <button
                        onClick={() => dispatch({ type: "remove", id: f.id })}
                        className="text-red-600 dark:text-red-400 hover:underline"
                      >
                        remove
                      </button>
                    </td>
                  </tr>
                ))}
                {state.fields.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-2 py-2 text-neutral-500 dark:text-neutral-500">
                      no fields left
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 border-t border-neutral-200 dark:border-neutral-800 pt-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-neutral-600 dark:text-neutral-400">new field name</label>
          <input
            value={addName}
            onChange={(e) => setAddName(e.target.value)}
            placeholder="e.g. humidity_pct"
            className="border border-neutral-400 dark:border-neutral-600 rounded px-2 py-1 text-sm bg-transparent w-40"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-neutral-600 dark:text-neutral-400">type</label>
          <select
            value={addType}
            onChange={(e) => setAddType(e.target.value as DataType)}
            className="border border-neutral-400 dark:border-neutral-600 rounded px-2 py-1 text-sm bg-transparent"
          >
            <option value="string">string</option>
            <option value="number">number</option>
            <option value="boolean">boolean</option>
            <option value="timestamp">timestamp</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm pb-1">
          <input type="checkbox" checked={addRequired} onChange={(e) => setAddRequired(e.target.checked)} />
          required
        </label>
        <label className="flex items-center gap-2 text-sm pb-1">
          <input type="checkbox" checked={addHasDefault} onChange={(e) => setAddHasDefault(e.target.checked)} />
          has a default value
        </label>
        <button
          onClick={submitAdd}
          className="px-3 py-1 bg-orange-600 dark:bg-orange-500 rounded text-white hover:bg-orange-700 dark:hover:bg-orange-600 text-sm"
        >
          add field
        </button>
        <button
          onClick={() => dispatch({ type: "reset" })}
          className="px-3 py-1 border border-neutral-400 dark:border-neutral-600 rounded text-neutral-700 dark:text-neutral-300 text-sm"
        >
          reset
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Can an old reader — still holding the original schema — read a record written with the current schema?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ENCODINGS.map((e) => {
            const result = overallCompat.find((c) => c.id === e.id)!;
            return (
              <div key={e.id} className="border border-neutral-300 dark:border-neutral-700 rounded p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{e.label}</p>
                  <Indicator ok={result.ok} />
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-500">{e.blurb}</p>
              </div>
            );
          })}
        </div>
      </div>

      {state.changeLog.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Change log (each row compatible per encoding)</p>
          <div className="border border-neutral-300 dark:border-neutral-700 rounded overflow-x-auto">
            <table className="text-xs w-full border-collapse">
              <thead>
                <tr className="bg-neutral-100 dark:bg-neutral-900">
                  <th className="text-left px-2 py-1 font-medium">change</th>
                  {ENCODINGS.map((e) => (
                    <th key={e.id} className="text-left px-2 py-1 font-medium whitespace-nowrap">
                      {e.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.changeLog.map((entry) => (
                  <tr key={entry.id} className="border-t border-neutral-200 dark:border-neutral-800">
                    <td className="px-2 py-1 font-mono">{entry.label}</td>
                    {ENCODINGS.map((e) => (
                      <td key={e.id} className="px-2 py-1">
                        <Indicator ok={isBackwardCompatible(entry.change, e.id)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
