import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

// Chalk's vendored supports-color recognizes COLORTERM=truecolor but not
// COLORTERM=24bit. These tests run the CLI in an unforced pseudo-TTY so the
// automatic detection path is exercised. util-linux `script` provides the TTY.
const repoRoot = fileURLToPath(new URL("../", import.meta.url));

function hasScript() {
  if (process.platform !== "linux") return false;
  try {
    execFileSync("script", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

const skip = hasScript() ? false : "util-linux script is unavailable";

function quote(argument) {
  return `'${argument.replaceAll("'", "'\\''")}'`;
}

// Deliberately minimal: PATH and HOME only, so NO_COLOR, FORCE_COLOR, and CI
// stay absent unless a case sets them.
function ptyEnv(overrides = {}) {
  const env = {
    PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
    COLORTERM: "24bit",
    TERM: "xterm-256color",
    ...overrides,
  };
  if (process.env.HOME) env.HOME = process.env.HOME;
  return env;
}

function runInPty(command, overrides = {}) {
  const output = execFileSync("script", ["-qec", command, "/dev/null"], {
    cwd: repoRoot,
    encoding: "utf8",
    env: ptyEnv(overrides),
  });
  return output.replaceAll("\r", "");
}

const truecolorDone = "\u001b[38;2;52;211;153mdone \u001b[39m write the proof";
const plainOutput = "done  write the proof\nopen  ship the proof\n";

test("a 24-bit terminal without overrides renders truecolor", { skip }, () => {
  const output = runInPty(`${quote(process.execPath)} bin/tasks.js`);
  assert.ok(
    output.includes(truecolorDone),
    `expected truecolor output, got ${JSON.stringify(output)}`,
  );
});

test("a color flag after -- does not count as an override", { skip }, () => {
  const output = runInPty(`${quote(process.execPath)} bin/tasks.js tasks.json -- --no-color`);
  assert.ok(
    output.includes(truecolorDone),
    `expected truecolor output, got ${JSON.stringify(output)}`,
  );
});

test("NO_COLOR with FORCE_COLOR prints plain lines without a warning", { skip }, () => {
  const output = runInPty(`${quote(process.execPath)} bin/tasks.js`, {
    NO_COLOR: "1",
    FORCE_COLOR: "3",
  });
  assert.equal(output, plainOutput);
  assert.ok(!output.includes("Warning"), "expected no warning");
});
