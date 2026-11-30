# Truecolor Task Statuses Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `picocolors` with Chalk and render task statuses in 24-bit RGB while keeping `formatTask()`'s signature and line layout unchanged.

**Architecture:** `src/format.js` keeps a status-to-style table, but each entry becomes a `chalk.rgb()` style. The status is still padded to five characters before styling, then a space and the title follow. `format.js` checks `NO_COLOR` explicitly and falls back to an identity style, because Chalk 6.0.1 does not; when `NO_COLOR` is absent, Chalk decides the color level. Tests spawn Node child processes with `FORCE_COLOR=3`, `NO_COLOR=1`, and both together so the real environment behavior is exercised and the precedence is proven.

**Tech Stack:** Node >=24, ESM, `node:test`, `node:assert/strict`, Chalk 6.

**Spec:** `openspec/changes/truecolor-task-statuses/specs/task-status-colors/spec.md`

## Global Constraints

- Node engine is `>=24`; the package is ESM (`"type": "module"`).
- Palette: `done` `#34d399` (52, 211, 153), `open` `#fbbf24` (251, 191, 36), any other status `#9ca3af` (156, 163, 175).
- Keep the `formatTask({ title, status })` signature and the `${status.padEnd(5)} ${title}` layout.
- Do not hand-roll ANSI escape sequences; use Chalk.
- `NO_COLOR` takes precedence over `FORCE_COLOR`; `format.js` must handle `NO_COLOR` explicitly because Chalk 6.0.1 does not.
- Tests must assert the exact RGB escapes when color is forced, plain text when `NO_COLOR` is set, and plain text when both are set.
- Use Conventional Commits for every commit.

## Review Focus

1. **Unknown status** — anything that is not `done` or `open` must get `#9ca3af`, not Chalk's default dim or a 16-color fallback.
2. **`NO_COLOR` set** — the output must contain no ANSI escapes at all, including the reset sequence, even when `FORCE_COLOR` is also set.
3. **Status longer than five characters** — it must not be truncated, and it still gets the fallback color.
4. **Reset placement** — padding spaces must stay inside the color span and the reset must come before the separator space, or the visible line changes.
5. **Forced color without a TTY** — `FORCE_COLOR=3` must produce truecolor even when stdout is a pipe, which is exactly how the tests run.

---

## Task 1: Add Chalk

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: nothing.
- Produces: the `chalk` package installed at `^6.0.1`, importable as `import chalk from "chalk"`.

- [ ] **Step 1: Add Chalk without removing `picocolors` yet**

Run:

```bash
npm install chalk@^6.0.1
```

Expected: `package.json` lists `"chalk": "^6.0.1"` and still lists `picocolors`; `package-lock.json` includes Chalk.

- [ ] **Step 2: Confirm Chalk is importable**

Run:

```bash
FORCE_COLOR=3 node --input-type=module -e 'import chalk from "chalk"; process.stdout.write(chalk.rgb(52, 211, 153)("done "))'
```

Expected: the output contains `\u001b[38;2;52;211;153mdone \u001b[39m`.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "build: add chalk"
```

---

## Task 2: Render statuses in truecolor with tests

**Files:**
- Modify: `src/format.js`
- Modify: `test/format.test.js`

**Interfaces:**
- Consumes: `chalk` from Task 1.
- Produces: `formatTask({ title, status })` returning the padded, RGB-colored status, a space, and the title.

- [ ] **Step 1: Write the failing tests**

Replace `test/format.test.js` with:

```js
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";

const formatUrl = new URL("../src/format.js", import.meta.url).href;

function render(task, env) {
  const source = `import { formatTask } from ${JSON.stringify(formatUrl)}; process.stdout.write(formatTask(${JSON.stringify(task)}));`;
  return execFileSync(process.execPath, ["--input-type=module", "-e", source], {
    encoding: "utf8",
    env,
  });
}

function withColor(overrides = {}) {
  const env = { ...process.env };
  delete env.NO_COLOR;
  delete env.FORCE_COLOR;
  return { ...env, ...overrides };
}

const cases = [
  ["done", { title: "write the proof", status: "done" }, "\u001b[38;2;52;211;153mdone \u001b[39m write the proof", "done  write the proof"],
  ["open", { title: "ship the proof", status: "open" }, "\u001b[38;2;251;191;36mopen \u001b[39m ship the proof", "open  ship the proof"],
  ["other", { title: "review the proof", status: "new" }, "\u001b[38;2;156;163;175mnew  \u001b[39m review the proof", "new   review the proof"],
];

for (const [name, task, colored, plain] of cases) {
  test(`${name} status uses its RGB color when forced`, () => {
    assert.equal(render(task, withColor({ FORCE_COLOR: "3" })), colored);
  });

  test(`${name} status is plain when NO_COLOR is set`, () => {
    assert.equal(render(task, withColor({ NO_COLOR: "1" })), plain);
  });
}

test("a status longer than five characters is not truncated", () => {
  assert.equal(
    render({ title: "fix it", status: "blocked" }, withColor({ FORCE_COLOR: "3" })),
    "\u001b[38;2;156;163;175mblocked\u001b[39m fix it",
  );
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```bash
npm test
```

Expected: the six new RGB/plain cases fail because the current `picocolors` output uses 16-color codes. A failing verify-gate notice at this point is expected; continue to Step 3.

- [ ] **Step 3: Implement the Chalk renderer**

Replace `src/format.js` with:

```js
import chalk from "chalk";

const STATUS_STYLE = {
  done: chalk.rgb(52, 211, 153),
  open: chalk.rgb(251, 191, 36),
};

const FALLBACK_STYLE = chalk.rgb(156, 163, 175);

export function formatTask({ title, status }) {
  const style = STATUS_STYLE[status] ?? FALLBACK_STYLE;
  return `${style(status.padEnd(5))} ${title}`;
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```bash
npm test
```

Expected: every test passes.

- [ ] **Step 5: Commit**

```bash
git add src/format.js test/format.test.js
git commit -m "feat: render task statuses in truecolor"
```

---

## Task 3: Remove `picocolors` and validate the CLI

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: the Chalk renderer from Task 2.
- Produces: a dependency set with Chalk only, and a verified CLI baseline.

- [ ] **Step 1: Remove `picocolors`**

Run:

```bash
npm uninstall picocolors
```

Expected: `package.json` and `package-lock.json` no longer contain `picocolors`.

- [ ] **Step 2: Run the full test suite**

Run:

```bash
npm test
```

Expected: every test passes.

- [ ] **Step 3: Check both CLI color environments**

Run:

```bash
FORCE_COLOR=3 node bin/tasks.js
```

Expected: each status is wrapped in its `\u001b[38;2;...m` sequence and the visible layout is unchanged.

Run:

```bash
NO_COLOR=1 node bin/tasks.js
```

Expected:

```text
done  write the proof
open  ship the proof
```

- [ ] **Step 4: Confirm the worktree is clean and commit**

Run:

```bash
git status --porcelain
```

Expected: only `package.json` and `package-lock.json` are modified.

```bash
git add package.json package-lock.json
git commit -m "build: remove picocolors"
```

---

## Task 4: Honor `NO_COLOR` over forced color (final-review fix)

**Files:**
- Modify: `src/format.js`
- Modify: `test/format.test.js`
- Modify: `openspec/changes/truecolor-task-statuses/specs/task-status-colors/spec.md`
- Modify: `openspec/changes/truecolor-task-statuses/design.md`
- Modify: `openspec/changes/truecolor-task-statuses/brainstorm.md`
- Modify: `openspec/changes/truecolor-task-statuses/plan.md`
- Modify: `openspec/changes/truecolor-task-statuses/tasks.md`

**Interfaces:**
- Consumes: `formatTask({ title, status })` from Task 2.
- Produces: the same signature and layout, with status styling disabled whenever `NO_COLOR` is present.

- [ ] **Step 1: Reproduce the bug in a pseudo-TTY**

```bash
script -qec 'NO_COLOR=1 FORCE_COLOR=3 node bin/tasks.js' /dev/null | cat -v
```

Expected (before the fix): RGB escapes despite `NO_COLOR=1`, because Chalk 6.0.1 ignores it.

- [ ] **Step 2: Add the failing precedence tests**

In `test/format.test.js`, assert inside the status loop that
`withColor({ NO_COLOR: "1", FORCE_COLOR: "3" })` yields the plain line.

- [ ] **Step 3: Implement explicit `NO_COLOR` handling**

```js
import process from "node:process";

const NO_COLOR = "NO_COLOR" in process.env;
const IDENTITY_STYLE = (text) => text;

const style = NO_COLOR ? IDENTITY_STYLE : (STATUS_STYLE.get(status) ?? FALLBACK_STYLE);
```

- [ ] **Step 4: Verify and update artifacts**

Run `npm test` and the pty command from Step 1; the output must be plain with no escapes.
Update the spec, design, brainstorm, plan and tasks to record the explicit handling and
that `NO_COLOR` wins over `FORCE_COLOR`.

- [ ] **Step 5: Commit**

```bash
git add src/format.js test/format.test.js openspec/changes/truecolor-task-statuses
git commit -m "fix: honor NO_COLOR over forced color"
```

---

After the last task, write `apply.md` and run verify as the `apply:` block of `openspec/schemas/superspec/schema.yaml` says.
