#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { formatTask } from "../src/format.js";

const path = process.argv[2] ?? "tasks.json";
const tasks = JSON.parse(readFileSync(path, "utf8"));
for (const task of tasks) console.log(formatTask(task));
