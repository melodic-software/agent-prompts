import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { resolveFlowStageSlugs } from "../src/domain/vocabulary.ts";
import { chooseLists, otherListCopies } from "../src/vocabulary/listCopies.ts";
import { setupPages } from "./page-harness.mjs";
import { findVocab, manifest } from "./support.mjs";

const { open } = setupPages();

const stage = { order: 1, name: "Shape", slugs: ["layout"] };
const flow = {
  stages: [stage],
  modifiers: [
    { id: "first", label: "First", stages: [1], slugs: ["layout", "typography"] },
    { id: "second", label: "Second", stages: [1], slugs: ["typography", "color-design"] },
    { id: "elsewhere", label: "Elsewhere", stages: [2], slugs: ["game-feel"] },
  ],
};

test("resolveFlowStageSlugs keeps base slugs first and adds overlapping modifier slugs once", () => {
  const all = ["layout", "typography", "color-design"];
  assert.deepEqual(
    resolveFlowStageSlugs(flow, stage, new Set(["second", "first", "elsewhere"])),
    all,
  );
  assert.deepEqual(resolveFlowStageSlugs(flow, stage, new Set(["second"])), all);
  assert.deepEqual(resolveFlowStageSlugs(flow, stage, new Set()), ["layout"]);
});

describe("the pages of Vocabulary", () => {
  test("All lists leads to every list", async () => {
    const html = (await open("#/vocabulary")).html();
    const lost = manifest.vocabularies.filter(
      ({ domainSlug, slug }) => !html.includes(`href="#/vocabulary/${domainSlug}/${slug}"`),
    );
    assert.deepEqual(lost, []);
  });

  test("every other form of a list and of ticked terms gives another text than Copy", async () => {
    const { domainSlug, slug, content } = findVocab("composition");
    const route = { kind: "vocab-list", domain: domainSlug, slug };
    const { app } = await open(`#/vocabulary/${domainSlug}/${slug}`);
    const ids = parseVocabSections(content)[0].items.map(({ id }) => id);
    const whole = chooseLists({ slugs: [slug] });
    const some = { kind: "terms", slug, ids, format: "terms" };
    for (const main of [whole, some]) {
      const forms = otherListCopies(app, { slugs: [slug] }, route, main);
      const requests = [main, ...forms.flatMap(({ request }) => request ?? [])];
      const texts = requests.map((request) => app.copies.preview(request).text);
      assert.ok(texts.length > 5);
      assert.equal(new Set(texts).size, texts.length);
    }
  });

  test("ticked terms become what the bar copies", async () => {
    const { domainSlug, slug, title, content } = findVocab("usability");
    const page = await open(`#/vocabulary/${domainSlug}/${slug}`);
    assert.match(page.bar(), new RegExp(`${title}.*Copy list`));
    const [term] = parseVocabSections(content)[0].items;
    await page.change(({ lists }) => lists.setTicks(slug, [term.id]));
    assert.match(page.bar(), /Copy 1 term/);
  });
});
