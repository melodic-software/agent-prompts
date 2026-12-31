import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { rulePathOf } from "../src/domain/addresses.ts";
import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open } = setupPages();
const TEXTS = [
  ...manifest.rulesDocs.map(({ path }) => ({ kind: "rule", rulePath: rulePathOf(path) })),
  ...manifest.guides.map(({ slug }) => ({ kind: "guide", slug })),
];

describe("the pages of Rules and guides", () => {
  test("every text has one title, and the bar takes the text", async () => {
    const page = await open("#/rules");
    for (const route of TEXTS) {
      await page.change(({ go }) => go(route));
      assert.equal(page.html().match(/<h1/g)?.length, 1, JSON.stringify(route));
      assert.match(page.bar(), /Copy (rule|guide)/);
    }
  });

  test("your rules are kept as they are typed, and the page says how many lines they have", async () => {
    const page = await open("#/rules/own");
    await page.change(({ cards }) => cards.setTemporaryRules("Use tabs.\nNo emojis."));
    assert.match(page.html(), /<textarea[^>]*>Use tabs\.\nNo emojis\.<\/textarea>/);
    assert.match(page.html(), /2 lines/);
  });
});
