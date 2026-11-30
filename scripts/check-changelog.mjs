import { execFileSync } from "node:child_process";

const base = process.env.GITHUB_BASE_REF || "main";
try {
  execFileSync("git", ["fetch", "--no-tags", "origin", base], { stdio: "ignore" });
} catch {}

let changed;
try {
  changed = execFileSync("git", ["diff", "--name-only", `origin/${base}...HEAD`, "--", "CHANGELOG.md"], {
    encoding: "utf8",
  }).trim();
} catch (error) {
  console.error(`CHANGELOG.md: cannot compare with origin/${base}: ${error.message}`);
  process.exit(1);
}

if (changed === "") {
  console.error("CHANGELOG.md: add a line under ## Unreleased for this change.");
  process.exit(1);
}
console.log("CHANGELOG.md: changed");
