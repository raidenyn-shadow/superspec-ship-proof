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
- `NO_COLOR` must produce plain text when set to a non-empty value, as
  picocolors does today; an empty value keeps color.
- CI installs with `npm ci`, so `package.json` and `package-lock.json` must agree.

## Goals / Non-Goals

**Goals:**

- Render `done` as 24-bit RGB #34d399, `open` as #fbbf24, and every other status
  as #9ca3af.
- Use a maintained color library that emits truecolor.
- Prove the exact escape sequences in tests when color is forced.
- Prove plain output when `NO_COLOR` is set to a non-empty value.
- Leave the CLI's arguments, input format, and line layout unchanged.

**Non-Goals:**

- Changing the status list, the JSON input shape, or the CLI interface.
- Adding configuration for custom colors.
- Replacing chalk's detection beyond two scoped upgrades: honoring `NO_COLOR`
  with picocolors' truthiness and recognizing 24-bit terminals.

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
`NO_COLOR` is set to a non-empty value, and lets chalk detect the level
otherwise. This preserves picocolors' behavior, including `NO_COLOR` winning
over `FORCE_COLOR`.

Picocolors 1.1.1 tests `!!env.NO_COLOR`, so the check must be a truthiness
check, not a property-presence check: `NO_COLOR=""` keeps color. An earlier
draft of this design claimed chalk's presence check matched picocolors; that
claim was wrong and the implementation now uses `Boolean(process.env.NO_COLOR)`.

### Detect 24-bit terminals automatically

Chalk 6's vendored `supports-color` recognizes `COLORTERM=truecolor` but not
`COLORTERM=24bit`. On a 24-bit terminal that reports only the latter, chalk
selects level 2 and the formatters fall back to 256-color approximations, so
`done` renders as `\u001b[38;5;79m` instead of `\u001b[38;2;52;211;153m`.

Node's `process.stdout.getColorDepth()` reads the real terminal depth, so the
module upgrades to level 3 when that value is at least 24 and none of the
explicit overrides apply. It never overrides an explicit choice:

- `NO_COLOR` set to a non-empty value forces level 0, and it short-circuits the
  depth probe: calling `getColorDepth()` while `NO_COLOR` and `FORCE_COLOR` are
  both set makes Node print "The 'NO_COLOR' env is ignored due to the
  'FORCE_COLOR' env being set", a false warning when the formatter is in fact
  honoring `NO_COLOR`.
- `FORCE_COLOR` is respected because `getColorDepth()` returns the depth implied
  by a numeric `FORCE_COLOR` (for example `FORCE_COLOR=1` reports 4, so no
  upgrade happens), and a detected level of 3 short-circuits the condition.
- `--color` / `--no-color` (and their plural forms) are detected in
  `process.argv` and suppress the upgrade, because chalk reads those flags when
  it is constructed. The scan stops at the first `--` terminator, matching
  chalk's vendored `has-flag`: `node bin/tasks.js tasks.json -- --no-color` is
  not an override, so the terminal still gets truecolor.

The upgrade only applies when chalk detected a real color level between 1 and 2,
so a plain non-TTY pipe still gets no color.

### Test through environment isolation

Chalk reads the environment when it is imported, so the tests that control the
environment either spawn a child process or run the CLI in a pseudo-TTY rather
than mutating the parent test process. Node's test runner also runs test files
in separate processes, which keeps the forced-color and `NO_COLOR` cases
isolated:

- `test/format.test.js` deletes `NO_COLOR`, sets `FORCE_COLOR=3`, imports the
  module, and asserts the exact 24-bit escapes for `done`, `open`, and an
  unknown status.
- `test/format.nocolor.test.js` spawns a child process per case with
  `NO_COLOR=1` and `FORCE_COLOR=3`, and asserts plain padded text for all three
  cases, proving `NO_COLOR` wins. It also spawns a child with `NO_COLOR=""` and
  `FORCE_COLOR=3` and asserts the 24-bit escapes, proving the empty value keeps
  color.
- `test/format.detection.test.js` runs the CLI in a util-linux `script`
  pseudo-TTY with `COLORTERM=24bit`, `TERM=xterm-256color`, and no color
  overrides, and asserts the 24-bit escape. The pty env carries only `PATH`,
  `HOME`, and the terminal variables, so `NO_COLOR`, `FORCE_COLOR`, and `CI`
  stay absent and the test isolates detection. The file also covers
  `node bin/tasks.js tasks.json -- --no-color` (a flag after the terminator is
  not an override) and `NO_COLOR=1 FORCE_COLOR=3` (exactly the two plain lines
  with no Node warning). It skips when `script` is unavailable or the platform
  is not Linux.

The parent test process stays free of `NO_COLOR` and `FORCE_COLOR`, so Node's
"both are set" warning never pollutes the test output.

## Risks / Trade-offs

- **Chalk reads env only at import** → Environment-dependent tests spawn a child
  process or a pseudo-TTY, and each test file still runs in its own process.
- **A forced level below 3 downsamples RGB** → The color tests force level 3
  with `FORCE_COLOR=3`, and normal detection still downsamples on terminals that
  cannot show truecolor. The 24-bit upgrade only applies when the terminal
  reports at least 24-bit depth and nothing overrides it.
- **The pty detection test depends on util-linux `script`** → It skips on
  non-Linux platforms and when `script --version` fails, so other environments
  stay green; Linux CI exercises the real detection path.
- **Chalk is larger than picocolors (~56 KB vs a few KB)** → It has zero runtime
  dependencies and runs once per CLI invocation; install size is not a
  meaningful concern here.
- **`NO_COLOR` is not native to chalk** → The explicit level-0 instance keeps
  the existing contract and is covered by a dedicated test, including the empty
  value that picocolors treats as unset.
- **Chalk 6 requires Node >= 22** → The project already requires Node >= 24.

## Migration Plan

No runtime migration is needed: the CLI invocation and input format stay the
same. Replace the dependency in the same commit as the source and tests, run
`npm ci` in CI, and verify the exact colors locally. Rollback is a revert of the
change; no persisted state or external service is involved.

## Open Questions

- None.
