import pc from "picocolors";

const STATUS_STYLE = { done: pc.green, open: pc.yellow };

export function formatTask({ title, status }) {
  const style = STATUS_STYLE[status] ?? pc.dim;
  return `${style(status.padEnd(5))} ${title}`;
}
