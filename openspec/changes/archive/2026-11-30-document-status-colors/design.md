## Context

`src/format.js` renders each task status with one of three 24-bit RGB
foreground colors: `done` #34d399, `open` #fbbf24, and every other status
#9ca3af. It constructs an ansis 4.5.0 instance at level 0 when
`Boolean(process.env.NO_COLOR)` is true; otherwise ansis detects the terminal,
and its `COLORTERM` map sends both `24bit` and `truecolor` to color level 3.
The tests already assert the exact escapes, the plain `NO_COLOR` output, and
the pseudo-TTY 24-bit path.

`openspec/specs/task-status-formatting/spec.md` is the behavior contract. The
README currently stops after the install/test/CLI commands, so a reader must
open source or the spec to learn the palette or the environment rules. The
repository has no `docs/` directory; the README is the only user-facing
document.

## Goals / Non-Goals

**Goals:**

- Add a `## Status colors` section to `README.md` that lists the three colors
  as hex and RGB and explains `NO_COLOR` and `COLORTERM` truecolor detection.
- Keep the document consistent with the implementation and the existing spec.
- Change no source, test, dependency, CLI, or lockfile file.

**Non-Goals:**

- Adding a new capability or delta spec: no requirement changes.
- Documenting the `--no-color` flag or other environment variables beyond the
  approved `NO_COLOR` and `COLORTERM` statement.
- Restructuring or expanding the rest of the README.
- Touching archived change artifacts.

## Decisions

- **README over a separate page or source comments.** The content is three
  colors and two rules; a separate page would invent a documentation layout for
  one section, and source comments would violate the documentation-only scope.
  The README is the first document a user opens.
- **Markdown table for the palette.** A three-row table (status, hex, RGB) is
  the shortest form that shows both notations used by the source and the spec.
  Keeping the palette in a table also makes a future palette change a one-line
  edit.
- **Prose for the environment rules.** `NO_COLOR` and `COLORTERM` need a
  condition ("non-empty", "advertises 24-bit"), which reads better as one short
  paragraph covering both than as table cells.
- **No delta spec, `skip_specs: true`.** The change documents existing
  requirements rather than adding or changing one. The proposal lists no
  capabilities, so the spec phase is deliberately skipped.
- **No code or test edit.** The implementation already matches the documented
  behavior; changing it would turn a docs change into a behavior change.

## Risks / Trade-offs

- **The README drifts if the palette or environment rules change later** →
  the source constant and `test/format.test.js` remain the executable source of
  truth, and the spec still names the exact values; a future behavior change
  updates the spec and tests, and review can flag the README alongside them.
- **The section widens the README beyond the approved scope** → keep it to the
  three colors, `NO_COLOR`, and the two `COLORTERM` values; do not add the
  `--no-color` flag or a full environment-variable reference.
- **The `truecolor` claim could be wrong for the installed ansis version** →
  verified in `node_modules/ansis/index.cjs`: the detection map is
  `{"24bit":3,truecolor:3,ansi256:2,ansi:1}`. The claim matches the pinned
  ansis 4.5.0.

## Migration Plan

None. A documentation-only change with no deployment or rollback steps beyond
reverting the README section.

## Open Questions

- None.
