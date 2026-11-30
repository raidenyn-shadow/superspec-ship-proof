## 1. Dependency swap

- [x] 1.1 Replace `picocolors` with `chalk` `^6.0.1` in `package.json` and refresh
  `package-lock.json` with `npm install`.
- [x] 1.2 Confirm `package.json` and `package-lock.json` no longer reference `picocolors`
  and that Chalk is installed.

## 2. Implement truecolor formatting

- [x] 2.1 Update `src/format.js` to style the padded status via `chalk.rgb()`, keeping
  `formatTask({ title, status })` and the `${status.padEnd(5)} ${title}` layout.
- [x] 2.2 Color `done` `#34d399`, `open` `#fbbf24`, and every other status `#9ca3af`.
- [x] 2.3 Run `node bin/tasks.js` with `FORCE_COLOR=3` and confirm the RGB sequences, then
  with `NO_COLOR=1` and confirm plain text.

## 3. Tests

- [x] 3.1 Rewrite `test/format.test.js` to run `formatTask()` in a child process with
  `FORCE_COLOR=3` and assert the exact RGB line for `done`, `open` and an unknown status.
- [x] 3.2 Add `NO_COLOR=1` cases asserting the exact plain line for each status, with no
  ANSI escapes.
- [x] 3.3 Run `npm test` and confirm every test passes.

## 4. Final validation

- [x] 4.1 Run the CLI once with forced color and once with `NO_COLOR` and check the visible
  layout is unchanged.
- [x] 4.2 Commit the implementation with Conventional Commits and a clean worktree.

## 5. Final-review fix

- [x] 5.1 Make `NO_COLOR` disable status styling explicitly in `src/format.js`, with
  `NO_COLOR` taking precedence over `FORCE_COLOR`, add regression tests that prove the
  precedence, and update the spec, design, brainstorm and plan accordingly.

After the last task: write the receipt and verify as the `apply:` block of `openspec/schemas/superspec/schema.yaml` says.
