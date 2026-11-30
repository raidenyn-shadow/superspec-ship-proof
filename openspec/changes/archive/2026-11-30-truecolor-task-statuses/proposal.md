## Why

The task CLI currently colors statuses with `picocolors`, which can only emit 16-color SGR
codes. The approved design calls for precise 24-bit RGB status colors, so the palette is
rendered consistently on truecolor terminals instead of being approximated by the nearest
ANSI color. `picocolors` cannot produce those sequences, so it must be replaced rather than
wrapped.

## What Changes

**Task status coloring**
- From: `picocolors` green for `done`, yellow for `open`, dim for any other status.
- To: 24-bit RGB `#34d399` for `done`, `#fbbf24` for `open`, and `#9ca3af` for any other
  status.
- Reason: the approved design requires truecolor output.
- Impact: non-breaking for the CLI surface; the function signature and line layout stay
  the same.

**Color dependency**
- From: `picocolors` `^1.1.1`.
- To: Chalk `^6.0.1`, a maintained ESM color library that can emit truecolor and handles
  `FORCE_COLOR`/TTY detection; `format.js` handles `NO_COLOR` explicitly because Chalk
  6.0.1 does not, with `NO_COLOR` winning over `FORCE_COLOR`.
- Reason: `picocolors` cannot emit 24-bit color; hand-rolled ANSI is not allowed.
- Impact: one dependency swap; no other runtime behavior changes.

**Tests**
- From: tests strip ANSI escapes and compare plain text.
- To: tests force color and assert the exact RGB escape sequences, set `NO_COLOR` and assert
  plain text, and assert that `NO_COLOR` overrides a forced color level.
- Reason: the color output is now part of the contract.

## Capabilities

### New Capabilities

- `task-status-colors`: how task statuses are colored in formatted task lines, including
  the RGB palette, the line layout, and color-environment behavior.

### Modified Capabilities

None. `openspec/specs/` has no existing capabilities.

## Impact

- `src/format.js`: status style table and Chalk usage.
- `test/format.test.js`: truecolor and `NO_COLOR` assertions.
- `package.json` and `package-lock.json`: remove `picocolors`, add `chalk`.
- `bin/tasks.js` and the CLI output layout are unchanged.
