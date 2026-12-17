// Fastest Nested JSON Flattener to Dotted CSV
// Reads a JSON array of objects from stdin, flattens nested plain
// objects with '.'-joined keys, keeps arrays as compact JSON strings,
// emits null/missing fields as empty strings, sorts all unique column
// names lexicographically for the header, preserves input row order,
// and quotes fields per RFC 4180.

import { readFileSync } from "node:fs";

type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

const input: string = readFileSync(0, "utf8");
// Avoid copying a potentially huge input with trim(): JSON.parse skips
// surrounding whitespace itself, and the anchored regex fails fast on
// the first non-whitespace character of a real payload.
const data: JsonValue = /^\s*$/.test(input)
  ? []
  : (JSON.parse(input) as JsonValue);
const records: JsonValue[] = Array.isArray(data) ? data : [data];

const columns = new Set<string>();
const rows: Array<Map<string, string>> = new Array(records.length);

for (let i = 0; i < records.length; i++) {
  const flat = new Map<string, string>();
  rows[i] = flat;
  const root: JsonValue = records[i];
  if (root === null || typeof root !== "object" || Array.isArray(root)) continue;

  // Iterative DFS with an explicit stack: no recursion depth limit and
  // no intermediate key arrays. Each frame carries its dotted prefix.
  const stack: Array<[string, { [key: string]: JsonValue }]> = [["", root]];
  while (stack.length > 0) {
    const frame = stack.pop() as [string, { [key: string]: JsonValue }];
    const prefix: string = frame[0];
    const obj: { [key: string]: JsonValue } = frame[1];
    for (const key of Object.keys(obj)) {
      const value: JsonValue = obj[key];
      const path: string = prefix === "" ? key : prefix + "." + key;
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
        stack.push([path, value]);
      } else {
        columns.add(path);
        flat.set(
          path,
          value === null
            ? ""
            : Array.isArray(value)
              ? JSON.stringify(value)
              : String(value),
        );
      }
    }
  }
}

const header: string[] = Array.from(columns).sort();

function escapeField(field: string): string {
  return field.includes(",") ||
    field.includes('"') ||
    field.includes("\n") ||
    field.includes("\r")
    ? '"' + field.replaceAll('"', '""') + '"'
    : field;
}

const lines: string[] = new Array(rows.length + 1);
lines[0] = header.map(escapeField).join(",");
for (let i = 0; i < rows.length; i++) {
  const flat: Map<string, string> = rows[i];
  const cells: string[] = new Array(header.length);
  for (let j = 0; j < header.length; j++) {
    const v: string | undefined = flat.get(header[j]);
    cells[j] = v === undefined ? "" : escapeField(v);
  }
  lines[i + 1] = cells.join(",");
}

process.stdout.write(lines.join("\n") + "\n");
