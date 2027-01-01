import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { setupPages } from "./page-harness.mjs";

const { open, fakes } = setupPages();
afterEach(() => fakes.localStorage.clear());

const leadOf = (page) => /<p class="lead">(.*?)<\/p>/s.exec(page.html())?.[1] ?? "";

describe("the lead of a page", () => {
  for (const [hash, code] of [
    ["#/prompts/hillclimb-metric", "decisions.tsv"],
    ["#/prompts/audit-design-ux-dx", "P0"],
    ["#/vocabulary/design/dense-interfaces", "collection-views"],
  ]) {
    test(`${hash} shows ${code} as code, without backticks`, async () => {
      const lead = leadOf(await open(hash));
      assert.ok(lead.includes(`<code>${code}</code>`), lead);
      assert.doesNotMatch(lead, /`/);
    });
  }
});

test("a copy button is marked only while its text is the one that was copied", async (t) => {
  catchCopies(t, fakes);
  const page = await open("#/cards");
  const isMarked = () => /aria-label="Copy Your rules"[^>]*data-done/.test(page.html());
  await page.change(({ cards }) => cards.ownRules.restore({ text: "- One rule." }));
  await page.change(({ copies }) => copies.copy({ from: "extras", take: ["own-rules"] }));
  assert.ok(isMarked());
  await page.change(({ cards }) => cards.ownRules.restore({ text: "- Another rule." }));
  assert.ok(!isMarked());
});
