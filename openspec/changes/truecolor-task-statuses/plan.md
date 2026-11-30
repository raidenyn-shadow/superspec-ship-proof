# Truecolor Task Statuses Implementation Plan

> **Post-review note:** the final review corrected two behaviors: `NO_COLOR` uses
> picocolors' truthiness (an empty value keeps color) and automatic detection
> upgrades to truecolor on 24-bit terminals that report `COLORTERM=24bit`. See
> `design.md` for both; this plan is kept as written.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace picocolors with chalk and render `formatTask()` statuses in the exact 24-bit colors #34d399, #fbbf24, and #9ca3af while preserving the existing line layout and `NO_COLOR` behavior.

**Architecture:** `src/format.js` owns one chalk instance and a status-to-formatter map. Two focused test files exercise the forced-truecolor path and the `NO_COLOR` path in separate processes, because chalk reads the environment when it is imported.

**Tech Stack:** Node >= 24, ESM, chalk 6.0.1, `node:test`.

**Spec:** `openspec/changes/truecolor-task-statuses/specs/task-status-formatting/spec.md`

## Global Constraints

- Keep `formatTask({ title, status })` and its return type unchanged.
- Keep the layout: `status.padEnd(5)`, one space, title. Do not truncate longer statuses.
- Exact colors: `done` #34d399 = `rgb(52, 211, 153)`, `open` #fbbf24 = `rgb(251, 191, 36)`, every other status #9ca3af = `rgb(156, 163, 175)`.
- Do not hand-roll ANSI escape sequences; use chalk.
- `NO_COLOR` is a property-presence check and must win over `FORCE_COLOR`.
- The project is ESM and requires Node >= 24; CI runs `npm ci` and `npm test`.
- Do not edit `CHANGELOG.md` yet: its line needs the pull request number, which the finalize step adds after the PR exists.
- Do not create a worktree, PR, archive, or run `finishing-a-development-branch`; the top-level apply and finalize steps own those.

## Review Focus

- A status longer than five characters, such as `blocked`, must render in full with the gray default and must not be truncated.
- A status named like an inherited property, such as `constructor`, must render in gray rather than resolving to `Object.prototype.constructor`.
- `NO_COLOR` must produce plain text even when `FORCE_COLOR=3` is also set.
- The ANSI reset must close the padded status before the separator space, so the title stays uncolored.
- Any status outside `done` and `open`, not just the two named examples, must use #9ca3af.

---

### Task 1: Truecolor status rendering

**Files:**
- Modify: `package.json`, `package-lock.json` (dependency swap)
- Modify: `src/format.js`
- Modify: `test/format.test.js`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `formatTask({ title, status }): string`, unchanged; `STATUS_STYLE` remains an internal map.

- [ ] **Step 1: Add chalk without removing picocolors yet**

Run: `npm install chalk@6.0.1`
Expected: `package.json` lists both `chalk` and `picocolors`; the lockfile is updated.

- [ ] **Step 2: Rewrite the forced-color tests (they must fail first)**

Replace `test/format.test.js` with:

```js
import assert from "node:assert/strict";
import test from "node:test";

process.env.FORCE_COLOR = "3";
delete process.env.NO_COLOR;

const { formatTask } = await import("../src/format.js");

test("a done task", () => {
  assert.equal(
    formatTask({ title: "write the proof", status: "done" }),
    "\u001b[38;2;52;211;153mdone \u001b[39m write the proof",
  );
});

test("an open task", () => {
  assert.equal(
    formatTask({ title: "ship the proof", status: "open" }),
    "\u001b[38;2;251;191;36mopen \u001b[39m ship the proof",
  );
});

test("another status", () => {
  assert.equal(
    formatTask({ title: "wait for review", status: "idle" }),
    "\u001b[38;2;156;163;175midle \u001b[39m wait for review",
  );
});

test("a status longer than five characters", () => {
  assert.equal(
    formatTask({ title: "block the release", status: "blocked" }),
    "\u001b[38;2;156;163;175mblocked\u001b[39m block the release",
  );
});

test("a status named like an inherited property", () => {
  assert.equal(
    formatTask({ title: "explain the fallback", status: "constructor" }),
    "\u001b[38;2;156;163;175mconstructor\u001b[39m explain the fallback",
  );
});
```

- [ ] **Step 3: Run the new tests to verify they fail**

Run: `node --test test/format.test.js`
Expected: FAIL. The current picocolors output uses 16-color escapes such as `\u001b[32m`, so the exact RGB assertions do not match.

- [ ] **Step 4: Implement the chalk formatters**

Replace `src/format.js` with:

```js
import { Chalk } from "chalk";

const chalk = new Chalk();

const STATUS_STYLE = {
  done: chalk.rgb(0x34, 0xd3, 0x99),
  open: chalk.rgb(0xfb, 0xbf, 0x24),
};

const DEFAULT_STYLE = chalk.rgb(0x9c, 0xa3, 0xaf);

export function formatTask({ title, status }) {
  const style = Object.hasOwn(STATUS_STYLE, status) ? STATUS_STYLE[status] : DEFAULT_STYLE;
  return `${style(status.padEnd(5))} ${title}`;
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --test test/format.test.js`
Expected: PASS, all five tests.

- [ ] **Step 6: Remove picocolors**

Run: `npm uninstall picocolors`
Expected: `package.json` lists only `chalk` under dependencies.

- [ ] **Step 7: Re-run the tests**

Run: `node --test test/format.test.js`
Expected: PASS, all five tests, with no module resolution error.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json src/format.js test/format.test.js
git commit -m "feat: render task statuses in truecolor"
```

---

### Task 2: Preserve NO_COLOR behavior

**Files:**
- Create: `test/format.nocolor.test.js`
- Modify: `src/format.js`

**Interfaces:**
- Consumes: `formatTask({ title, status }): string` from Task 1.
- Produces: the same signature, with color disabled when `NO_COLOR` is present.

- [ ] **Step 1: Write the failing NO_COLOR tests**

Create `test/format.nocolor.test.js` with:

```js
import assert from "node:assert/strict";
import test from "node:test";

process.env.NO_COLOR = "1";
process.env.FORCE_COLOR = "3";

const { formatTask } = await import("../src/format.js");

test("NO_COLOR renders a done task without color", () => {
  assert.equal(formatTask({ title: "write the proof", status: "done" }), "done  write the proof");
});

test("NO_COLOR renders an open task without color", () => {
  assert.equal(formatTask({ title: "ship the proof", status: "open" }), "open  ship the proof");
});

test("NO_COLOR renders another status without color", () => {
  assert.equal(formatTask({ title: "wait for review", status: "idle" }), "idle  wait for review");
});
```

- [ ] **Step 2: Run the new tests to verify they fail**

Run: `node --test test/format.nocolor.test.js`
Expected: FAIL. Chalk sees `FORCE_COLOR=3`, so it emits RGB escapes; the plain-text assertions do not match.

- [ ] **Step 3: Build the chalk instance with the NO_COLOR level**

Change only the chalk construction in `src/format.js`:

```js
const chalk = new Chalk({
  level: "NO_COLOR" in process.env ? 0 : undefined,
});
```

- [ ] **Step 4: Run the NO_COLOR tests to verify they pass**

Run: `node --test test/format.nocolor.test.js`
Expected: PASS, all three tests.

- [ ] **Step 5: Run the whole suite**

Run: `npm test`
Expected: PASS, all test files and tests. The forced-color and `NO_COLOR` files run in separate processes, so their environments do not leak into each other.

- [ ] **Step 6: Commit**

```bash
git add src/format.js test/format.nocolor.test.js
git commit -m "fix: honor NO_COLOR in task statuses"
```

---

### Task 3: Validate the CLI and finish apply

**Files:**
- No source changes. This task verifies the result and leaves `tasks.md` checked.

**Interfaces:**
- Consumes: the completed `formatTask()` and both test files.

- [ ] **Step 1: Run the full suite**

Run: `npm test`
Expected: PASS, every test.

- [ ] **Step 2: Check the CLI with truecolor forced**

Run: `FORCE_COLOR=3 node bin/tasks.js`
Expected: two lines, a green `done ` and an amber `open `, each closed with `\u001b[39m` before the separator space; the titles are plain.

- [ ] **Step 3: Check the CLI with NO_COLOR**

Run: `NO_COLOR=1 FORCE_COLOR=3 node bin/tasks.js`
Expected: the same two lines with no escape sequences.

- [ ] **Step 4: Validate the OpenSpec change**

Run: `openspec validate --all --json`
Expected: every item reports `"valid": true`.

- [ ] **Step 5: Tick the tasks and check the tree**

Update `openspec/changes/truecolor-task-statuses/tasks.md` so every completed checkbox is `- [x]`. Run:

```bash
git status --porcelain
```

Expected: only `openspec/changes/truecolor-task-statuses/tasks.md` is modified; the source and test changes are already committed.

- [ ] **Step 6: Report completion to the orchestrator**

Do not commit `tasks.md` here: the receipt and verify step owns that commit. Report the commits, test results, and the CLI output, then stop.
