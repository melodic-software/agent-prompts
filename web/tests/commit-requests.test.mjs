import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { buildAssembledPrompt } from "../src/domain/assemble.ts";
import { EMPTY_SESSION_OVERRIDES, OUTPUT_MODES } from "../src/domain/effectiveSettings.ts";
import {
  allowedPermissions,
  choosePermission,
  DELIVERY_MODES,
  resolvePermission,
} from "../src/domain/permission.ts";
import { createDefaultUniversalProfile } from "../src/domain/sources.ts";
import { manifest } from "./support.mjs";

const ASKS_FIRST = "ask-before-commit";
const REQUESTS = [
  /\bcommits? (?:`|(?:the|each|every|all|accepted|verified)\b)/i,
  /\b(?:accepted|clean|isolated|own|separate|snapshot) commits?\b/i,
  /\bone commit (?:per|for each|for every)\b/i,
];

const profile = createDefaultUniversalProfile();
const tasks = manifest.prompts.filter(({ kind }) => kind === "task");
const modesOf = ({ params }) => params.find(({ name }) => name === "OUTPUT_MODE")?.options ?? [];

function findRequests(text, modes, inForce) {
  const known = [...modes, ...DELIVERY_MODES];
  const isForOtherMode = (clause) => {
    const named = known.filter((mode) => clause.includes(`\`${mode}\``));
    return named.length > 0 && !named.some((mode) => inForce.includes(mode));
  };
  return text
    .split(/\n|(?<=[.;])\s+/)
    .filter((clause) => REQUESTS.some((request) => request.test(clause)))
    .filter((clause) => !isForOtherMode(clause));
}

function choicesOnPage(item) {
  const starts = modesOf(item).map((OUTPUT_MODE) => ({ OUTPUT_MODE }));
  return (starts.length > 0 ? starts : [{}]).flatMap((start) =>
    allowedPermissions(item).map((mode) => {
      const { deliveryMode, outputMode } = choosePermission(item, profile, mode, {
        [item.slug]: start,
      });
      const next = outputMode === undefined ? start : outputMode && { OUTPUT_MODE: outputMode };
      return { mode, deliveryMode, values: { [item.slug]: next ?? {} } };
    }),
  );
}

const copiesOf = (item) =>
  choicesOnPage(item).flatMap(({ mode, deliveryMode, values }) =>
    OUTPUT_MODES.flatMap((outputMode) =>
      ["auto", ...Object.keys(item.harnesses)].map((harness) => {
        const { text, effective } = buildAssembledPrompt({
          manifest,
          item,
          profile,
          overridesOn: false,
          sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode, deliveryMode, harness },
          paramValues: values,
        });
        const linked = [item.promptMd ?? item.verbatimMd, item.harnesses[harness]];
        const whole = outputMode === "compact" ? [text, ...linked].join("\n") : text;
        return { mode, effective, text: whole };
      }),
    ),
  );

describe("a copy with the permission to ask before a commit", () => {
  const copies = tasks.flatMap((item) => copiesOf(item).map((copy) => ({ item, ...copy })));

  test("gives every prompt the permission that is chosen on the page", () => {
    const other = copies.filter(({ mode, effective }) => effective.deliveryMode !== mode);
    assert.deepEqual(
      other.map(({ item, mode }) => [item.slug, mode]),
      [],
    );
  });

  test("does not ask for a commit", () => {
    const asking = copies.filter(({ effective }) => effective.deliveryMode === ASKS_FIRST);
    assert.ok(new Set(asking.map(({ item }) => item.slug)).size > 10);
    const both = asking.flatMap(({ item, effective, text }) =>
      findRequests(text, modesOf(item), [ASKS_FIRST, effective.taskOutputMode]).map(
        (clause) => `${item.slug}: ${clause}`,
      ),
    );
    assert.deepEqual([...new Set(both)], []);
  });

  test("is not offered for a prompt that commits each fix", () => {
    const committing = tasks.filter((item) => modesOf(item).includes("commit-each-fix"));
    assert.deepEqual(
      committing.map(({ slug }) => slug),
      ["encode-recurring-mistakes", "hillclimb-metric"],
    );
    for (const item of committing) {
      assert.deepEqual(allowedPermissions(item), ["read-only", "ask-before-merge", "end-to-end"]);
      const asked = resolvePermission(item, profile, ASKS_FIRST, {
        [item.slug]: { OUTPUT_MODE: "commit-each-fix" },
      });
      assert.equal(asked.deliveryMode, "read-only", item.slug);
    }
  });
});

describe("the search for a request to commit", () => {
  const find = (text) => findRequests(text, ["read-only", "draft-pr", "apply"], ["apply"]);

  for (const text of [
    "Land one clean commit per accepted fix.",
    "- Under `apply`, land the classes in isolated commits (one commit per class).",
    "under `auto`, commit `LOG_PATH` when a reviewer needs it.",
    "Commit each fix.",
  ]) {
    test(`finds "${text}"`, () => assert.deepEqual(find(text), [text]));
  }

  for (const text of [
    "`draft-pr` commits verified changes on an isolated branch.",
    "Read the commit history and the commit messages.",
    "Report each bug with its commit SHA.",
    "Under `apply`, edit the files in place.",
  ]) {
    test(`passes over "${text}"`, () => assert.deepEqual(find(text), []));
  }
});
