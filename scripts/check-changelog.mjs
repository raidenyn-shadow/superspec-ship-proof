import { execFileSync } from "node:child_process";

const base = process.env.GITHUB_BASE_REFF || process.env.GITHUB_BASE_REF || "main";
const pr = process.env.PR_NUMBER;

if (!pr) {
  console.error("CHANGELOG.md: no pull request number in the environment.");
  process.exit(1);
}

try {
  execFileSync("git", ["fetch", "--no-tags", "origin", base], { stdio: "ignore" });
} catch {}

let patch;
try {
  patch = execFileSync("git", ["diff", `origin/${base}...HEAD`, "--", "CHANGELOG.md"], {
    encoding: "utf8",
  });
} catch (error) {
  console.error(`CHANGELOG.md: cannot compare with origin/${base}: ${error.message}`);
  process.exit(1);
}

const added = patch
  .split("\n")
  .filter((line) => line.startsWith("+") && !line.startsWith("+++"))
  .join("\n");

if (!added.includes(`(#${pr})`)) {
  console.error(`CHANGELOG.md: add a line under ## Unreleased ending with (#${pr}) for this pull request.`);
  process.exit(1);
}
console.log("CHANGELOG.md: names this pull request");
