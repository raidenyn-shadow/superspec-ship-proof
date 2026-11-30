import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

// Chalk's vendored supports-color recognizes COLORTERM=truecolor but not
// COLORTERM=24bit. This test runs the CLI in an unforced pseudo-TTY so the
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

test("a 24-bit terminal without overrides renders truecolor", { skip }, () => {
  const output = execFileSync(
    "script",
    ["-qec", `${process.execPath} bin/tasks.js`, "/dev/null"],
    {
      cwd: repoRoot,
      encoding: "utf8",
      // Deliberately minimal: no NO_COLOR, FORCE_COLOR, or CI, so the test
      // isolates the 24-bit detection path.
      env: { COLORTERM: "24bit", TERM: "xterm-256color" },
    },
  );

  const plainOutput = output.replaceAll("\r", "");
  assert.ok(
    plainOutput.includes("\u001b[38;2;52;211;153mdone \u001b[39m write the proof"),
    `expected truecolor output, got ${JSON.stringify(plainOutput)}`,
  );
});
