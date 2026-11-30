## Context

`src/format.js` imports `chalk` and builds one `Chalk` instance. The module
carries three chalk-specific workarounds: an explicit `NO_COLOR` level-0
instance, a `process.stdout.getColorDepth()` upgrade for terminals that report
`COLORTERM=24bit`, and a `process.argv` scan that stops at `--` to match
chalk's flag parser. `formatTask({ title, status })` pads the status to five
characters, styles it, and joins it to the title with one space. The CLI in
`bin/tasks.js` reads a JSON task list and prints one formatted line per task.

The approved change replaces chalk with a smaller maintained truecolor
library. The owner selected ansis 4.5.0 after the decision policy's dependency
ask. The output contract does not change: `done` is #34d399, `open` is
#fbbf24, every other status is #9ca3af, the layout is unchanged, and
`NO_COLOR` keeps its current truthiness semantics. The project is ESM, requires
Node >= 24, and CI runs `npm ci`, `npm test`, and a changelog check.

## Goals / Non-Goals

**Goals:**

- Replace chalk 6.0.1 with ansis 4.5.0 in `package.json` and the lockfile.
- Keep `formatTask()`'s signature, five-character status layout, exact 24-bit
  RGB values, and `NO_COLOR` behavior, including the empty-string case.
- Remove the chalk-specific detection code that ansis makes unnecessary.
- Keep the output tests exact: forced truecolor escapes, plain `NO_COLOR`
  output, and unforced 24-bit terminal detection.
- Update current source, test, and changelog text that names the old library.

**Non-Goals:**

- Changing the status set, CLI arguments, JSON input shape, or public API.
- Changing the existing `task-status-formatting` requirements; no behavior
  requirement changes, so this change declares `skip_specs: true`.
- Rewriting archived change artifacts, which are historical records.
- Adding color configuration or new output features.

## Decisions

### Use ansis 4.5.0 as the color library

ansis is maintained (November 2026), has zero dependencies, is ESM, exposes
`ansis.rgb(r, g, b)`, and is about 5.7 KB unpacked against chalk's ~56 KB. It
also recognizes `COLORTERM=24bit`, `--color`, and `--no-color` itself. The
alternatives were `ansi-styles` 7.0.0 (maintained and RGB-capable but ~22 KB and
without detection or `NO_COLOR`, so more custom code remains) and `kolorist`
1.8.0 (~51 KB and last published in 2023). `yoctocolors` has no RGB API and
cannot meet the exact colors. Keeping chalk or hand-rolling escapes would
contradict the approved design.

### Construct an Ansis instance with the existing NO_COLOR guard

```js
import { Ansis } from "ansis";

const noColor = Boolean(process.env.NO_COLOR);
const ansis = new Ansis(noColor ? 0 : undefined);
```

ansis's native precedence lets `FORCE_COLOR` win over `NO_COLOR`, while the
current contract is the opposite. Passing level `0` when `NO_COLOR` is truthy
preserves that contract. `Boolean()` also preserves the empty-string case:
`NO_COLOR=""` is false, so the instance uses ansis's normal detection and
color is kept. This mirrors the existing chalk construction, so the public
behavior is unchanged.

### Keep the status map and the layout

`STATUS_STYLE` keeps its `done` and `open` entries, `DEFAULT_STYLE` covers every
other status, and `Object.hasOwn` keeps inherited names such as `constructor` on
the gray default. The three formatters become:

```js
done: ansis.rgb(0x34, 0xd3, 0x99),
open: ansis.rgb(0xfb, 0xbf, 0x24),
// default
ansis.rgb(0x9c, 0xa3, 0xaf)
```

`formatTask` still applies the style to `status.padEnd(5)` and joins the result
to the title with one space.

### Delegate terminal detection to ansis

Remove the chalk-specific `new Chalk()` probe, the `getColorDepth()` upgrade,
the `--` terminator scan, and their comments. ansis detects `COLORTERM=24bit`
and color flags when the default instance is constructed. It reads the
environment at import time, like chalk, so the existing test isolation still
applies.

One edge case changes: ansis scans the whole argument list and recognizes a
narrower grammar than chalk, `--color`, `--no-color`, and
`--color=true|always|false|never`. A color flag after a `--` terminator now
counts, and the plural `--colors`/`--no-colors` and `--color=<level>` forms the
previous scan accepted are no longer special-cased. That behavior was a chalk
workaround, not part of the approved output contract, and the test that pinned
it is replaced with a `--no-color` case.

### Keep the tests behavior-oriented

`test/format.test.js` and `test/format.nocolor.test.js` already assert the
output contract rather than the library, so their assertions stay. The
pseudo-TTY file keeps the unforced `COLORTERM=24bit` case and the
`NO_COLOR`-wins-over-`FORCE_COLOR` case, which also proves the level-0 guard
avoids Node's conflicting-environment warning. Its chalk-specific comment is
rewritten and its `-- --no-color` case becomes a `--no-color` case that asserts
plain output.

### Record the implementation-only change with skip_specs

The `task-status-formatting` spec describes behavior, and that behavior does not
change. Writing a delta spec would either restate the existing requirements or
put an implementation detail into the contract. `skip_specs: true` in
`.openspec.yaml` tells OpenSpec that zero deltas are intentional, as its
validation guidance provides for pure refactors.

### Update current documentation, not history

The changelog entry names ansis and is added in finalize, when the pull request
number needed by the CI check exists. The archived truecolor change stays as
written; its chalk references describe what was built then. The current source
and test comments are updated so no current file claims chalk is the library.

## Risks / Trade-offs

- **ansis lets FORCE_COLOR win over NO_COLOR** → Keep the explicit level-0
  instance and keep the existing child-process and pseudo-TTY tests that prove
  the precedence.
- **ansis scans flags across `--` and recognizes a narrower grammar** → It
  accepts `--color`, `--no-color`, and `--color=true|always|false|never`
  anywhere in argv, so a flag after `--` now counts and the plural
  `--colors`/`--no-colors` and `--color=<level>` forms the previous scan
  accepted are no longer special-cased. This was a chalk workaround, not part
  of the approved contract; document it in the brainstorm's "Decided without
  you" and replace the chalk-specific regression case.
- **A library swap can silently change spacing or reset codes** → The forced
  color tests assert complete lines, including the `\u001b[39m` reset before the
  separator space, so a different reset or padding fails the suite.
- **ansis reads the environment at import** → Tests continue to isolate the
  environment with child processes and pseudo-TTYs; no test mutates the parent
  process.
- **The pseudo-TTY test depends on util-linux `script`** → It keeps its
  existing skip on non-Linux platforms and when `script` is unavailable.
- **The lockfile and `package.json` can drift** → Regenerate the lockfile with
  the same npm invocation CI uses (`npm install ansis@4.5.0`, then
  `npm uninstall chalk`) and run `npm ci` before the final test pass.
- **The changelog check requires the pull request number** → Add the entry in
  finalize after creating the PR, then push and let CI verify it.

## Migration Plan

1. Install ansis 4.5.0 and remove chalk, updating `package.json` and
   `package-lock.json` in one dependency commit.
2. Replace the chalk import, instance, and detection block in `src/format.js`
   with the ansis instance and the same three RGB formatters.
3. Update the pseudo-TTY test comment and replace its `--` case.
4. Run `npm ci` and `npm test`; verify forced truecolor, plain `NO_COLOR`, and
   unforced `COLORTERM=24bit` output.
5. During finalize, add the changelog entry with the pull request number and
   push; rollback is a revert of the dependency and source commit, with no
   persisted state or external service involved.

## Open Questions

- None.
