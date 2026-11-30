## Design Summary

`bin/tasks.js` renders every task through `formatTask()` in `src/format.js`. Today
`picocolors` maps `done` to green and `open` to yellow and falls back to dim for every
other status; it can only emit 16-color SGR codes. This change switches each status to a
24-bit RGB foreground: `done` `#34d399`, `open` `#fbbf24`, and any other status `#9ca3af`.
The function signature and the line layout stay exactly as they are: the status padded to
five characters, a space, then the title. `picocolors` is replaced by a maintained color
library that can emit truecolor and handles terminal color-level detection. `NO_COLOR` is
checked explicitly in `src/format.js` because Chalk 6.0.1 ignores it. Tests force color and
assert the exact RGB escape sequences, and set `NO_COLOR` (alone and overriding a forced
level) and assert plain text. The CLI output is otherwise unchanged.

The approved design input is the T3 thread message for this change; it settles the palette,
the layout, the signature and the test expectations, so no design questions are open.

## Alternatives Considered

### Alternative A: Chalk 6 (chosen)

- **Approach**: replace `picocolors` with `chalk` and color the padded status with
  `chalk.rgb(r, g, b)(...)`.
- **Pros**: maintained and current (6.0.1, Node >=22, ESM); truecolor through `rgb()`;
  built-in color-level detection for `FORCE_COLOR`/TTY; no hand-rolled ANSI; a one-for-one
  swap for the existing color dependency.
- **Cons**: adds a small transitive dependency tree; v6 is ESM-only, which the project
  already is (`"type": "module"`).
- **Why not chosen**: it is chosen.

### Alternative B: `ansi-styles` directly

- **Approach**: use `ansi-styles`' `color.ansi16m()` and implement the color-environment
  check ourselves.
- **Pros**: smaller API surface; `ansi-styles` is the same low-level package Chalk builds
  on.
- **Cons**: it performs no color-level detection, so we would write and test our own
  `NO_COLOR`/`FORCE_COLOR`/TTY logic; still a new dependency.
- **Why not chosen**: it reinvents environment handling that Chalk already provides, which
  is exactly the part the design asks us not to hand-roll.

### Alternative C: keep `picocolors` and approximate the colors

- **Approach**: map each hex color to the nearest 16-color code.
- **Pros**: no new dependency; no test changes beyond the palette.
- **Cons**: cannot emit 24-bit RGB at all, so it fails the core requirement and cannot
  satisfy the RGB escape-sequence tests.
- **Why not chosen**: the design explicitly requires truecolor.

## Agreed Approach

Use Chalk 6.0.1 as the maintained color library. Keep `formatTask({ title, status })` and
the `${style(status.padEnd(5))} ${title}` layout. Look the style up in a status table:
`done` → `chalk.rgb(52, 211, 153)`, `open` → `chalk.rgb(251, 191, 36)`, any other status
→ `chalk.rgb(156, 163, 175)`. Chalk's own level detection decides whether to emit color
when `NO_COLOR` is absent, so `FORCE_COLOR=3` produces truecolor. `NO_COLOR` is checked
explicitly in `format.js`, so it produces plain text and takes precedence over
`FORCE_COLOR`. Tests exercise those environment paths through the real module.

## Key Decisions

- **Library**: Chalk 6.0.1, the current maintained release. It supports truecolor and
  environment detection, and matches the project's ESM/Node >=24 setup.
- **Color API**: `chalk.rgb()` for all three statuses, including the fallback, so every
  status is a 24-bit foreground.
- **Layout preservation**: status is padded to five characters, then a space, then the
  title; the function signature is unchanged.
- **Environment behavior**: Chalk decides the color level (TTY/`FORCE_COLOR`), but
  `format.js` reads `NO_COLOR` itself because Chalk 6.0.1 does not check it; when
  `NO_COLOR` is present the status uses an identity style, so `NO_COLOR` wins over
  `FORCE_COLOR`.
- **Test strategy**: run `formatTask()` in child Node processes with `FORCE_COLOR=3` to
  assert exact RGB escapes, and with `NO_COLOR=1` to assert plain text. This tests the
  real environment behavior instead of only mutating an in-process color level.
- **Dependency cleanup**: remove `picocolors` from `package.json` and the lockfile when
  Chalk is added.

## Decided without you

- Chose Chalk 6.0.1 as the maintained color library. The design input requires a
  maintained library that can emit 24-bit color but does not name one; `picocolors`
  cannot do it, and Chalk is the current maintained option that also handles
  `FORCE_COLOR`/TTY detection.
- Chose child-process tests over in-process color-level mutation so the `NO_COLOR` and
  forced-color cases exercise the real environment detection.
- **Correction after final review:** Chalk 6.0.1 does not check `NO_COLOR`, so the original
  assumption that it did was wrong. `src/format.js` now reads `"NO_COLOR" in process.env`
  and uses an identity style when it is set, which also makes `NO_COLOR` take precedence
  over `FORCE_COLOR`; Chalk still handles terminal level detection otherwise.

## Open Questions

None. The design input fixes the palette, the layout, the signature and the expected test
behavior.
