#!/usr/bin/env node
// PreToolUse hook (Edit|Write): if an edit to data/books.json or data/merch.json
// would remove an entry, remove a field from an entry, or change a field's value,
// ask the user before it goes ahead. Adding entries or fields, filling in a null
// value and reordering entries go ahead without asking.
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

const WATCHED = ["data/books.json", "data/merch.json"];

const input = JSON.parse(readFileSync(0, "utf8"));
const { tool_name, tool_input = {}, cwd = process.cwd() } = input;
const filePath = tool_input.file_path ? resolve(cwd, tool_input.file_path) : "";
const watched = WATCHED.find((p) => filePath === resolve(cwd, p));
if (!watched || !existsSync(filePath)) process.exit(0);

const before = readFileSync(filePath, "utf8");
let after;
if (tool_name === "Write") {
  after = tool_input.content ?? "";
} else if (tool_name === "Edit") {
  const { old_string = "", new_string = "", replace_all } = tool_input;
  if (!old_string || !before.includes(old_string)) process.exit(0); // Edit will fail on its own
  after = replace_all
    ? before.split(old_string).join(new_string)
    : before.replace(old_string, () => new_string);
} else {
  process.exit(0);
}

const parse = (text) => {
  try {
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
};
const oldEntries = parse(before);
const newEntries = parse(after);
if (!oldEntries || !newEntries) process.exit(0); // invalid JSON is the catalogue check's job

// Merchandise has a permanent id; books are matched by title.
const label = (e) => String(e?.id ?? e?.title ?? JSON.stringify(e).slice(0, 40));
const show = (v) => {
  const s = JSON.stringify(v);
  return s.length > 60 ? `${s.slice(0, 57)}...` : s;
};

const newByLabel = new Map(newEntries.map((e) => [label(e), e]));
const problems = [];

const gone = oldEntries.map(label).filter((l) => !newByLabel.has(l));
if (gone.length) {
  problems.push(
    `Removes or renames ${gone.length === 1 ? "an entry" : `${gone.length} entries`}: ${gone.join(", ")}`,
  );
}

for (const oldEntry of oldEntries) {
  const newEntry = newByLabel.get(label(oldEntry));
  if (!newEntry || typeof oldEntry !== "object" || typeof newEntry !== "object") continue;
  for (const [key, oldValue] of Object.entries(oldEntry)) {
    if (!(key in newEntry)) {
      problems.push(`${label(oldEntry)}: removes ${key} (was ${show(oldValue)})`);
    } else if (oldValue !== null && !isDeepStrictEqual(oldValue, newEntry[key])) {
      problems.push(
        `${label(oldEntry)}: changes ${key} from ${show(oldValue)} to ${show(newEntry[key])}`,
      );
    }
  }
}

if (!problems.length) process.exit(0);

console.log(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "ask",
      permissionDecisionReason: `This edit to ${watched} ${problems.length === 1 ? "has a change" : `has ${problems.length} changes`} to check. ${problems.join("; ")}. Allow it?`,
    },
  }),
);
