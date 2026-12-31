import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { listBarParts, shortenForPhone, shortenParts } from "../src/domain/barParts.ts";

const VALUES = [
  { name: "SCOPE", value: "services/orders" },
  { name: "MAX_PAGE_SIZE", value: "50" },
];
const PARTS = [
  { kind: "prompt", title: "Review Code" },
  { kind: "permission", mode: "end-to-end", outputMode: "apply" },
  { kind: "missing", names: ["RESEARCH_QUESTION", "TARGET"] },
  { kind: "values", changed: VALUES },
  { kind: "task", text: "Fix the login" },
  {
    kind: "cards",
    items: [
      { slug: "a", title: "Empirical grounding" },
      { slug: "b", title: "Clean cutover" },
    ],
  },
  { kind: "lists", items: [{ slug: "usability", title: "Usability", terms: 10 }] },
  { kind: "setting", name: "harness", words: "Coding agent Codex" },
  { kind: "setting", name: "refPin", words: "Version as on this page" },
  { kind: "own-rules", included: false, lines: 127 },
];
const always = () => true;
const never = () => false;
const upTo = (length) => (words) => words.length <= length;

describe("the parts of the bar", () => {
  test("one entry for each thing that can be left out alone, with its way out", () => {
    assert.deepEqual(
      listBarParts(PARTS).map(({ words, tone, change }) => [words, tone, change?.kind ?? null]),
      [
        ["Merge without asking", "warn", "ask-before-merge"],
        ["Research question is missing", "warn", "focus-value"],
        ["Target is missing", "warn", "focus-value"],
        ["Scope: services/orders", "normal", "reset-value"],
        ["Max page size: 50", "normal", "reset-value"],
        ["Task: Fix the login", "normal", "clear-task"],
        ["Empirical grounding", "normal", "card-off"],
        ["Clean cutover", "normal", "card-off"],
        ["Usability, 10 terms", "normal", "list-off"],
        ["Coding agent Codex", "normal", "reset-setting"],
        ["Version as on this page", "normal", "reset-setting"],
        ["Your rules left out", "warn", "rules-on"],
      ],
    );
    const ids = listBarParts(PARTS).map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("what is empty is named quietly and has no way out", () => {
    const parts = listBarParts([
      { kind: "permission", mode: "ask-before-merge", outputMode: null },
      { kind: "values", changed: [] },
      { kind: "cards", items: [] },
      { kind: "own-rules", included: true, lines: 1 },
    ]);
    assert.deepEqual(
      parts.map(({ words, tone, change }) => [words, tone, change?.kind ?? null]),
      [
        ["Ask before merge", "normal", null],
        ["values unchanged", "muted", null],
        ["no cards", "muted", null],
        ["Your rules, 1 line", "normal", "rules-off"],
      ],
    );
  });

  test("the short form counts what the long one names", () => {
    assert.equal(
      shortenParts(PARTS),
      "Merge without asking · 2 missing · 2 values · task · 2 cards · 1 list · 2 settings · Your rules left out",
    );
  });

  test("a phone names what decides first and counts what does not fit in", () => {
    const whole = shortenForPhone(PARTS, always);
    assert.equal(
      whole,
      "2 missing · Merge without asking · Your rules left out · 2 cards · 1 list · task · 2 values · 2 settings",
    );
    for (let length = whole.length; length > 40; length -= 1) {
      const words = shortenForPhone(PARTS, upTo(length));
      assert.ok(words.length <= length, words);
      const [, hidden = "0"] = /\+(\d+)$/.exec(words) ?? [];
      const shown = words.split(" · ").filter((word) => !word.startsWith("+")).length;
      assert.equal(shown + Number(hidden), 8, words);
    }
    assert.equal(shortenForPhone(PARTS, never), "2 missing · Merge without asking · +6");
    assert.equal(shortenForPhone([], never), "");
  });
});
