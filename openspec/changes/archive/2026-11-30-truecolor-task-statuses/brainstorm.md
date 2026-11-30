## Design Summary

`formatTask()` in `src/format.js` renders each task status in 24-bit RGB color:
`done` uses #34d399, `open` uses #fbbf24, and every other status uses #9ca3af.
The function keeps its current signature and line layout: the status is padded to
five characters, followed by one space, then the title. `picocolors` is replaced
by a maintained color library that can emit truecolor; no ANSI escapes are
hand-rolled. The tests assert the exact RGB escape sequences when color is
forced and plain text when `NO_COLOR` is set to a non-empty value. The CLI's
output is otherwise unchanged.

## Alternatives Considered

### Alternative A: chalk 6.0.1
- **Approach**: Replace `picocolors` with `chalk` and build one `chalk.rgb(r, g, b)`
  formatter per status.
- **Pros**: Maintained (September 2026), ESM, zero runtime dependencies, the de
  facto standard, and `chalk.rgb()` emits 24-bit color. It honors `FORCE_COLOR`
  automatically; `NO_COLOR` needs an explicit level-0 instance.
- **Cons**: Larger package (~56 KB unpacked) than the minimal alternatives.
- **Why not chosen**: Chosen. Its size is irrelevant for a CLI dependency, and its
  color-level handling is the most predictable path for the tests and the CLI.

### Alternative B: ansis 4.5.0
- **Approach**: Replace `picocolors` with `ansis` and use `ansis.rgb(r, g, b)`.
- **Pros**: Maintained (November 2026), zero dependencies, tiny (~6 KB), supports
  24-bit color, and honors `FORCE_COLOR` and `NO_COLOR`.
- **Cons**: Much smaller ecosystem and a less familiar API than chalk.
- **Why not chosen**: It also satisfies the design, but chalk was the owner's
  choice for its maturity and ubiquity.

### Alternative C: Keep picocolors or hand-roll ANSI escapes
- **Approach**: Approximate the colors with picocolors' 256-color support, or emit
  the RGB escape sequences directly.
- **Pros**: No new dependency; keeps the current package.
- **Cons**: Approximation cannot meet the exact #34d399 / #fbbf24 / #9ca3af
  requirement, and hand-rolled escapes are explicitly ruled out by the design.
- **Why not chosen**: Neither meets the approved truecolor requirement.

## Agreed Approach

Use chalk as the only color library. `src/format.js` creates a chalk instance
whose level is `0` when `NO_COLOR` is set to a non-empty value and otherwise
detected by chalk, upgraded to truecolor when Node reports a 24-bit terminal,
then defines a status-to-formatter map with `chalk.rgb(0x34, 0xd3, 0x99)`,
`chalk.rgb(0xfb, 0xbf, 0x24)`, and `chalk.rgb(0x9c, 0xa3, 0xaf)` for the three
cases. The status text is padded to five characters, styled, and followed by the
unchanged single space and title. Tests exercise the exact escape sequences with
color forced, a child-process `NO_COLOR` case for plain output plus its empty
value parity, and pseudo-TTY cases for automatic 24-bit detection, a color flag
after `--`, and the `NO_COLOR` path staying warning-free. `picocolors` is
removed from `package.json` and the lockfile.

## Key Decisions

- **Library**: chalk 6.0.1, chosen by the owner from the ask required by the
  decision policy. It is maintained, supports Node >=24, is ESM, and has no
  runtime dependencies.
- **Color values**: #34d399 → `rgb(52, 211, 153)`, #fbbf24 → `rgb(251, 191, 36)`,
  #9ca3af → `rgb(156, 163, 175)`.
- **API shape**: Keep `formatTask({ title, status })` and the existing
  `STATUS_STYLE` map shape so the line layout and callers do not change.
- **Tests**: Force color for the RGB assertions, use a non-empty `NO_COLOR` for
  the plain text assertion and an empty `NO_COLOR` for its parity case, and run
  the CLI in a pseudo-TTY for detection. The tests prove the truecolor output,
  the environment-driven off switch, and the automatic 24-bit upgrade.
- **`NO_COLOR`**: chalk 6 does not read `NO_COLOR` (its vendored `supports-color`
  only handles `FORCE_COLOR`). `src/format.js` therefore constructs chalk with
  `level: 0` when `NO_COLOR` is set to a non-empty value, matching picocolors
  1.1.1's truthiness (`NO_COLOR=""` keeps color); `NO_COLOR` wins over
  `FORCE_COLOR`.

## Decided without you

- **chalk 6 and `NO_COLOR`**: inspecting chalk 6.0.1 showed it does not honor
  `NO_COLOR`, contrary to the initial assumption. Rather than change libraries,
  `format.js` builds its own chalk instance at level 0 when `NO_COLOR` is set to
  a non-empty (truthy) value. This is an assumption contradicted by the code
  with an obvious fix inside scope.
- **`COLORTERM=24bit` detection upgrade**: in a pseudo-TTY with
  `COLORTERM=24bit` and `TERM=xterm-256color`, chalk 6's vendored
  `supports-color` recognizes only `COLORTERM=truecolor`, so it selected level 2
  and `done` rendered as the 256-color `\u001b[38;5;79m`. Node's
  `process.stdout.getColorDepth()` reports 24, so `format.js` upgrades to level
  3 only when that depth is at least 24 and no `NO_COLOR`, numeric
  `FORCE_COLOR`, or color-flag override (before a `--` terminator) applies. A
  pseudo-TTY regression test covers the unforced path, a flag after `--`, and
  the warning-free `NO_COLOR` path.
- **picocolors truthiness correction**: the earlier claim that a
  property-presence `NO_COLOR` check matched picocolors was wrong; picocolors
  1.1.1 uses `!!env.NO_COLOR`, so `NO_COLOR=""` keeps color. The check is now
  `Boolean(process.env.NO_COLOR)`, with an empty-value regression test.

## Open Questions

- None.
