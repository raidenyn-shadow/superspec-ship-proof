# Status Color Documentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `## Status colors` section to `README.md` that documents the three 24-bit RGB status colors, `NO_COLOR` suppression, and `COLORTERM` truecolor detection, without changing source or tests.

**Architecture:** One documentation edit at the end of `README.md`. The section is a three-row table followed by one short paragraph covering both environment rules. Verification compares every documented value with `src/format.js`, the existing tests, and the pinned ansis detection map, then runs the project test suite and OpenSpec validation.

**Tech Stack:** Markdown, Node >= 24, `node:test`, ansis 4.5.0, OpenSpec superspec schema.

**Spec:** `openspec/changes/document-status-colors/design.md` and the existing `openspec/specs/task-status-formatting/spec.md`. This change declares `skip_specs: true`.

## Global Constraints

- Do not modify `src/format.js`, `test/`, `package.json`, or `package-lock.json`.
- Do not edit archived change artifacts under `openspec/changes/archive/`.
- Document exactly `done` #34d399 = `rgb(52, 211, 153)`, `open` #fbbf24 = `rgb(251, 191, 36)`, and any other status #9ca3af = `rgb(156, 163, 175)`.
- Document `NO_COLOR` as disabling color when set to a non-empty value.
- Document 24-bit detection as `COLORTERM=truecolor` or `COLORTERM=24bit`.
- Do not document the `--no-color` flag or any other environment variable.
- Leave `tasks.md` uncommitted for the verify step, as the apply receipt requires.

## Review Focus

- The table must show the exact hex and decimal RGB values, so a reader can match the source constants without reading code. Checks: grep `src/format.js` for the three hex values.
- The `NO_COLOR` paragraph must say non-empty, matching `Boolean(process.env.NO_COLOR)`. An empty value keeps color and is not part of the documented rule.
- Both `COLORTERM` values must be named, because ansis maps `24bit` and `truecolor` to level 3.
- The section must not claim any behavior the source lacks, such as a `--no-color` flag or other variables.
- The rest of the README must stay unchanged apart from the new section.

---

### Task 1: Add the README section

**Files:**
- Modify: `README.md` (append after the quick-start code block)

**Interfaces:**
- Consumes: the existing `src/format.js` palette and `NO_COLOR` guard; the existing `task-status-formatting` spec.
- Produces: a user-facing `## Status colors` section; no code interface.

- [ ] **Step 1: Confirm the insertion point**

Run:

```bash
tail -n 12 README.md
```

Expected: the file ends with the `npm install` / `npm test` / `node bin/tasks.js` block followed by one blank line. The new section goes after that block.

- [ ] **Step 2: Append the section**

Add exactly this Markdown after the closing fence of the quick-start block, keeping one blank line between the block and the heading:

```markdown
## Status colors

The CLI renders each task status with a 24-bit RGB foreground color:

| Status | Hex | RGB |
| --- | --- | --- |
| `done` | `#34d399` | `rgb(52, 211, 153)` |
| `open` | `#fbbf24` | `rgb(251, 191, 36)` |
| Any other status | `#9ca3af` | `rgb(156, 163, 175)` |

Set a non-empty `NO_COLOR` to disable color; the status padding and title
still print as plain text. A terminal that advertises 24-bit color with
`COLORTERM=truecolor` or `COLORTERM=24bit` gets truecolor output.
```

Do not change the existing heading, description, commands, or code fence.

- [ ] **Step 3: Verify every claim against the implementation**

Run:

```bash
grep -n "34, 0xd3, 0x99\|0xfb, 0xbf, 0x24\|0x9c, 0xa3, 0xaf\|NO_COLOR" src/format.js
grep -rn "COLORTERM" test/format.detection.test.js
grep -o '"24bit":3,truecolor:3[^}]*' node_modules/ansis/index.cjs
```

Expected:

- `src/format.js` shows the three `ansis.rgb()` calls and `Boolean(process.env.NO_COLOR)`.
- `test/format.detection.test.js` uses `COLORTERM: "24bit"` for the unforced truecolor path.
- ansis prints `"24bit":3,truecolor:3`, confirming both documented values select level 3.

If a value differs, stop and correct the README to match the code rather than changing the code.

- [ ] **Step 4: Run the documentation and repository checks**

Run:

```bash
npm test
openspec validate --all --json
```

Expected: 12 tests pass with 0 failures, and validation reports every item `"valid": true` including the change and the `task-status-formatting` spec.

- [ ] **Step 5: Commit the README only**

```bash
git add README.md
git commit -m "docs: document status colors in README"
```

Expected: one commit containing only `README.md`; `tasks.md` stays modified and uncommitted for verify.

### Task 2: Confirm scope and hand off to verify

**Files:**
- Inspect: `git status --porcelain`, `git show --stat HEAD`

- [ ] **Step 1: Confirm no source or test change**

Run:

```bash
git status --porcelain
git show --stat --oneline HEAD
```

Expected: the commit touches only `README.md`; the only other modified path is `openspec/changes/document-status-colors/tasks.md`, plus the untracked change artifacts created by the workflow.

- [ ] **Step 2: Confirm the section renders as intended**

Run:

```bash
sed -n '/^## Status colors/,$p' README.md
```

Expected: the heading, three-row table, and two paragraphs appear exactly as in Step 2 of Task 1, with no broken table pipes.

- [ ] **Step 3: Hand off to the apply receipt and verify**

Do not create a pull request, archive, or worktree from this task. The top-level apply and finalize steps own those. Write the receipt and run verify as `openspec/schemas/superspec/schema.yaml` says.
