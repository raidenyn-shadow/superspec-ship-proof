import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";

const formatUrl = new URL("../src/format.js", import.meta.url).href;

function render(task, env) {
  const source = `import { formatTask } from ${JSON.stringify(formatUrl)}; process.stdout.write(formatTask(${JSON.stringify(task)}));`;
  return execFileSync(process.execPath, ["--input-type=module", "-e", source], {
    encoding: "utf8",
    env,
  });
}

function withColor(overrides = {}) {
  const env = { ...process.env };
  delete env.NO_COLOR;
  delete env.FORCE_COLOR;
  return { ...env, ...overrides };
}

const cases = [
  ["done", { title: "write the proof", status: "done" }, "\u001b[38;2;52;211;153mdone \u001b[39m write the proof", "done  write the proof"],
  ["open", { title: "ship the proof", status: "open" }, "\u001b[38;2;251;191;36mopen \u001b[39m ship the proof", "open  ship the proof"],
  ["other", { title: "review the proof", status: "new" }, "\u001b[38;2;156;163;175mnew  \u001b[39m review the proof", "new   review the proof"],
  ["inherited", { title: "guard the lookup", status: "__proto__" }, "\u001b[38;2;156;163;175m__proto__\u001b[39m guard the lookup", "__proto__ guard the lookup"],
];

for (const [name, task, colored, plain] of cases) {
  test(`${name} status uses its RGB color when forced`, () => {
    assert.equal(render(task, withColor({ FORCE_COLOR: "3" })), colored);
  });

  test(`${name} status is plain when NO_COLOR is set`, () => {
    assert.equal(render(task, withColor({ NO_COLOR: "1" })), plain);
  });

  test(`${name} status is plain when NO_COLOR overrides forced color`, () => {
    assert.equal(render(task, withColor({ NO_COLOR: "1", FORCE_COLOR: "3" })), plain);
  });
}

test("a status longer than five characters is not truncated", () => {
  assert.equal(
    render({ title: "fix it", status: "blocked" }, withColor({ FORCE_COLOR: "3" })),
    "\u001b[38;2;156;163;175mblocked\u001b[39m fix it",
  );
});
