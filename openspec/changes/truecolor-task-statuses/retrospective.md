# Retrospective — truecolor-task-statuses

## Evidence

- Implementation commits: `f8657af`, `9a4df25`, `167ccde`, `ea46bac`, `20350ef`.
- Verify commit: `5734c8a`.
- Tests: 12/12 passing, 0 failures, empty stderr, on the final head.
- OpenSpec validation: 1/1 change valid.
- Reviews: both task reviews approved; the whole-branch review found one
  Critical (`COLORTERM=24bit` detection) and two Minors (empty `NO_COLOR`
  coverage and stale design text). Both fix rounds passed scoped re-review.

## Wins

- The forced-color tests assert the complete line, including the reset before
  the separator space, so padding and unstyled titles are pinned.
- The pty tests caught a real library gap: chalk 6 recognizes
  `COLORTERM=truecolor` but not `COLORTERM=24bit`.
- The review loop caught the `--` terminator and the `getColorDepth()` warning
  before either reached the pull request.

## Misses

- The initial recommendation said chalk honors `NO_COLOR`; chalk 6 does not.
  The implementation had to add an explicit check.
- The first design claimed picocolors used property presence; it uses
  truthiness, so `NO_COLOR=""` behavior had to be corrected and re-tested.
- The first detection fix scanned all of `process.argv` and called
  `getColorDepth()` before honoring `NO_COLOR`; the scoped re-review found both.

## Plan deviations

- The `NO_COLOR` test moved from an in-process dynamic import to a child process
  to keep Node's "both color env vars" warning out of `npm test`.
- `NO_COLOR` uses truthiness rather than the plan's property-presence wording,
  matching picocolors 1.1.1.
- Automatic 24-bit detection via `process.stdout.getColorDepth()` was added
  after the whole-branch review, with pty regression coverage.

## Skill/workflow compliance

- Brainstorm, proposal, specs, tasks, plan, apply, verify and finalize artifacts
  exist in order.
- Implementation used subagent-driven development with TDD evidence per task.
- Task reviews and one whole-branch review were run; two scoped fix rounds were
  needed because the first fix introduced new breakage. The final re-review was
  clean.

## Surprises

- Chalk's vendored `supports-color` handles `FORCE_COLOR` but not `NO_COLOR`,
  and only recognizes `COLORTERM=truecolor`.
- Node's `getColorDepth()` both recognizes `COLORTERM=24bit` and emits a warning
  when `NO_COLOR` and `FORCE_COLOR` are set together, so the check order matters.

## Promote candidates

- When choosing a color library, test its real `NO_COLOR` / `COLORTERM`
  behavior, not the README claim.
- Reuse the util-linux `script` pty pattern for any terminal-detection test.
- Test the `--` argument terminator whenever a library and local code both scan
  `process.argv`.
