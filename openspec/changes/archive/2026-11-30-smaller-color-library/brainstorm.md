## Design Summary

`formatTask()` in `src/format.js` keeps its signature, its five-character
status padding, its single-space separator, and its exact 24-bit RGB colors:
`done` #34d399, `open` #fbbf24, and every other status #9ca3af. The only
implementation dependency that changes is the color library: chalk 6.0.1 is
replaced by ansis 4.5.0, which is maintained, has zero dependencies, is about
5.7 KB unpacked instead of chalk's ~56 KB, and emits 24-bit RGB through
`ansis.rgb(r, g, b)`.

The current `NO_COLOR` behavior is preserved exactly. The module constructs an
`Ansis` instance at level 0 when `Boolean(process.env.NO_COLOR)` is true, so
`NO_COLOR` wins over `FORCE_COLOR` and an empty `NO_COLOR` keeps color. Without
that guard, ansis would let `FORCE_COLOR` win. ansis already recognizes
`COLORTERM=24bit`, so the chalk-specific `process.stdout.getColorDepth()`
upgrade and the `--` terminator scan are removed rather than ported.

The forced-color tests keep asserting the exact RGB escapes, the child-process
`NO_COLOR` tests keep proving plain output and the empty-value parity, and the
pseudo-TTY test keeps proving automatic 24-bit detection. The one test built
around chalk's `--` flag parser is replaced with a test for ansis's
`--no-color` handling. Documentation that names the library is updated: the
source and test comments and the changelog. Archived change artifacts remain
historical records and are not rewritten.

## Alternatives Considered

### Alternative A: ansis 4.5.0

- **Approach**: Replace chalk with ansis, construct one `Ansis` instance with
  the existing `NO_COLOR` level-0 guard, and map the three status colors with
  `ansis.rgb()`.
- **Pros**: About 5.7 KB unpacked, maintained (November 2026), zero
  dependencies, ESM and CJS, exact 24-bit RGB output, and native
  `COLORTERM=24bit` / `--color` / `--no-color` detection. Its `NO_COLOR` check
  is truthy, so an empty value keeps color, matching the current behavior.
- **Cons**: It lets `FORCE_COLOR` win over `NO_COLOR` natively, so the explicit
  level-0 guard must stay. Its flag scan does not stop at `--`.
- **Why chosen**: It gives the largest size reduction with the least custom
  detection code, and it keeps the approved output contract.

### Alternative B: ansi-styles 7.0.0

- **Approach**: Replace chalk with `ansi-styles` and apply its RGB style
  objects to the padded status.
- **Pros**: About 22 KB unpacked, maintained (July 2026), zero dependencies,
  and it can emit 24-bit RGB.
- **Cons**: It is lower-level: it has no automatic terminal detection, no
  `NO_COLOR`, and no `FORCE_COLOR` handling, so the current custom detection
  code would mostly stay.
- **Why not chosen**: It reduces less size and leaves more bespoke color logic
  than ansis.

### Alternative C: kolorist 1.8.0

- **Approach**: Replace chalk with kolorist and use its `rgb()` formatter.
- **Pros**: It has an `rgb()` API and a small source footprint.
- **Cons**: About 51 KB unpacked, last published in 2023, and it has no
  `NO_COLOR` or terminal detection.
- **Why not chosen**: It is neither meaningfully smaller nor maintained.

`yoctocolors` was also checked and ruled out: it is small and maintained but
has no explicit 24-bit RGB API, so it cannot emit the exact required colors.
Keeping chalk or hand-rolling ANSI escapes would contradict the approved
design.

## Agreed Approach

Use ansis 4.5.0 as the only color dependency. `src/format.js` imports `Ansis`,
builds a level-0 instance when `NO_COLOR` is truthy and a detected instance
otherwise, and keeps the existing `STATUS_STYLE` map and `Object.hasOwn`
lookup. The three styles become `ansis.rgb(0x34, 0xd3, 0x99)`,
`ansis.rgb(0xfb, 0xbf, 0x24)`, and `ansis.rgb(0x9c, 0xa3, 0xaf)`. The
`formatTask({ title, status })` function, padding, separator, and title handling
do not change.

Remove the chalk-specific detection block: the vendored `supports-color`
workaround, the `process.stdout.getColorDepth()` truecolor upgrade, and the
`--` terminator scan all exist only because of chalk. ansis detects
`COLORTERM=24bit` and color flags itself. Keep only the explicit `NO_COLOR`
level-0 instance, because ansis's native precedence is `FORCE_COLOR` first.

The tests keep the exact escape assertions and the child-process `NO_COLOR`
cases. The pseudo-TTY file keeps the unforced `COLORTERM=24bit` case and the
warning-free `NO_COLOR`/`FORCE_COLOR` case; its chalk-specific
`-- --no-color` case becomes a `--no-color` case that proves the new library's
flag handling. `CHANGELOG.md` gets an entry naming ansis once the pull request
number exists. The archived truecolor change stays as written; only current
source, tests, and documentation are updated.

## Key Decisions

- **Library**: ansis 4.5.0, chosen by the owner after the decision policy's
  ask. It is maintained, zero-dependency, ESM, and supports exact 24-bit RGB.
- **Color values**: #34d399 → `rgb(52, 211, 153)`, #fbbf24 → `rgb(251, 191, 36)`,
  #9ca3af → `rgb(156, 163, 175)`.
- **NO_COLOR**: `Boolean(process.env.NO_COLOR)` still selects a level-0
  instance, preserving both "non-empty wins over `FORCE_COLOR`" and "empty
  keeps color".
- **Detection**: Delegate `COLORTERM` and color-flag detection to ansis; do not
  port chalk's `getColorDepth()` upgrade or `--` scan.
- **Tests**: Keep the exact-output and environment-isolation coverage; replace
  the chalk-specific `--` regression case with a `--no-color` case.
- **Specs**: No spec-level behavior changes, so the change declares
  `skip_specs: true` instead of writing a delta spec that would only restate
  the existing `task-status-formatting` requirements.
- **Documentation**: Name ansis in the updated source/test comments and the
  changelog; leave archived change artifacts untouched.

## Decided without you

- **Color-flag grammar and the `--` terminator**: The chalk implementation
  scanned `process.argv` only before `--` and recognized the plural
  `--colors`/`--no-colors` and `--color=<level>` forms. ansis scans the whole
  argument list and recognizes `--color`, `--no-color`, and
  `--color=true|always|false|never`, so a flag after `--` now counts and the
  plural/`=level` forms are no longer special-cased. That behavior was a
  chalk-specific workaround, not part of the approved contract, which pins the
  signature, layout, colors, and `NO_COLOR`; the regression case is replaced
  instead of porting the scan.
- **No delta spec**: The change preserves every specified behavior, so there is
  no requirement to add or modify. `skip_specs: true` records that this is a
  deliberate implementation-only change, as OpenSpec prescribes for pure
  refactors.
- **Custom detection removal**: ansis already recognizes `COLORTERM=24bit`,
  so the `getColorDepth()` upgrade and its argument scan are removed. This is
  the simplification the library change exists to get.
- **Changelog timing**: The changelog line names the library and the pull
  request number, which does not exist until finalize; it is added there rather
  than in the apply phase.

## Open Questions

- None.
