import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { resolveFlowStageSlugs } from "../src/domain/vocabulary.ts";
import { stageLook } from "../src/look/look.ts";
import { chooseLists, otherListCopies } from "../src/vocabulary/listCopies.ts";
import { setupPages } from "./page-harness.mjs";
import { findVocab, makeLocalVocab, manifest } from "./support.mjs";

const { browser, fakes, open } = setupPages();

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
    for (const [main, terms] of [[whole], [some, { [slug]: ids }]]) {
      const chosen = { slugs: [slug], ...(terms ? { terms } : {}) };
      const forms = otherListCopies(app, chosen, route, main);
      const requests = [main, ...forms.flatMap(({ request }) => request ?? [])];
      const texts = requests.map((request) => app.copies.preview(request).text);
      assert.ok(texts.length > 5);
      assert.equal(new Set(texts).size, texts.length);
    }
  });

  test("the addresses are those of whole lists, also while only some terms are ticked", async () => {
    const { slug, path, content } = findVocab("composition");
    const { app } = await open("#/vocabulary");
    const [{ id }] = parseVocabSections(content)[0].items;
    const forms = otherListCopies(app, { slugs: [slug], terms: { [slug]: [id] } }, app.route);
    const { request } = forms.find(({ label }) => label === "Addresses");
    const { text } = app.copies.preview(request);
    assert.ok(text.endsWith(`/main/${path}`), text);
  });

  test("an own list is not offered to others, and has no address", async (t) => {
    const own = makeLocalVocab({ id: "local-mine-1", slug: "local-mine-1" });
    fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify({ localVocabs: [own] }));
    t.after(() => fakes.localStorage.clear());
    const { app } = await open("#/vocabulary");
    const formsOf = (...slugs) => otherListCopies(app, { slugs }, app.route);
    const textsOf = (forms) =>
      forms.flatMap(({ request }) => (request ? app.copies.preview(request).text : []));
    const asksToPublish = (forms) => textsOf(forms).some((text) => /pull request/.test(text));
    const labelsOf = (forms) => forms.map(({ label }) => label);

    assert.ok(asksToPublish(formsOf("usability")));
    assert.ok(!asksToPublish(formsOf(own.slug)));
    assert.ok(!asksToPublish(formsOf("usability", own.slug)));
    assert.ok(!labelsOf(formsOf(own.slug)).includes("Addresses"));

    const mixed = formsOf("usability", own.slug).find(({ label }) => label === "Addresses");
    const { text } = app.copies.preview(mixed.request);
    assert.ok(text.includes(`/main/${findVocab("usability").path}`));
    assert.ok(text.includes("Custom term (local gloss)"));
  });

  test("a domain shows the presets that the filter of the presets finds for it", async () => {
    const presetsOf = (html) =>
      groupsIn(html).find(({ name }) => name === "Presets in this domain")?.lists ?? [];
    for (const { slug } of manifest.vocabDomains) {
      const page = await open(`#/vocabulary/domains/${slug}`);
      const filtered = (await open(`#/vocabulary/presets?in=${slug}`)).html();
      const names = partsOf(filtered, /<b>(.*?)<\/b>/g);
      const shown = presetsOf(page.html());
      assert.equal(shown.length, names.length, slug);
      assert.deepEqual(new Set(shown), new Set(names), slug);
    }
    const design = (await open("#/vocabulary/domains/design")).html();
    assert.ok(presetsOf(design).includes("UI Visual Polish"));
  });

  test("ticked terms become what the bar copies", async () => {
    const { domainSlug, slug, title, content } = findVocab("usability");
    const page = await open(`#/vocabulary/${domainSlug}/${slug}`);
    assert.match(page.bar(), new RegExp(`${title}.*Copy list`));
    const [term] = parseVocabSections(content)[0].items;
    await page.change(({ lists }) => lists.setTicks(slug, [term.id]));
    assert.match(page.bar(), /Copy 1 term/);
  });

  test("with every term ticked the bar takes the list and does not deny it", async () => {
    const { domainSlug, slug, content } = findVocab("usability");
    const ids = parseVocabSections(content).flatMap(({ items }) => items.map(({ id }) => id));
    const page = await open(`#/vocabulary/${domainSlug}/${slug}`);
    await page.change(({ lists }) => lists.setTicks(slug, ids.slice(1)));
    assert.match(page.html(), /not the whole list/);
    await page.change(({ lists }) => lists.setTicks(slug, ids));
    assert.match(page.bar(), /Copy list/);
    assert.match(page.bar(), /Untick all/);
    assert.doesNotMatch(page.html(), /not the whole list/);
  });

  test("an own list without terms shows its title once", async (t) => {
    const slug = "local-prose-1";
    const content = "# Plain prose\n\nSome words.\n\n## Part\n\nMore words.";
    const own = makeLocalVocab({ id: slug, slug, title: "Plain prose", content });
    fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify({ localVocabs: [own] }));
    t.after(() => fakes.localStorage.clear());
    const html = (await open(`#/vocabulary/local/${slug}`)).html();
    assert.match(html, /Some words\./);
    const headings = partsOf(html, /<h[1-6][^>]*>(.*?)<\/h[1-6]>/gs);
    assert.equal(headings.filter((words) => words.includes("Plain prose")).length, 1);
    assert.match(html, /<h2[^>]*>Part<\/h2>/);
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
