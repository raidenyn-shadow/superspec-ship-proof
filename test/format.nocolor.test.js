import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

// The parent test process must stay free of NO_COLOR and FORCE_COLOR: Node
// prints a warning when both are set, and the test output must stay pristine.
// Each case therefore formats a task in a child process that has both set.
const repoRoot = fileURLToPath(new URL("../", import.meta.url));

function formatInChild(task, overrides = {}) {
  return execFileSync(
    process.execPath,
    [
      "--no-warnings",
      "--input-type=module",
      "-e",
      'import { formatTask } from "./src/format.js"; process.stdout.write(formatTask(JSON.parse(process.argv[1])))',
      JSON.stringify(task),
    ],
    {
      cwd: repoRoot,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "3", ...overrides },
    },
  );
}

test("NO_COLOR renders a done task without color", () => {
  assert.equal(
    formatInChild({ title: "write the proof", status: "done" }),
    "done  write the proof",
  );
});

test("NO_COLOR renders an open task without color", () => {
  assert.equal(
    formatInChild({ title: "ship the proof", status: "open" }),
    "open  ship the proof",
  );
});

test("NO_COLOR renders another status without color", () => {
  assert.equal(
    formatInChild({ title: "wait for review", status: "idle" }),
    "idle  wait for review",
  );
});

test("an empty NO_COLOR keeps color", () => {
  assert.equal(
    formatInChild(
      { title: "write the proof", status: "done" },
      { NO_COLOR: "", FORCE_COLOR: "3" },
    ),
    "\u001b[38;2;52;211;153mdone \u001b[39m write the proof",
  );
});
