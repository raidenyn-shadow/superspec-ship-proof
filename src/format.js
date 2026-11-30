import chalk from "chalk";

const STATUS_STYLE = new Map([
  ["done", chalk.rgb(52, 211, 153)],
  ["open", chalk.rgb(251, 191, 36)],
]);

const FALLBACK_STYLE = chalk.rgb(156, 163, 175);

export function formatTask({ title, status }) {
  const style = STATUS_STYLE.get(status) ?? FALLBACK_STYLE;
  return `${style(status.padEnd(5))} ${title}`;
}
