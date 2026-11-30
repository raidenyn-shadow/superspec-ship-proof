import assert from "node:assert/strict";
import test from "node:test";

process.env.NO_COLOR = "1";
process.env.FORCE_COLOR = "3";

const { formatTask } = await import("../src/format.js");

test("NO_COLOR renders a done task without color", () => {
  assert.equal(formatTask({ title: "write the proof", status: "done" }), "done  write the proof");
});

test("NO_COLOR renders an open task without color", () => {
  assert.equal(formatTask({ title: "ship the proof", status: "open" }), "open  ship the proof");
});

test("NO_COLOR renders another status without color", () => {
  assert.equal(formatTask({ title: "wait for review", status: "idle" }), "idle  wait for review");
});
