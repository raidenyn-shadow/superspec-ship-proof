## Design Summary

The README gains one new `## Status colors` section that records the terminal
contract the CLI already implements. The section states the three 24-bit RGB
foreground colors used for task statuses: `done` #34d399, `open` #fbbf24, and
any other status #9ca3af. It also states that a non-empty `NO_COLOR` disables
color, and that a terminal advertising 24-bit color through
`COLORTERM=truecolor` or `COLORTERM=24bit` receives truecolor output.

The change is documentation only. `src/format.js` and the tests stay byte for
byte as they are. The existing `task-status-formatting` spec already defines
the colors, the five-character padding, the single-space separator, and the
`NO_COLOR` behavior, so no capability requirement changes and the change
declares `skip_specs: true`.

## Alternatives Considered

### Alternative A: Add the section to `README.md` (chosen)

- **Approach**: Append a `## Status colors` section to the existing README,
  after the quick-start commands, with a short table for the three colors and
  a paragraph for `NO_COLOR` and 24-bit detection.
- **Pros**: The README is the first document a user opens; the contract sits
  next to the commands that produce the output. One file changes, so review
  and verification are simple. No source or test churn.
- **Cons**: The README grows by a small section; code-adjacent notes still live
  in `src/format.js` comments.
- **Why chosen**: It matches the approved request exactly and keeps the
  behavior documentation discoverable without touching runtime code.

### Alternative B: Document the colors in `docs/colors.md`

- **Approach**: Create a dedicated page and link it from the README.
- **Pros**: Keeps the README short and gives the topic room to grow.
- **Cons**: Adds a navigation hop for three colors and a short paragraph; the
  repository currently has no `docs/` directory, so it invents a documentation
  layout for one section.
- **Why not chosen**: The content is too small to justify a separate page, and
  the request names `README.md`.

### Alternative C: Document the colors in `--help` output or source comments

- **Approach**: Put the palette in the CLI help text or in JSDoc in
  `src/format.js`.
- **Pros**: The information appears where a developer reads the formatter.
- **Cons**: Both require source changes, which the approved change explicitly
  excludes, and help text is runtime behavior that would need test updates.
- **Why not chosen**: It contradicts the documentation-only scope.

## Agreed Approach

Add one `## Status colors` section to `README.md`. Use a compact table with the
status, hex value, and RGB value for `done`, `open`, and every other status,
then state the environment rules in prose:

- a non-empty `NO_COLOR` disables color, keeping the padded status and title;
- `COLORTERM=truecolor` or `COLORTERM=24bit` makes the terminal receive
  truecolor output.

The section names the exact 24-bit values so a reader can match the source
constant without opening it. No other README content changes, and no source or
test file changes.

## Key Decisions

- **Placement**: `README.md`, after the existing quick-start code block, as
  `## Status colors`.
- **Format**: a three-row table of status, hex, and RGB, followed by the
  one paragraph covering `NO_COLOR` and 24-bit detection.
- **Scope**: documentation only. `src/format.js`, `test/`, `package.json`, and
  the lockfile are untouched.
- **Specs**: `skip_specs: true`. The behavior is already specified by
  `openspec/specs/task-status-formatting/spec.md`; this change records it for
  users rather than changing a requirement.
- **Detection wording**: name both `COLORTERM=truecolor` and
  `COLORTERM=24bit`. ansis 4.5.0 maps both values to color level 3, so the
  documentation matches the implementation.

## Decided without you

- **No delta spec**: the change alters no requirement; it documents the
  current palette and environment behavior. `skip_specs: true` records that
  deliberately, following the same pattern as the archived
  `smaller-color-library` change.
- **RGB columns in the table**: the source constants are hexadecimal, and the
  existing spec also lists decimal RGB triples, so the table shows both. This
  adds no new claim and makes the values checkable at a glance.
- **No `--no-color` mention**: the approved input names only `NO_COLOR` and
  `COLORTERM`. The CLI does support a `--no-color` flag, but documenting it
  would widen the section beyond the approved contract.
- **CHANGELOG entry deferred to finalize**: CI's `scripts/check-changelog.mjs`
  requires a `CHANGELOG.md` line ending in `(#<pull request number>)` for every
  pull request. The number does not exist until finalize creates the draft PR,
  so the line is added there, after the PR exists. This is a documentation
  change inside the approved docs-only scope; adding a placeholder now would
  fail the check, and skipping it would fail CI. The finalize step records the
  addition in the pull request.
- **Empty `NO_COLOR` keeps color**: the owner asked in review for the README
  to state this. The section now says a non-empty `NO_COLOR` disables color and
  an empty value is treated as unset and keeps color, matching
  `Boolean(process.env.NO_COLOR)` and the existing `an empty NO_COLOR keeps
  color` test. This is an additive clarification inside the documented
  `NO_COLOR` contract.

## Open Questions

- None.
