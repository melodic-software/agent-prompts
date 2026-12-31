import assert from "node:assert/strict";
import { describe, test } from "node:test";

import learning from "../config/learning.json" with { type: "json" };
import { href } from "../src/domain/addresses.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { manifest } from "../tests/support.mjs";
import { setupBrowser, titleOf } from "./browser.mjs";

const { vocabDomains, vocabularies } = manifest;
const addressOf = ({ domainSlug, slug }) => href({ kind: "vocab-list", domainSlug, slug });
const LISTS_BY_ADDRESS = new Map(vocabularies.map((list) => [addressOf(list), list]));

const { open } = setupBrowser();

describe("the overview of all lists", { concurrency: true }, () => {
  const choose = (page, label, option) =>
    page.getByRole("combobox", { name: label, exact: true }).selectOption({ value: option });
  const readLists = async (page) => {
    const links = page.getByRole("main").getByRole("listitem").getByRole("link");
    const addresses = await links.evaluateAll((found) => found.map((a) => a.getAttribute("href")));
    return addresses.map((address) => LISTS_BY_ADDRESS.get(address));
  };

  test("a filter leaves the lists of one domain, also after a reload", async (t) => {
    const page = await open(t, { kind: "vocab-lists" });
    const { slug } = vocabDomains[0];
    const expected = vocabularies.filter(({ domainSlug }) => domainSlug === slug);
    await choose(page, "Domain", slug);
    assert.deepEqual(new Set(await readLists(page)), new Set(expected));
    await page.reload();
    await titleOf(page, "Vocabulary").waitFor();
    assert.deepEqual(new Set(await readLists(page)), new Set(expected));
  });

  test("Most terms puts the longest lists first and keeps every list", async (t) => {
    const page = await open(t, { kind: "vocab-lists" });
    await choose(page, "Sort", "-terms");
    const shown = await readLists(page);
    const counts = shown.map(({ termCount }) => termCount);
    assert.deepEqual(
      counts,
      counts.toSorted((a, b) => b - a),
    );
    assert.deepEqual(new Set(shown), new Set(vocabularies));
  });
});

describe("learning links", { concurrency: true }, () => {
  const [list] = vocabularies;
  const [section] = parseVocabSections(list.content);
  const term = section.items[0].lead.replaceAll("`", "");
  const route = { kind: "vocab-list", domainSlug: list.domainSlug, slug: list.slug };
  const linkOf = (page) => page.getByRole("link", { name: `Learn: ${term}`, exact: true });

  test("a term leads to the learning service in a new tab, with its field", async (t) => {
    const page = await open(t, route);
    const { ask } = learning.services.find(({ id }) => id === learning.defaultService);
    const [tab] = await Promise.all([page.context().waitForEvent("page"), linkOf(page).click()]);
    await tab.waitForURL((url) => url.href.startsWith(ask.replace("{question}", "")));
    const question = new URL(tab.url()).searchParams.get("q");
    for (const words of [term, list.title, section.title]) assert.ok(question.includes(words));
    assert.equal(new URL(page.url()).hash, href(route));
  });

  test("the switch hides them until it is on again, also after a reload", async (t) => {
    const page = await open(t, route);
    await page.getByRole("button", { name: `More questions: ${term}`, exact: true }).click();
    const learningSwitch = page.getByRole("switch", { name: "Learning links" });
    await learningSwitch.click();
    await linkOf(page).waitFor({ state: "detached" });
    await page.reload();
    await learningSwitch.waitFor();
    assert.equal(await page.getByRole("link", { name: /^Learn: / }).count(), 0);
    await learningSwitch.click();
    await linkOf(page).waitFor();
  });
});
