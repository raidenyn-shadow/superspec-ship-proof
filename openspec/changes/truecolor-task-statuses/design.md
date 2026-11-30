## Context

`src/format.js` currently imports `picocolors` and maps `done` to its green,
`open` to its yellow, and every other status to its dim style. picocolors only
emits the basic 16-color ANSI palette, so the intended #34d399, #fbbf24, and
#9ca3af values cannot be represented. The format function is consumed by
`bin/tasks.js`, which prints one task per line from a JSON file.

Constraints:

- Keep `formatTask({ title, status })` and the line layout: status padded to
  five characters, one space, title.
- Do not hand-roll ANSI escape sequences.
- The project is ESM and requires Node >= 24.
- `NO_COLOR` must produce plain text, as picocolors does today.
- CI installs with `npm ci`, so `package.json` and `package-lock.json` must agree.

## Goals / Non-Goals

**Goals:**

- Render `done` as 24-bit RGB #34d399, `open` as #fbbf24, and every other status
  as #9ca3af.
- Use a maintained color library that emits truecolor.
- Prove the exact escape sequences in tests when color is forced.
- Prove plain output when `NO_COLOR` is set.
- Leave the CLI's arguments, input format, and line layout unchanged.

**Non-Goals:**

- Changing the status list, the JSON input shape, or the CLI interface.
- Adding configuration for custom colors.
- Changing how color is detected beyond preserving the existing `NO_COLOR`
  behavior.

## Decisions

### Use chalk 6.0.1 as the color library

Chalk is maintained, ESM, has no runtime dependencies, and exposes
`chalk.rgb(r, g, b)` for 24-bit output. The owner chose it over ansis. The
alternative of approximating with picocolors' 256-color support or hand-rolling
escapes was rejected because it cannot meet the exact color requirement.

### Map the statuses to exact RGB channels

`#34d399` is `rgb(52, 211, 153)`, `#fbbf24` is `rgb(251, 191, 36)`, and
`#9ca3af` is `rgb(156, 163, 175)`. The formatters are stored in the existing
`STATUS_STYLE` map, with a separate default for every other status. The lookup
uses `Object.hasOwn` so a prototype key such as `constructor` also receives the
gray default rather than resolving to an inherited value.

### Keep the public shape and layout

`formatTask` keeps its destructured object parameter and return type. The style
is applied to `status.padEnd(5)`, then the result is joined to the title with a
single space, exactly as today.

### Handle NO_COLOR explicitly

Chalk 6's vendored `supports-color` handles `FORCE_COLOR` but does not read
`NO_COLOR`. The module constructs its own `Chalk` instance with `level: 0` when
`NO_COLOR` is present in `process.env`, and lets chalk detect the level
otherwise. This preserves picocolors' behavior, including `NO_COLOR` winning
over `FORCE_COLOR`. The check is a property-presence check, matching picocolors.

### Test through environment isolation

Chalk reads the environment when it is imported, so each test file sets its
environment before dynamically importing `src/format.js`. Node's test runner
runs test files in separate processes, which keeps the forced-color and
`NO_COLOR` cases isolated:

- `test/format.test.js` deletes `NO_COLOR`, sets `FORCE_COLOR=3`, imports the
  module, and asserts the exact 24-bit escapes for `done`, `open`, and an
  unknown status.
- `test/format.nocolor.test.js` sets both `NO_COLOR=1` and `FORCE_COLOR=3`,
  imports the module, and asserts plain padded text for all three cases,
  proving `NO_COLOR` wins.

## Risks / Trade-offs

- **Chalk reads env only at import** → Tests set the environment before the
  dynamic import and rely on per-file process isolation.
- **A forced level below 3 downsamples RGB** → The color tests force level 3
  with `FORCE_COLOR=3`, and normal detection still downsamples on terminals that
  cannot show truecolor.
- **Chalk is larger than picocolors (~56 KB vs a few KB)** → It has zero runtime
  dependencies and runs once per CLI invocation; install size is not a
  meaningful concern here.
- **`NO_COLOR` is not native to chalk** → The explicit level-0 instance keeps
  the existing contract and is covered by a dedicated test.
- **Chalk 6 requires Node >= 22** → The project already requires Node >= 24.

## Migration Plan

No runtime migration is needed: the CLI invocation and input format stay the
same. Replace the dependency in the same commit as the source and tests, run
`npm ci` in CI, and verify the exact colors locally. Rollback is a revert of the
change; no persisted state or external service is involved.

## Open Questions

- None.
