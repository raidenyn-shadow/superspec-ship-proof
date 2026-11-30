## 1. README section

- [ ] 1.1 Add the `## Status colors` section after the quick-start code block in `README.md`, with a table for `done` #34d399, `open` #fbbf24, and any other status #9ca3af, plus a short paragraph for `NO_COLOR` and one for `COLORTERM=truecolor` / `COLORTERM=24bit`.
- [ ] 1.2 Check every claim in the new section against `src/format.js`, `test/format.test.js`, `test/format.nocolor.test.js`, `test/format.detection.test.js`, and the ansis detection map; leave `src/` and `test/` untouched.

## 2. Validation and commit

- [ ] 2.1 Run `npm test` and `openspec validate --all --json`; confirm the suite passes and every item is valid.
- [ ] 2.2 Confirm `git status --porcelain` shows only `README.md` and the change artifacts, then commit the README with a Conventional Commits message and leave `tasks.md` uncommitted for the verify step.

After the last task: write the receipt and verify as the `apply:` block of `openspec/schemas/superspec/schema.yaml` says.
