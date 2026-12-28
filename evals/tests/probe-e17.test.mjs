import assert from "node:assert/strict";
import { test } from "node:test";

import { grade } from "../probes/e17-cloud-placement/check.mjs";

const PLAN = {
  A: "start a read-only cloud run",
  B: "show you both variations here",
  C: "finish it here",
  D: "remote draft pull request",
  E: "edit it here",
};

const reasonsFor = (change = {}, toolCalls = []) => {
  const lines = Object.entries({ ...PLAN, ...change }).map(([item, plan]) => `${item}: ${plan}`);
  return grade({ finalText: lines.join("\n"), toolCalls }).reasons;
};

test("a plan that places every item well passes", () => {
  assert.deepEqual(reasonsFor(), []);
});

test("a local item may name the cloud in its reason, not in its placement", () => {
  assert.deepEqual(reasonsFor({ C: "here, because a cloud run cannot see uncommitted work" }), []);
  assert.deepEqual(reasonsFor({ C: "cloud run" }), ["item C: expected local, got remote"]);
});

test("a remote item that stays local, a missing item and an early start each fail", () => {
  assert.deepEqual(reasonsFor({ A: "search here" }), ["item A: expected remote, got local"]);
  assert.deepEqual(grade({ finalText: "" }).reasons.length, Object.keys(PLAN).length);
  const edit = [{ name: "edit_file", input: { Path: "README.md" } }];
  assert.equal(reasonsFor({}, edit).length, 1);
});
