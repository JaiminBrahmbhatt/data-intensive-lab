export type FieldChange =
  | { type: "add"; hasDefault: boolean }
  | { type: "remove"; wasRequired: boolean }
  | { type: "rename" };

export type Encoding = "json-untagged" | "tagged-fields" | "schema-resolved";

export function isBackwardCompatible(change: FieldChange, encoding: Encoding): boolean {
  if (encoding === "json-untagged") {
    return change.type === "add";
  }
  if (encoding === "tagged-fields") {
    if (change.type === "add") return true;
    if (change.type === "remove") return !change.wasRequired;
    return false;
  }
  // schema-resolved (Avro-style)
  if (change.type === "add") return change.hasDefault;
  if (change.type === "remove") return true;
  return false;
}
