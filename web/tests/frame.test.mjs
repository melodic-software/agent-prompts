import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open } = setupPages();
const [flow] = manifest.vocabFlows;
const [preset] = manifest.vocabPresets;
const ux = manifest.vocabDomains.find(({ slug }) => slug === "ux");

const PAGES = [
  ["#/", "General session", "Copy prompt"],
  ["#/prompts/audit-unbounded-queries", "Audit Unbounded Queries", "Copy prompt"],
  ["#/cards", "Cards", null],
  ["#/vocabulary", "Vocabulary", null],
  ["#/vocabulary/domains/ux", "User Experience", `Copy all ${ux.vocabCount} lists`],
  ["#/vocabulary/ux/usability", "Usability", "Copy list"],
  ["#/vocabulary/presets", "Presets", null],
  [
    `#/vocabulary/presets?preset=${preset.id}`,
    preset.name,
    `Copy all ${preset.slugs.length} lists`,
  ],
  ["#/vocabulary/flows", "Flows", null],
  [`#/vocabulary/flows/${flow.id}`, flow.name, null],
  ["#/rules/own", "Your rules", null],
  ["#/rules", "Operating Rules", "Copy rule"],
  ["#/guides", "Working with AI", "Copy guide"],
];

describe("every page opens by its address", () => {
  for (const [hash, title, copy] of PAGES) {
    test(`${hash} shows ${title}`, async () => {
      const page = await open(hash);
      assert.equal(page.title(), title);
      if (copy === null) assert.equal(page.bar(), "", "nothing to take, so there is no bar");
      else assert.match(page.bar(), new RegExp(`${title}.*${copy}`));
      assert.equal(page.html().match(/data-main-copy/g)?.length ?? 0, copy === null ? 0 : 1);
    });
  }

  test("an unknown address says what it opened instead", async () => {
    const page = await open("#/prompts/xyzzy");
    assert.equal(page.title(), "General session");
    assert.match(page.html(), /There is no prompt “xyzzy”\..*Search for it/s);
  });
});

describe("the bar", () => {
  test("names what is on, on every page that can take it", async () => {
    const page = await open("#/cards");
    await page.change(({ cards }) => cards.toggleSelect("ground-truth"));
    assert.match(page.bar(), /For a running session.*Empirical grounding.*Copy without prompt/);
    assert.match(page.bar(), /For a new one, choose a prompt/);
    await page.change(({ go }) => go({ kind: "prompt", slug: "audit-unbounded-queries" }));
    assert.match(page.bar(), /Audit Unbounded Queries.*Empirical grounding.*Copy prompt/);
  });

  test("offers Undo for a switch and takes it back", async () => {
    const page = await open("#/cards");
    await page.change(({ cards }) => cards.toggleSelect("ground-truth"));
    assert.match(page.bar(), /Switched on “Empirical grounding” Undo/);
    await page.change(({ undoLastStep }) => undoLastStep());
    assert.doesNotMatch(page.bar(), /For a running session/);
  });
});
