# task-status-colors Specification

## Purpose

Define the color contract for formatted task lines: the five-character status column, its
24-bit RGB palette, the fallback for unknown statuses, and how `NO_COLOR` overrides color.

## Requirements

### Requirement: Truecolor status palette

`formatTask()` SHALL color each task status with a 24-bit RGB foreground. The `done` status
MUST use `#34d399` (RGB 52, 211, 153), the `open` status MUST use `#fbbf24` (RGB 251, 191,
36), and any other status MUST use `#9ca3af` (RGB 156, 163, 175).

#### Scenario: Done status uses its RGB color

- **WHEN** `formatTask()` formats a task with status `done` and color output is enabled
- **THEN** the line starts with `\u001b[38;2;52;211;153m` before the padded status

#### Scenario: Open status uses its RGB color

- **WHEN** `formatTask()` formats a task with status `open` and color output is enabled
- **THEN** the line starts with `\u001b[38;2;251;191;36m` before the padded status

#### Scenario: Any other status uses the fallback RGB color

- **WHEN** `formatTask()` formats a task whose status is neither `done` nor `open`, with
  color output enabled
- **THEN** the line starts with `\u001b[38;2;156;163;175m` before the padded status

### Requirement: Stable task line layout

`formatTask({ title, status })` SHALL keep its current signature and SHALL return the
status padded to five characters, followed by one space and the title. Color escape
sequences MUST wrap only the padded status and MUST NOT alter the visible text.

#### Scenario: Plain done line keeps the layout

- **WHEN** color output is disabled and a task with status `done` and title
  `write the proof` is formatted
- **THEN** the result is exactly `done  write the proof`

#### Scenario: Short status is padded inside the color span

- **WHEN** a task with status `new` is formatted with color output enabled
- **THEN** the visible text is `new  ` followed by the title, with the RGB escape
  sequence wrapping the three-letter status and its two padding spaces

### Requirement: Color environment handling

`formatTask()` SHALL emit 24-bit RGB escape sequences when color output is forced and
MUST emit no ANSI escape sequences when `NO_COLOR` is set. `NO_COLOR` MUST take precedence
over `FORCE_COLOR`, so setting both MUST produce no ANSI escapes. When `NO_COLOR` is
absent, it MUST use the color library's environment detection and MUST NOT change the line
layout based on the environment.

#### Scenario: Forced color emits the RGB sequence

- **WHEN** the process runs with `FORCE_COLOR=3` and `NO_COLOR` unset
- **THEN** the formatted line contains the status's `\u001b[38;2;<r>;<g>;<b>m` sequence

#### Scenario: NO_COLOR emits plain text

- **WHEN** the process runs with `NO_COLOR=1`
- **THEN** the formatted line equals the plain status, padding, space and title with no
  ANSI escape sequences

#### Scenario: NO_COLOR overrides forced color

- **WHEN** the process runs with both `NO_COLOR=1` and `FORCE_COLOR=3`
- **THEN** the formatted line equals the plain status, padding, space and title with no
  ANSI escape sequences
