import chalk from "chalk";
import process from "node:process";

const NO_COLOR = "NO_COLOR" in process.env;

const IDENTITY_STYLE = (text) => text;

const STATUS_STYLE = new Map([
  ["done", chalk.rgb(52, 211, 153)],
  ["open", chalk.rgb(251, 191, 36)],
]);

const FALLBACK_STYLE = chalk.rgb(156, 163, 175);

export function formatTask({ title, status }) {
  const style = NO_COLOR ? IDENTITY_STYLE : (STATUS_STYLE.get(status) ?? FALLBACK_STYLE);
  return `${style(status.padEnd(5))} ${title}`;
}
