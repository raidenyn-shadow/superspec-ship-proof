# Retrospective — truecolor-task-statuses

## Evidence

- Implementation commits: `5d2a8cf`, `8ed4ad9`, `cd53fe6`, `c386e99`, `997943c`.
- Test suite: 13/13 passing on the final head, including forced RGB, `NO_COLOR`,
  `NO_COLOR`-over-`FORCE_COLOR`, inherited status names, and long statuses.
- `openspec validate --all --json`: `truecolor-task-statuses` valid, 0 failed.
- Verify: PASS, 11/11 tasks complete.
- Whole-branch final review: one Critical (`NO_COLOR` ignored by Chalk 6.0.1), fixed in
  `997943c` and confirmed addressed by the scoped re-review.

## Wins

- The task reviewer caught the inherited `Object.prototype` lookup (`__proto__`/`constructor`)
  that the original picocolors code also had; the `Map` fix removed it.
- The final whole-branch review reproduced the `NO_COLOR` regression on a pseudo-TTY. The
  fix adds four precedence tests that fail without the explicit opt-out.
- Palette, padding, signature and line layout stayed unchanged through every iteration.

## Misses

- The first implementation and tests assumed Chalk 6.0.1 honors `NO_COLOR`; its vendored
  supports-color does not. The piped test environment hid the gap.
- The first test strategy did not force color *and* set `NO_COLOR` together, so it could not
  tell "library disabled by pipe" from "user opted out".

## Plan deviations

- Task 2 staged its `tasks.md` checkbox updates in the feature commit (the plan's `git add`
  named only the source and test files).
- The final-review fix added task 5.1 to `tasks.md` and Task 4 to `plan.md`; the historical
  tasks were left untouched.

## Skill/workflow compliance

- Superspec artifacts: brainstorm, proposal, specs, design, tasks, plan, apply, verify,
  finalize.
- Apply used subagent-driven development with fresh implementers per task, a task reviewer
  after each, a fix round with scoped re-review, and a whole-branch final review.
- Each implementation task followed TDD; RED/GREEN evidence is in the task reports.

## Surprises

- Chalk 6.0.1's vendored supports-color has no `NO_COLOR` branch at all.
- A plain object status table is unsafe for arbitrary status strings, because inherited
  property names resolve.

## Promote candidates

- When a color library is assumed to implement `NO_COLOR`, test the opt-out with color
  forced on, not only with piped stdout.
- Prefer `Map`/own-property lookups for string-keyed style tables fed by external data.
