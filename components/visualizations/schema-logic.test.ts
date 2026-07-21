import { describe, it, expect } from "vitest";
import { isBackwardCompatible, FieldChange, Encoding } from "./schema-logic";

describe("isBackwardCompatible", () => {
  it("JSON (untagged): adding a field is compatible, everything else is not", () => {
    expect(isBackwardCompatible({ type: "add", hasDefault: true }, "json-untagged")).toBe(true);
    expect(isBackwardCompatible({ type: "add", hasDefault: false }, "json-untagged")).toBe(true);
    expect(isBackwardCompatible({ type: "remove", wasRequired: false }, "json-untagged")).toBe(false);
    expect(isBackwardCompatible({ type: "rename" }, "json-untagged")).toBe(false);
  });

  it("tagged-fields (Protobuf/Thrift-style): adding is always fine, removing only if it wasn't required, rename is not", () => {
    expect(isBackwardCompatible({ type: "add", hasDefault: true }, "tagged-fields")).toBe(true);
    expect(isBackwardCompatible({ type: "add", hasDefault: false }, "tagged-fields")).toBe(true);
    expect(isBackwardCompatible({ type: "remove", wasRequired: false }, "tagged-fields")).toBe(true);
    expect(isBackwardCompatible({ type: "remove", wasRequired: true }, "tagged-fields")).toBe(false);
    expect(isBackwardCompatible({ type: "rename" }, "tagged-fields")).toBe(false);
  });

  it("schema-resolved (Avro-style): adding requires a default, removing is always fine, rename is not", () => {
    expect(isBackwardCompatible({ type: "add", hasDefault: true }, "schema-resolved")).toBe(true);
    expect(isBackwardCompatible({ type: "add", hasDefault: false }, "schema-resolved")).toBe(false);
    expect(isBackwardCompatible({ type: "remove", wasRequired: false }, "schema-resolved")).toBe(true);
    expect(isBackwardCompatible({ type: "remove", wasRequired: true }, "schema-resolved")).toBe(true);
    expect(isBackwardCompatible({ type: "rename" }, "schema-resolved")).toBe(false);
  });
});
