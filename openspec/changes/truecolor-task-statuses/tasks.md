## 1. Dependency and source

- [ ] 1.1 Replace `picocolors` with `chalk` 6.0.1 in `package.json` and regenerate `package-lock.json`.
- [ ] 1.2 In `src/format.js`, import `Chalk` and construct an instance at level 0 when `NO_COLOR` is present, otherwise use detected color support.
- [ ] 1.3 Map `done` to `chalk.rgb(52, 211, 153)`, `open` to `chalk.rgb(251, 191, 36)`, and every other status to `chalk.rgb(156, 163, 175)`, preserving the five-character padding, single space, and title.
- [ ] 1.4 Make the unknown-status lookup safe for inherited property names so every status outside `done` and `open` receives the gray default.

## 2. Tests

- [ ] 2.1 Rewrite `test/format.test.js` to force truecolor before importing the module and assert the exact RGB escape sequences for `done`, `open`, and an unknown status.
- [ ] 2.2 Add `test/format.nocolor.test.js` with `NO_COLOR` and `FORCE_COLOR` both set, asserting plain padded text for all three status cases.

## 3. Validation

- [ ] 3.1 Run `npm test` and confirm every test passes.
- [ ] 3.2 Run `node bin/tasks.js` with color forced and with `NO_COLOR` set, confirming the layout is unchanged.
- [ ] 3.3 Run `openspec validate --all --json` and confirm the change is valid.

## 4. Commit

- [ ] 4.1 Commit the implementation with a Conventional Commits message and a clean working tree.

After the last task: write the receipt and verify as the `apply:` block of `openspec/schemas/superspec/schema.yaml` says.
