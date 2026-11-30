## Context

`src/format.js` exports `formatTask({ title, status })`, which pads the status to five
characters, colors the padded status, and appends a space and the title. `bin/tasks.js`
prints one formatted line per task from a JSON file. The only color dependency today is
`picocolors` `^1.1.1`, which supports the basic 16-color palette but not 24-bit RGB.

The approved design fixes the palette (`done` `#34d399`, `open` `#fbbf24`, other
`#9ca3af`), the five-character padding plus space layout, the function signature, and the
test expectations. The repository is ESM (`"type": "module"`) and requires Node >=24.

## Goals / Non-Goals

**Goals:**

- Emit true 24-bit RGB foreground sequences for all three status categories.
- Keep `formatTask()`'s signature and line layout exactly as they are.
- Use a maintained color library rather than hand-rolled ANSI.
- Verify both a forced-color path (exact RGB escapes) and a `NO_COLOR` path (plain text).

**Non-Goals:**

- Changing `bin/tasks.js`, the task JSON format, or any output beyond the color codes.
- Adding configurable themes, background colors, or other text styling.
- Supporting terminals older than the project's current Node baseline.

## Decisions

- **Chalk 6.0.1 over `picocolors`.** Chalk is current, maintained, ESM, supports Node
  >=22, emits truecolor through `chalk.rgb(r, g, b)`, and handles `FORCE_COLOR`/TTY/level
  detection. Chalk 6.0.1 does **not** check `NO_COLOR`, so `format.js` handles that
  variable explicitly (see below). Keeping `picocolors` cannot meet the 24-bit
  requirement, and using `ansi-styles` directly would force us to reimplement level
  detection.
- **A status style table keyed by status.** `done` and `open` map to their RGB styles;
  every other status maps to the `#9ca3af` style. This keeps the fallback explicit and
  ensures it is truecolor too instead of Chalk's default dim.
- **Style only the padded status.** The existing template
  `${style(status.padEnd(5))} ${title}` is preserved, so the reset sequence lands after the
  padding exactly where it does today.
- **`NO_COLOR` is handled explicitly in `format.js`; Chalk handles everything else.**
  Chalk 6.0.1 does not check `NO_COLOR`, so `format.js` reads
  `"NO_COLOR" in process.env` and, when it is set, styles the padded status with an
  identity function. `NO_COLOR` wins over `FORCE_COLOR`: with both set, output is plain.
  When `NO_COLOR` is absent, Chalk still decides the color level from
  `FORCE_COLOR`/TTY/capability detection. Tests set `FORCE_COLOR=3`, `NO_COLOR=1` and
  both together in child processes so the real paths run.
- **Child-process tests.** The tests spawn Node with the environment under test and a small
  ESM script importing `formatTask()`. This avoids mutating a shared in-process color level
  and proves the environment behavior the design asks for.

## Risks / Trade-offs

- [Chalk 6 is ESM-only] → The project is already ESM and Node >=24, so this adds no
  constraint.
- [Chalk's color level varies by environment] → Tests force `FORCE_COLOR=3` or `NO_COLOR`
  so they do not depend on a TTY; production output follows the same convention as before.
- [Chalk 6.0.1 ignores `NO_COLOR`] → `format.js` applies an identity style whenever
  `NO_COLOR` is present, which also makes `NO_COLOR` beat a forced level.
- [Dependency swap changes the escape reset sequence] → Tests assert the full exact line,
  including the reset, so any drift is caught.
- [A status longer than five characters is not truncated] → Existing behavior is preserved;
  the design only fixes the pad width, not truncation.

## Migration Plan

1. Add Chalk and remove `picocolors` in `package.json`; update the lockfile with
   `npm install`.
2. Replace the style table and rendering in `src/format.js`.
3. Replace the tests with forced-color and `NO_COLOR` assertions.
4. Run `npm test` and the CLI to confirm the output.
5. Ship through the normal change branch and pull request. Rollback is the inverse
   dependency and source change; there is no data migration.

## Open Questions

None. The design input settles the palette, layout, signature and expected test behavior.
