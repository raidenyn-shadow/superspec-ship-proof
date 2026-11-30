import { Chalk } from "chalk";

const chalk = new Chalk({
  level: "NO_COLOR" in process.env ? 0 : undefined,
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
