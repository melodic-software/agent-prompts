import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { resolveFlowStageSlugs } from "../src/domain/vocabulary.ts";
import { stageLook } from "../src/look/look.ts";
import { chooseLists, otherListCopies } from "../src/vocabulary/listCopies.ts";
import { setupPages } from "./page-harness.mjs";
import { findVocab, manifest } from "./support.mjs";

const { browser, open } = setupPages();

const partsOf = (html, pattern) => [...html.matchAll(pattern)].map(([, part]) => part);
const groupsIn = (html) =>
  [...html.matchAll(/<section[^>]* class="list-group" data-hue="([^"]*)">(.*?)<\/section>/gs)].map(
    ([, hue, inside]) => ({
      hue,
      name: partsOf(inside, /<h2>(.*?)<\/h2>/gs)[0],
      lists: partsOf(inside, /<a class="row-name"[^>]*>(.*?)<\/a>/gs),
      inside,
    }),
  );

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

  test("a domain shows each list once, A to Z inside its group, with its count of terms", async () => {
    for (const { slug } of manifest.vocabDomains) {
      const docs = manifest.vocabularies.filter(({ domainSlug }) => domainSlug === slug);
      const names = [...new Set(docs.map(({ subGroup }) => subGroup))];
      const groups = groupsIn((await open(`#/vocabulary/${slug}`)).html()).slice(0, names.length);
      assert.deepEqual(
        groups.map(({ name }) => name),
        names.length > 1 ? names.map((name) => renderToStaticMarkup(name)) : [undefined],
      );
      groups.forEach(({ lists, inside }, index) => {
        const inGroup = docs.filter(({ subGroup }) => subGroup === names[index]);
        const titles = inGroup.map(({ title }) => title);
        assert.deepEqual(
          lists,
          titles
            .sort((a, b) => a.localeCompare(b, "en"))
            .map((title) => renderToStaticMarkup(title)),
        );
        for (const { termCount } of inGroup) assert.ok(inside.includes(`>${termCount} term`));
      });
    }
  });

  test("a list that is on is marked in its row", async () => {
    const { domainSlug, slug, title } = findVocab("usability");
    const page = await open(`#/vocabulary/${domainSlug}`);
    const rowsOn = () => page.html().match(/<div class="row" data-on="true"/g)?.length ?? 0;
    assert.equal(rowsOn(), 0, `${title} is off at the start`);
    await page.change(({ lists }) => lists.setOn([slug], true));
    assert.equal(rowsOn(), 1);
  });

  test("a flow shows its stages in order, each with its color, goal, end and lists", async () => {
    for (const { id, stages } of manifest.vocabFlows) {
      const groups = groupsIn((await open(`#/vocabulary/flows/${id}`)).html());
      assert.deepEqual(
        groups.map(({ name }) => name),
        stages.map(({ order, name }) => renderToStaticMarkup(`${order} ${name}`)),
      );
      assert.deepEqual(
        groups.map(({ hue }) => hue),
        stages.map(({ order }) => stageLook(order).hue),
      );
      groups.forEach(({ lists, inside }, index) => {
        const { goal, exitGate, slugs } = stages[index];
        assert.ok(inside.includes(renderToStaticMarkup(goal)));
        assert.ok(inside.includes(`Done when:</strong> ${renderToStaticMarkup(exitGate)}`));
        assert.equal(lists.length, slugs.length);
      });
    }
  });

  test("an address with a stage of a flow leads to this stage", async () => {
    const [{ id, stages }] = manifest.vocabFlows;
    const flowPage = `#/vocabulary/flows/${id}`;
    const ids = partsOf((await open(flowPage)).html(), /<section id="([^"]*)" class="list-group"/g);
    assert.equal(ids.length, stages.length);
    for (const name of ids) browser.showElement(`#${name}`);
    for (const [at, { order }] of stages.entries()) {
      await browser.press(`${flowPage}?stage=${order}`);
      assert.equal(browser.scrolled.at(-1), `#${ids[at]}`);
    }
  });

  test("the page of all flows names every stage of every flow", async () => {
    const names = partsOf(
      (await open("#/vocabulary/flows")).html(),
      /<li data-hue="[^"]*"><span class="stop">.*?<\/span>(.*?)<\/li>/gs,
    );
    assert.deepEqual(
      names,
      manifest.vocabFlows.flatMap(({ stages }) =>
        stages.map(({ name }) => renderToStaticMarkup(name)),
      ),
    );
  });
});
