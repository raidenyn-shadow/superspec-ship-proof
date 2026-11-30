## Why

Task statuses in the CLI are colored with `picocolors`, which cannot emit 24-bit
color, so the intended green, amber, and gray are approximated and do not match
the design's exact values. Modern terminals support truecolor, and the status is
the primary signal in the tool's output. Switching to a maintained
truecolor-capable library makes `done`, `open`, and unknown statuses render in
the exact #34d399, #fbbf24, and #9ca3af colors while preserving the existing line
layout and `NO_COLOR` behavior.

## What Changes

**Task status color**
- From: `done` uses picocolors' green, `open` uses its yellow, and unknown
  statuses use its dim style (16-color approximations).
- To: `done` uses 24-bit RGB #34d399, `open` uses #fbbf24, and unknown statuses
  use #9ca3af.
- Reason: The design fixes exact truecolor values that picocolors cannot emit.
- Impact: Non-breaking. `formatTask()` keeps its signature and line layout; the
  visual color changes only on terminals that support truecolor.

**Color dependency**
- From: `picocolors` is the only color dependency.
- To: `chalk` 6 is the only color dependency.
- Reason: chalk can emit 24-bit RGB through `chalk.rgb()`, is maintained, and
  honors `FORCE_COLOR`. Because chalk 6 does not read `NO_COLOR`,
  `src/format.js` constructs its instance at level 0 when `NO_COLOR` is present,
  preserving the current behavior.
- Impact: Non-breaking to callers; `package.json` and the lockfile change.

**Tests**
- From: Tests strip ANSI escapes and assert plain text only.
- To: Tests assert the exact RGB escape sequences when color is forced and plain
  text when `NO_COLOR` is set.
- Reason: The color values are the behavior this change adds.
- Impact: Test-only.

## Capabilities

### New Capabilities

- `task-status-formatting`: How `formatTask()` renders a task's status in the
  terminal, including the truecolor values, padding, and `NO_COLOR` behavior.

### Modified Capabilities

- None. No existing capability specs are affected.

## Impact

- `src/format.js`: status style map moves from picocolors to chalk RGB formatters.
- `test/format.test.js`: assertions cover exact escapes and `NO_COLOR`.
- `package.json`, `package-lock.json`: remove `picocolors`, add `chalk`.
- `CHANGELOG.md`: records the change for the pull request.
- No CLI argument, JSON input, or output layout changes.
