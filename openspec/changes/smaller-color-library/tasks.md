## 1. Dependency

- [ ] 1.1 Add `ansis` 4.5.0 and remove `chalk`, updating `package.json` and `package-lock.json` together.

## 2. Source

- [ ] 2.1 In `src/format.js`, import `Ansis`, construct it at level 0 when `process.env.NO_COLOR` is truthy and otherwise with detection, and map `done`, `open`, and the default status to the same 24-bit RGB values.
- [ ] 2.2 Keep `formatTask()`'s signature and the five-character padding, single space, and title layout unchanged.
- [ ] 2.3 Remove the chalk-specific `getColorDepth()` upgrade, the `--` terminator scan, and their comments; ansis handles `COLORTERM` and color flags.

## 3. Tests

- [ ] 3.1 Update the pseudo-TTY test's chalk-specific comment to describe ansis and replace the `-- --no-color` case with a `--no-color` case that asserts plain output.
- [ ] 3.2 Confirm `test/format.test.js` and `test/format.nocolor.test.js` still assert the exact escapes, the plain `NO_COLOR` output, and the empty-`NO_COLOR` parity; adjust only library-specific assumptions.
- [ ] 3.3 Run `npm ci` and `npm test`, then check the CLI with forced truecolor, `NO_COLOR`, and an empty `NO_COLOR`; confirm the exact RGB codes, padding, separator, and plain fallbacks.

## 4. Validation and commit

- [ ] 4.1 Run `openspec validate --all --json` and confirm every item is valid.
- [ ] 4.2 Confirm no current source, test, or documentation comment still names chalk as the active library; leave archived change artifacts as history.
- [ ] 4.3 Commit the implementation with Conventional Commits messages and leave `tasks.md` uncommitted for the verify step.

After the last task: write the receipt and verify as the `apply:` block of `openspec/schemas/superspec/schema.yaml` says.
