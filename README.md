# superspec-ship-proof

A scratch repository that proves the Superspec v6 ship flow end to end. It is
evidence, not a template.

```sh
npm install
npm test
node bin/tasks.js
```

## Status colors

The CLI renders each task status with a 24-bit RGB foreground color:

| Status | Hex | RGB |
| --- | --- | --- |
| `done` | `#34d399` | `rgb(52, 211, 153)` |
| `open` | `#fbbf24` | `rgb(251, 191, 36)` |
| Any other status | `#9ca3af` | `rgb(156, 163, 175)` |

Set a non-empty `NO_COLOR` to disable color; an empty `NO_COLOR` is treated
as unset and keeps color. When color is off, the status padding and title
still print as plain text. A terminal that advertises 24-bit color with
`COLORTERM=truecolor` or `COLORTERM=24bit` gets truecolor output.
