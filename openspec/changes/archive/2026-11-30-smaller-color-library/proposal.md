## Why

The CLI colors task statuses with chalk, a roughly 56 KB dependency used for
one small truecolor formatting job. Replacing it with a maintained library that
is about 5.7 KB reduces install size and removes chalk-specific terminal
detection workarounds while keeping the exact RGB colors, the five-character
layout, and the `NO_COLOR` contract.

## What Changes

**Color dependency**
- From: `chalk` 6.0.1 is the only color dependency.
- To: `ansis` 4.5.0 is the only color dependency.
- Reason: ansis is maintained, has zero dependencies, emits exact 24-bit RGB,
  is about one tenth of chalk's unpacked size, and already recognizes
  `COLORTERM=24bit` and color flags.
- Impact: Non-breaking. `formatTask()` keeps its signature and output; only
  `package.json` and the lockfile change.

**Terminal detection**
- From: chalk-specific workarounds upgrade the detected level with
  `process.stdout.getColorDepth()` and scan `process.argv` up to `--`.
- To: ansis performs `COLORTERM` and color-flag detection itself; the module
  keeps only an explicit level-0 instance when `NO_COLOR` is truthy.
- Reason: Those workarounds exist only because chalk's vendored detection
  misses `COLORTERM=24bit` and stops its flag scan at `--`.
- Impact: ansis recognizes `--color`, `--no-color`, and
  `--color=true|always|false|never` anywhere in argv; the plural
  `--colors`/`--no-colors` and `--color=<level>` forms the previous scan
  accepted are no longer special-cased. A color flag after `--` now counts.
  The approved contract only pins `NO_COLOR`, the signature, the layout, and
  the colors.

**Tests and documentation**
- From: The pseudo-TTY test comments and one case describe chalk's flag
  behavior.
- To: The comments describe ansis, the unforced `COLORTERM=24bit` case and the
  warning-free `NO_COLOR` case remain, and the chalk-specific
  `-- --no-color` case becomes a `--no-color` case. The changelog names ansis.
- Reason: Tests and documentation that name the replaced library must not
  describe chalk's quirks.
- Impact: Test-only and documentation-only; archived change artifacts remain
  historical records.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None. The existing `task-status-formatting` requirements are unchanged; this
  is an implementation-only dependency swap. The change declares
  `skip_specs: true` so OpenSpec records that deliberately.

## Impact

- `src/format.js`: import and construct `Ansis`, map the same three RGB colors,
  and remove chalk-specific detection.
- `test/format.detection.test.js`: update chalk-specific comments and the
  `--` flag case; the 24-bit and `NO_COLOR` cases keep their assertions.
- `test/format.test.js`, `test/format.nocolor.test.js`: unchanged; they already
  assert the output contract rather than the library.
- `package.json`, `package-lock.json`: remove `chalk`, add `ansis`.
- `CHANGELOG.md`: new entry naming ansis once the pull request number exists.
- No change to the CLI arguments, JSON input, public API, or output layout.
