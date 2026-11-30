## 1. Dependency and source

- [x] 1.1 Replace `picocolors` with `chalk` 6.0.1 in `package.json` and regenerate `package-lock.json`.
- [x] 1.2 In `src/format.js`, import `Chalk` and construct a default instance.
- [x] 1.3 Map `done` to `chalk.rgb(52, 211, 153)`, `open` to `chalk.rgb(251, 191, 36)`, and every other status to `chalk.rgb(156, 163, 175)`, preserving the five-character padding, single space, and title.
- [x] 1.4 Make the unknown-status lookup safe for inherited property names so every status outside `done` and `open` receives the gray default.

## 2. Tests

- [x] 2.1 Rewrite `test/format.test.js` to force truecolor before importing the module and assert the exact RGB escape sequences for `done`, `open`, and an unknown status.
- [x] 2.2 Add `test/format.nocolor.test.js` with `NO_COLOR` and `FORCE_COLOR` both set, asserting plain padded text for all three status cases.
- [x] 2.3 In `src/format.js`, construct the chalk instance at level 0 when `NO_COLOR` is set to a non-empty value (picocolors truthiness, so an empty value keeps color), otherwise use detected color support, upgraded to truecolor when Node reports a 24-bit terminal and no override applies.

## 3. Validation

- [x] 3.1 Run `npm test` and confirm every test passes.
- [x] 3.2 Run `node bin/tasks.js` with color forced and with `NO_COLOR` set, confirming the layout is unchanged.
- [x] 3.3 Run `openspec validate --all --json` and confirm the change is valid.

## 4. Commit

- [x] 4.1 Commit the implementation with Conventional Commits messages; keep `tasks.md` uncommitted for the verify step.

## 5. Final review fixes

- [x] 5.1 Recognize a 24-bit terminal (`COLORTERM=24bit`) through `process.stdout.getColorDepth()` without overriding `NO_COLOR`, `FORCE_COLOR`, or `--color` / `--no-color`.
- [x] 5.2 Add `test/format.detection.test.js`, an unforced pseudo-TTY regression test using util-linux `script`, skipped when `script` is unavailable.
- [x] 5.3 Parameterize the child-process helper and add the empty-`NO_COLOR` case proving color is kept.
- [x] 5.4 Align the spec, design, proposal, brainstorm, tasks, and plan with the truthiness and 24-bit detection behavior.
- [x] 5.5 Stop the color-flag scan at the first `--` terminator, matching chalk's `has-flag`, and add a pseudo-TTY regression case for `-- --no-color`.
- [x] 5.6 Skip the color-depth probe when `NO_COLOR` is truthy so Node prints no misleading warning, and add a pseudo-TTY case asserting exactly two plain lines.

After the last task: write the receipt and verify as the `apply:` block of `openspec/schemas/superspec/schema.yaml` says.
