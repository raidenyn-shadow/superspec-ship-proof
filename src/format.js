import { Chalk } from "chalk";

// Chalk's vendored supports-color recognizes COLORTERM=truecolor but not
// COLORTERM=24bit, so a 24-bit terminal is only detected at level 2. Node's
// getColorDepth() reports the real depth, so upgrade to truecolor there while
// leaving NO_COLOR, FORCE_COLOR, and --color / --no-color untouched.
const noColor = Boolean(process.env.NO_COLOR);
const detected = new Chalk();
// Chalk's vendored has-flag stops at a `--` terminator, so the scan must too.
const terminator = process.argv.indexOf("--");
const colorArguments = terminator === -1 ? process.argv : process.argv.slice(0, terminator);
const hasColorFlag = colorArguments.some((argument) =>
  /^--(?:no-)?colors?(?:=|$)/.test(argument),
);
// Short-circuit on NO_COLOR: calling getColorDepth() while both NO_COLOR and
// FORCE_COLOR are set makes Node print a warning that contradicts our output.
const terminalIsTruecolor =
  !noColor &&
  typeof process.stdout.getColorDepth === "function" &&
  process.stdout.getColorDepth() >= 24 &&
  detected.level > 0 &&
  detected.level < 3 &&
  !hasColorFlag;

const chalk = new Chalk({
  level: noColor ? 0 : terminalIsTruecolor ? 3 : undefined,
});

const STATUS_STYLE = {
  done: chalk.rgb(0x34, 0xd3, 0x99),
  open: chalk.rgb(0xfb, 0xbf, 0x24),
};

const DEFAULT_STYLE = chalk.rgb(0x9c, 0xa3, 0xaf);

export function formatTask({ title, status }) {
  const style = Object.hasOwn(STATUS_STYLE, status) ? STATUS_STYLE[status] : DEFAULT_STYLE;
  return `${style(status.padEnd(5))} ${title}`;
}
