import assert from "node:assert/strict";
import test from "node:test";
import { formatTask } from "../src/format.js";

const strip = (line) => line.replace(/\u001b\[[0-9;]*m/g, "");

test("a done task", () => {
  assert.equal(strip(formatTask({ title: "write the proof", status: "done" })), "done  write the proof");
});

test("an open task", () => {
  assert.equal(strip(formatTask({ title: "ship the proof", status: "open" })), "open  ship the proof");
});
