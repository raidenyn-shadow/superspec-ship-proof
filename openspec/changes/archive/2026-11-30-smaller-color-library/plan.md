# Smaller Color Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace chalk 6.0.1 with ansis 4.5.0 while preserving `formatTask()`'s exact truecolor output, five-character layout, and `NO_COLOR` behavior.

**Architecture:** `src/format.js` owns one `Ansis` instance and the existing status-to-formatter map. The instance is level 0 when `NO_COLOR` is truthy; otherwise ansis detects `COLORTERM` and color flags itself. Tests keep their child-process and pseudo-TTY environment isolation.

**Tech Stack:** Node >= 24, ESM, ansis 4.5.0, `node:test`.

**Spec:** `openspec/specs/task-status-formatting/spec.md` (existing behavior), with this change's `proposal.md` and `design.md`. There are no delta specs because `.openspec.yaml` declares `skip_specs: true`.

## Global Constraints

- Keep `formatTask({ title, status })` and its return type unchanged.
- Keep the layout: `status.padEnd(5)`, one space, title. Do not truncate longer statuses.
- Exact colors: `done` #34d399 = `rgb(52, 211, 153)`, `open` #fbbf24 = `rgb(251, 191, 36)`, every other status #9ca3af = `rgb(156, 163, 175)`.
- Do not hand-roll ANSI escape sequences; use ansis.
- `NO_COLOR` is a truthiness check: a non-empty value disables color even with `FORCE_COLOR`, and an empty value keeps color.
- Do not edit `CHANGELOG.md` in apply: its line needs the pull request number, which finalize adds after the PR exists.
- Do not edit archived change artifacts under `openspec/changes/archive/`; they are history.
- Do not create a worktree, PR, archive, or run `finishing-a-development-branch`; the top-level apply and finalize steps own those.
- The project is ESM and requires Node >= 24; CI runs `npm ci`, `npm test`, and the changelog check.

## Review Focus

- A status outside `done` and `open`, including a status longer than five characters and an inherited name such as `constructor`, must render in full with the gray default. Tests: `test/format.test.js`.
- A non-empty `NO_COLOR` must beat `FORCE_COLOR`, while an empty `NO_COLOR` must keep color. Tests: `test/format.nocolor.test.js` and the pseudo-TTY case.
- Forced truecolor must emit the exact `\u001b[38;2;...m` opening escape and `\u001b[39m` reset before the separator, with no 256-color downsampling. Tests: `test/format.test.js`.
- An unforced 24-bit terminal with `COLORTERM=24bit` must render truecolor. Test: `test/format.detection.test.js`.
- The CLI with `--no-color` must print plain text and still read `tasks.json`. Test: updated case in `test/format.detection.test.js`.

---

### Task 1: Replace chalk with ansis

**Files:**
- Modify: `package.json`, `package-lock.json` (dependency swap)
- Modify: `src/format.js`
- Modify: `test/format.detection.test.js`

**Interfaces:**
- Consumes: `formatTask({ title, status }): string` from the existing module.
- Produces: the same signature and output; `STATUS_STYLE` remains an internal map.

- [ ] **Step 1: Remove chalk and verify the red test**

Run:

```bash
npm uninstall chalk
npm test
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `chalk` imported from `src/format.js`.

- [ ] **Step 2: Add ansis**

Run:

```bash
npm install ansis@4.5.0
```

Expected: `package.json` lists `"ansis": "^4.5.0"` and no `chalk`; the lockfile has ansis and no chalk.

- [ ] **Step 3: Rewrite `src/format.js`**

Replace the file with:

```js
import { Ansis } from "ansis";

// ansis treats NO_COLOR as truthy, so an empty value keeps color. It also lets
// FORCE_COLOR win over NO_COLOR, so an explicit level-0 instance preserves the
// current contract that NO_COLOR wins.
const noColor = Boolean(process.env.NO_COLOR);
const ansis = new Ansis(noColor ? 0 : undefined);

const STATUS_STYLE = {
  done: ansis.rgb(0x34, 0xd3, 0x99),
  open: ansis.rgb(0xfb, 0xbf, 0x24),
};

const DEFAULT_STYLE = ansis.rgb(0x9c, 0xa3, 0xaf);

export function formatTask({ title, status }) {
  const style = Object.hasOwn(STATUS_STYLE, status) ? STATUS_STYLE[status] : DEFAULT_STYLE;
  return `${style(status.padEnd(5))} ${title}`;
}
```

- [ ] **Step 4: Update the detection test for ansis**

In `test/format.detection.test.js`, replace the comment block:

```js
// Chalk's vendored supports-color recognizes COLORTERM=truecolor but not
// COLORTERM=24bit. These tests run the CLI in an unforced pseudo-TTY so the
// automatic detection path is exercised. util-linux `script` provides the TTY.
```

with:

```js
// ansis recognizes COLORTERM=24bit directly. These tests run the CLI in an
// unforced pseudo-TTY so the automatic detection path is exercised. util-linux
// `script` provides the TTY.
```

Replace the test:

```js
test("a color flag after -- does not count as an override", { skip }, () => {
  const output = runInPty(`${quote(process.execPath)} bin/tasks.js tasks.json -- --no-color`);
  assert.ok(
    output.includes(truecolorDone),
    `expected truecolor output, got ${JSON.stringify(output)}`,
  );
});
```

with:

```js
test("a no-color flag disables color", { skip }, () => {
  const output = runInPty(`${quote(process.execPath)} bin/tasks.js tasks.json --no-color`);
  assert.equal(output, plainOutput);
});
```

- [ ] **Step 5: Run the full suite**

Run:

```bash
npm test
```

Expected: PASS, 12 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json src/format.js test/format.detection.test.js
git commit -m "refactor: replace chalk with ansis"
```

---

### Task 2: Verify the contract and finish apply

**Files:**
- No source changes. This task verifies the result and leaves `tasks.md` checked.

**Interfaces:**
- Consumes: the completed `formatTask()` and the test suite from Task 1.

- [ ] **Step 1: Reinstall from the lockfile and run the suite**

Run:

```bash
npm ci
npm test
```

Expected: PASS, 12 tests, 0 failures, no warnings.

- [ ] **Step 2: Check forced truecolor**

Run:

```bash
FORCE_COLOR=3 node bin/tasks.js | cat -v
```

Expected:

```text
^[[38;2;52;211;153mdone ^[[39m write the proof
^[[38;2;251;191;36mopen ^[[39m ship the proof
```

Each status is padded to five characters, and the reset comes before the separator space.

- [ ] **Step 3: Check NO_COLOR and empty NO_COLOR**

Run:

```bash
NO_COLOR=1 FORCE_COLOR=3 node bin/tasks.js
NO_COLOR= FORCE_COLOR=3 node bin/tasks.js | cat -v
```

Expected: the first command prints exactly:

```text
done  write the proof
open  ship the proof
```

The second prints the two truecolor lines from Step 2.

- [ ] **Step 4: Confirm no current file names chalk**

Run:

```bash
grep -rn "chalk" src test README.md CHANGELOG.md package.json package-lock.json || true
```

Expected: no output. Archived change artifacts under `openspec/changes/archive/` are history and are not checked.

- [ ] **Step 5: Tick the tasks and validate OpenSpec**

Tick every `- [ ]` in `openspec/changes/smaller-color-library/tasks.md` to `- [x]`, then run:

```bash
openspec validate --all --json
```

Expected: every item reports `"valid": true` (the change and the existing spec).

- [ ] **Step 6: Report completion to the controller**

Leave `tasks.md` uncommitted. Do not write `apply.md` or `verify.md`: the controller writes the receipt, runs verify, and commits the receipt, verify report, and tasks. Report the commit, test counts, CLI results, and any deviation.

---

## Finalize notes (not apply tasks)

- Add a `CHANGELOG.md` line under `## Unreleased` naming ansis with the pull request number, e.g. ``- Use `ansis` for 24-bit task status colors. (#N)``, after the draft PR exists.
- The pull request title is `refactor: replace chalk with ansis` (Conventional Commits).
- Leave the archived `truecolor-task-statuses` artifacts as the historical record of the chalk implementation.
