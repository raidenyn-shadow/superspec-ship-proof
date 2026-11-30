import { Ansis } from "ansis";

// ansis treats NO_COLOR as truthy, so an empty value keeps color. It also lets
// FORCE_COLOR win over NO_COLOR, so an explicit level-0 instance preserves the
// current contract that NO_COLOR wins.
const noColor = Boolean(process.env.NO_COLOR);
const ansis = new Ansis(noColor ? 0 : undefined);

const STATUS_STYLE = {
  done: ansis.rgb(0x34, 0xd3, 0x99),
  open: ansis.rgb(0xfb, 0xbf, 0x24),
};

const DEFAULT_STYLE = ansis.rgb(0x9c, 0xa3, 0xaf);

export function formatTask({ title, status }) {
  const style = Object.hasOwn(STATUS_STYLE, status) ? STATUS_STYLE[status] : DEFAULT_STYLE;
  return `${style(status.padEnd(5))} ${title}`;
}
