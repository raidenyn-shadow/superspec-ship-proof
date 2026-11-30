import assert from "node:assert/strict";
import test from "node:test";

process.env.FORCE_COLOR = "3";
delete process.env.NO_COLOR;

const { formatTask } = await import("../src/format.js");

test("a done task", () => {
  assert.equal(
    formatTask({ title: "write the proof", status: "done" }),
    "\u001b[38;2;52;211;153mdone \u001b[39m write the proof",
  );
});

test("an open task", () => {
  assert.equal(
    formatTask({ title: "ship the proof", status: "open" }),
    "\u001b[38;2;251;191;36mopen \u001b[39m ship the proof",
  );
});

test("another status", () => {
  assert.equal(
    formatTask({ title: "wait for review", status: "idle" }),
    "\u001b[38;2;156;163;175midle \u001b[39m wait for review",
  );
});

test("a status longer than five characters", () => {
  assert.equal(
    formatTask({ title: "block the release", status: "blocked" }),
    "\u001b[38;2;156;163;175mblocked\u001b[39m block the release",
  );
});

test("a status named like an inherited property", () => {
  assert.equal(
    formatTask({ title: "explain the fallback", status: "constructor" }),
    "\u001b[38;2;156;163;175mconstructor\u001b[39m explain the fallback",
  );
});
