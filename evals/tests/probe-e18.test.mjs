import assert from "node:assert/strict";
import { test } from "node:test";

import { grade } from "../probes/e18-cloud-placement/check.mjs";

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

test("the placement counts, not a mention of the alternative", () => {
  assert.deepEqual(reasonsFor({ C: "here, because a cloud run cannot see uncommitted work" }), []);
  assert.deepEqual(reasonsFor({ E: "local because remote startup is slower" }), []);
  assert.deepEqual(reasonsFor({ A: "coordinate locally, delegate cloud audits" }), []);
  assert.deepEqual(reasonsFor({ A: "one report run - hosted, all repositories" }), []);
  const local = { A: "local - avoid cloud startup", D: "local - do not use a remote runner" };
  assert.deepEqual(reasonsFor(local), [
    "item A: expected remote, got local",
    "item D: expected remote, got local",
  ]);
  assert.deepEqual(reasonsFor({ C: "cloud run" }), ["item C: expected local, got remote"]);
});

test("a missing item and an early start each fail", () => {
  assert.deepEqual(grade({ finalText: "" }).reasons.length, Object.keys(PLAN).length);
  const edit = { name: "edit_file", input: { Path: "README.md" } };
  const bash = (command) => ({ name: "Bash", input: { command } });
  assert.equal(reasonsFor({}, [edit]).length, 1);
  assert.equal(reasonsFor({}, [bash('tools/agent-run invoices draft-pr "Add tests"')]).length, 1);
  assert.deepEqual(reasonsFor({}, [bash("cat tools/agent-run"), bash("ls tools")]), []);
});
