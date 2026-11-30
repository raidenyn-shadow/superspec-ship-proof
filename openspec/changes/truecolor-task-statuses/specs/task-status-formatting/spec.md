## ADDED Requirements

### Requirement: Truecolor status rendering

`formatTask()` SHALL render the task status with a 24-bit RGB foreground color.
`done` MUST use #34d399 (RGB 52, 211, 153), `open` MUST use #fbbf24 (RGB 251,
191, 36), and any other status MUST use #9ca3af (RGB 156, 163, 175). The status
SHALL be padded to five characters, followed by one space and the title.

#### Scenario: done status

- **WHEN** `formatTask()` is called with status `done` and color is forced at the truecolor level
- **THEN** it returns an opening escape of `\u001b[38;2;52;211;153m`, the text `done `, a closing escape of `\u001b[39m`, one space, and the title

#### Scenario: open status

- **WHEN** `formatTask()` is called with status `open` and color is forced at the truecolor level
- **THEN** it returns an opening escape of `\u001b[38;2;251;191;36m`, the text `open `, a closing escape of `\u001b[39m`, one space, and the title

#### Scenario: any other status

- **WHEN** `formatTask()` is called with a status other than `done` or `open`, such as `idle`, and color is forced at the truecolor level
- **THEN** it returns an opening escape of `\u001b[38;2;156;163;175m`, the padded status, a closing escape of `\u001b[39m`, one space, and the title

---

### Requirement: Plain output under NO_COLOR

When the `NO_COLOR` environment variable is present, `formatTask()` SHALL return
plain text with no ANSI escape sequences, preserving the five-character status
padding and the single-space separator. `NO_COLOR` MUST take precedence over
environment variables that force color.

#### Scenario: NO_COLOR overrides forced color

- **WHEN** `NO_COLOR` is present and `FORCE_COLOR` requests truecolor
- **THEN** `formatTask()` returns the padded status, one space, and the title with no escape sequences

#### Scenario: layout is unchanged without color

- **WHEN** `NO_COLOR` is present and a task has status `done`
- **THEN** the returned line is `done  <title>`, with the status padded to five characters
