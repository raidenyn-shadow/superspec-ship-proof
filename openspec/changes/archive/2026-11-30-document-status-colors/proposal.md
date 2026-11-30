## Why

The CLI already renders task statuses in exact 24-bit RGB and already honors
`NO_COLOR` and 24-bit terminal detection, but the README never says so. A
reader who wants to match the CLI's colors, script around its output, or
explain why their terminal is plain has to read `src/format.js` and the tests.
Documenting the contract in the first document users open makes the behavior
discoverable without source study and gives the existing spec a user-facing
counterpart. The change is documentation only, so it carries no compatibility
risk.

## What Changes

**README status color documentation**
- From: `README.md` ends after the quick-start commands and says nothing about
  status colors or color suppression.
- To: `README.md` gains a `## Status colors` section with the three 24-bit RGB
  values (`done` #34d399, `open` #fbbf24, any other status #9ca3af), a
  statement that a non-empty `NO_COLOR` disables color, and a statement that a
  terminal advertising 24-bit color through `COLORTERM=truecolor` or
  `COLORTERM=24bit` receives truecolor output.
- Reason: the palette and environment rules are a user-visible contract that
  currently lives only in source, tests, and the OpenSpec spec.
- Impact: non-breaking and documentation only. `src/format.js`, the tests,
  `package.json`, and the lockfile do not change.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None. The existing `task-status-formatting` requirements already define the
  palette, layout, `NO_COLOR` behavior, and 24-bit detection. This change
  documents them for users without changing a requirement, so the change
  declares `skip_specs: true`.

## Impact

- `README.md`: one new `## Status colors` section.
- `openspec/changes/document-status-colors/`: the change artifacts and
  `.openspec.yaml` with `skip_specs: true`.
- No source, test, dependency, CLI, or output change.
