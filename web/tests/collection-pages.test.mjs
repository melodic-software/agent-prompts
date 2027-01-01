import assert from "node:assert/strict";
import { before, describe, test } from "node:test";

import { createElement } from "react";

import { href, isInLibrary } from "../src/domain/addresses.ts";
import { searchFor } from "../src/domain/collectionView.ts";
import { startComponentServer } from "./component-server.mjs";
import { act } from "./hook-harness.mjs";
import { setupPages } from "./page-harness.mjs";
import { findVocab, makeLocalVocab, manifest } from "./support.mjs";

const { fakes, browser, open } = setupPages();
const load = startComponentServer();

const [DOMAIN] = manifest.vocabDomains;
const FAMILY = { kind: "vocab-lists", filter: { family: DOMAIN.familySlug } };

const mainOf = (html) => /<main.*<\/main>/s.exec(html)[0].replaceAll("<!-- -->", "");
const countIn = (html, pattern) => [...html.matchAll(pattern)].length;
const linkTo = ({ domainSlug, slug }) => `href="#/vocabulary/${domainSlug}/${slug}"`;

async function openWith(address, view = "") {
  const [path, query] = address.split("?");
  const all = [query, view].filter(Boolean).join("&");
  const page = await open(all ? `${path.replace(/vocabulary$/, "vocabulary/lists")}?${all}` : path);
  return mainOf(page.html());
}

describe("the overview of the vocabulary", () => {
  test("shows families, in them their domains, and in these every list", async () => {
    const html = await openWith("#/vocabulary");
    const bands = html.split('<section class="collection-band"').slice(1);
    assert.equal(bands.length, new Set(manifest.vocabDomains.map((d) => d.familySlug)).size);
    for (const { slug, title, familySlug } of manifest.vocabDomains) {
      const family = href({ kind: "vocab-lists", filter: { family: familySlug } });
      const band = bands.find((part) => part.includes(`<h2><a href="${family}"`));
      const box = band
        .split('<section class="collection-box"')
        .find((part) => part.includes(`<a href="#/vocabulary/domains/${slug}">`));
      assert.match(box, /<header><svg class="icon /, `${title} has no icon`);
      const docs = manifest.vocabularies.filter(({ domainSlug }) => domainSlug === slug);
      assert.deepEqual(
        docs.filter((doc) => !box.includes(linkTo(doc))),
        [],
      );
      assert.equal(countIn(box, /<li /g), docs.length);
    }
  });

  test("says which lists are on", async () => {
    const doc = findVocab("usability");
    const page = await open("#/vocabulary");
    await page.change(({ lists }) => lists.setOn([doc.slug], true));
    const html = mainOf(page.html());
    assert.equal(countIn(html, /<a [^>]*data-on="true"/g), 1);
    assert.match(html, new RegExp(`${linkTo(doc)} data-on="true"`));
  });

  test("an address with a filter shows its lists and leads back to all of them", async () => {
    const html = await openWith(href(FAMILY));
    const inFamily = manifest.vocabularies.filter((d) => d.familySlug === DOMAIN.familySlug);
    assert.equal(countIn(html, /<li data-hue=/g), inFamily.length);
    assert.ok(html.includes(`${inFamily.length} of ${manifest.vocabularies.length} lists`));
    assert.match(html, /<a class="collection-chip" href="#\/vocabulary">/);
  });

  test("the filter of an address goes along with one that was chosen on the page", async () => {
    const html = await openWith(href(FAMILY), "scope=Web");
    const expected = manifest.vocabularies.filter(
      ({ familySlug, scope }) => familySlug === DOMAIN.familySlug && scope.includes("Web"),
    );
    assert.equal(countIn(html, /<li data-hue=/g), expected.length);
  });

  test("filters say how many lists each value has", async () => {
    const html = await openWith("#/vocabulary");
    for (const { title, vocabCount } of manifest.vocabDomains) {
      assert.ok(html.includes(`>${title.replaceAll("&", "&amp;")} (${vocabCount})</option>`));
    }
  });

  test("one list from A to Z shows the sign of each domain", async () => {
    const html = await openWith("#/vocabulary", "group=none");
    assert.equal(countIn(html, /<li data-hue=/g), manifest.vocabularies.length);
    assert.equal(
      countIn(html, /<li data-hue="[^"]*"><a [^>]*><svg/g),
      manifest.vocabularies.length,
    );
  });

  test("an empty result says why and how to go on", async () => {
    const html = await openWith("#/vocabulary", "find=zzzz&domain=ux");
    assert.ok(html.includes("No lists fit “zzzz”."));
    assert.match(html, /<button[^>]*>Show all lists<\/button>/);
    assert.doesNotMatch(html, /Without “/);
  });

  test("an address whose filters nothing fits still leads to all lists", async () => {
    const stranger = manifest.vocabDomains.find((d) => d.familySlug !== DOMAIN.familySlug);
    const filter = { domain: stranger.slug, family: DOMAIN.familySlug };
    const html = await openWith(href({ kind: "vocab-lists", filter }));
    assert.ok(html.includes("No lists fit these filters."));
    assert.match(html, /<button[^>]*>Without “Domain: [^”]*”: \d+ lists?<\/button>/);
    assert.match(html, /<a class="button" href="[^"]*domain=[^"]*">Without “Family: /);
    assert.match(html, /<a class="button" href="#\/vocabulary">Show all lists<\/a>/);
    assert.match(html, /Clear search and filters/);
  });

  test("the filter of an address goes without the search, the order and the groups", async () => {
    const view = "find=design&sort=-terms&group=domain";
    const kept = `href="#/vocabulary/lists?${view.replaceAll("&", "&amp;")}"`;
    const found = await openWith(href(FAMILY), `${view}&page=2`);
    assert.ok(found.includes(`<a class="collection-chip" ${kept}>`));

    const { title, familySlug } = findVocab("usability");
    const other = manifest.vocabDomains.find((d) => d.familySlug !== familySlug);
    const search = `find=${encodeURIComponent(title)}`;
    const filter = { family: other.familySlug, domain: findVocab("usability").domainSlug };
    const missed = await openWith(href({ kind: "vocab-lists", filter }), search);
    assert.match(
      missed,
      new RegExp(`<a class="button" href="[^"]*domain=[^"]*&amp;${search}">Without “Family: `),
    );
  });

  test("no pages while everything stands on one", async () => {
    assert.doesNotMatch(await openWith("#/vocabulary"), /collection-pages/);
  });
});

describe("what is set on a collection stands in its address", () => {
  const addressOf = ({ app }) => href(app.route);
  const parts = { sort: "-terms", find: "design" };

  test("a link opens the same view again", async () => {
    const page = await open("#/vocabulary/lists?domain=ux&find=design&sort=-terms");
    assert.equal(page.app.route.filter.domain, "ux");
    assert.deepEqual(Object.fromEntries(new URLSearchParams(page.app.route.view)), parts);
    assert.equal(addressOf(page), "#/vocabulary/lists?domain=ux&find=design&sort=-terms");
    assert.match(mainOf(page.html()), /<input[^>]*value="design"/);
  });

  test("a change replaces the address without another visit of the page", async () => {
    const page = await open("#/vocabulary");
    await page.change(({ restate }) => restate({ kind: "vocab-lists", view: "find=a" }));
    assert.equal(addressOf(page), "#/vocabulary/lists?find=a");
    await page.change(({ restate }) => restate({ kind: "vocab-lists", view: "" }));
    assert.equal(addressOf(page), "#/vocabulary");
  });

  test("your own lists can be a filter, but not a link for others", async () => {
    const page = await open("#/vocabulary/lists?domain=local");
    assert.equal(page.app.route.filter.domain, "local");
    assert.equal(isInLibrary(page.app.route, manifest), false);
  });

  test("every filter that is offered can be opened by its address", async (t) => {
    const scopes = [["Local"], ["web"], ["Law, tax"], [" Farm "]];
    const localVocabs = scopes.map((scope, at) =>
      makeLocalVocab({ id: `local-list-${at}`, slug: `local-list-${at}`, scope }),
    );
    fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify({ localVocabs }));
    t.after(() => fakes.localStorage.clear());
    const readOptions = (html, label) => {
      const [, menu] = new RegExp(`<select aria-label="${label}".*?>(.*?)</select>`, "s").exec(
        html,
      );
      return [...menu.matchAll(/<option value="([^"]+)"( selected="")?/g)];
    };
    const start = await openWith("#/vocabulary");
    for (const [label, id] of [
      ["Domain", "domain"],
      ["Scope", "scope"],
    ]) {
      const values = readOptions(start, label).map(([, value]) => value);
      assert.ok(id === "domain" || scopes.flat().every((scope) => values.includes(scope)));
      for (const value of values) {
        const page = await open(href({ kind: "vocab-lists", filter: { [id]: value } }));
        assert.deepEqual(page.app.route.filter, { [id]: value });
        const chosen = readOptions(mainOf(page.html()), label).filter(([, , isOn]) => isOn);
        assert.deepEqual(
          chosen.map(([, name]) => name),
          [value],
        );
      }
    }
  });

  test("a scope of your own lists is not a link for others", () => {
    const isShared = (scope) => isInLibrary({ kind: "vocab-lists", filter: { scope } }, manifest);
    assert.deepEqual([isShared("Local"), isShared("Web")], [false, true]);
  });

  test("a value that does not exist counts as not set", async () => {
    const html = await openWith("#/vocabulary", "sort=nonsense&page=-3&group=xyzzy");
    assert.equal(html, await openWith("#/vocabulary"));
  });

  test("the presets of one domain have an address of their own", async () => {
    const page = await open("#/vocabulary/presets?in=ux&sort=-lists");
    assert.equal(addressOf(page), "#/vocabulary/presets?in=ux&sort=-lists");
  });

  test("a menu names every value that its address asks for", async () => {
    const [a, b] = manifest.vocabDomains;
    const readMenu = (html) => /<select aria-label="Domain".*?<\/select>/s.exec(html)[0];
    const both = readMenu(await openWith("#/vocabulary/presets", `in=${a.slug},${b.slug}`));
    const [[, name], ...others] = [...both.matchAll(/selected="">(.*?)<\/option>/g)];
    assert.deepEqual(others, []);
    const titles = name.replaceAll("&amp;", "&").split(", ");
    assert.deepEqual(new Set(titles), new Set([a.title, b.title]));
    const one = readMenu(await openWith("#/vocabulary/presets", `in=${a.slug}`));
    assert.equal(countIn(one, /<option /g), countIn(both, /<option /g) - 1);
  });
});

function PageProbe({ page, onRender }) {
  onRender(page().props.children[0].props.collection);
  return null;
}

function AppProbe({ useApp, AppContext, Page, onRender }) {
  const app = useApp();
  const page = () => Page({ route: app.route });
  return createElement(AppContext, { value: app }, createElement(PageProbe, { page, onRender }));
}

describe("the search of a collection", () => {
  let AppContext;
  let pages;
  let useAppState;
  let createRoot;

  before(async () => {
    ({ AppContext } = await load("frame/AppContext.tsx"));
    const { AllLists } = await load("vocabulary/AllLists.tsx");
    const { PresetsPage } = await load("vocabulary/PresetPages.tsx");
    pages = { "#/vocabulary": AllLists, "#/vocabulary/presets": PresetsPage };
    ({ useAppState } = await import("../src/state/useAppState.ts"));
    ({ createRoot } = await import("react-dom/client"));
  });

  async function openSearch(t, address) {
    let collection;
    const props = {
      AppContext,
      Page: pages[address],
      useApp: () => useAppState(manifest),
      onRender: (rendered) => {
        collection = rendered;
      },
    };
    fakes.sessionStorage.clear();
    browser.openAt(address);
    const root = createRoot(new fakes.Element(fakes.document));
    t.after(() => act(() => root.unmount()));
    await act(() => root.render(createElement(AppProbe, props)));
    return {
      query: () => collection.view.query,
      type: (query) => act(() => collection.change(searchFor(collection.view, query))),
    };
  }

  for (const address of ["#/vocabulary", "#/vocabulary/presets"]) {
    test(`keeps every character that is typed at ${address}`, async (t) => {
      const { query, type } = await openSearch(t, address);
      for (const typed of ["foo", "foo ", "foo bar", "foo bar ", "foo bar b", "it's (new)! "]) {
        await type(typed);
        assert.equal(query(), typed);
      }
    });

    test(`follows another address at ${address}`, async (t) => {
      const { query, type } = await openSearch(t, address);
      await type("foo bar ");
      const lists = address.replace(/vocabulary$/, "vocabulary/lists");
      await browser.typeAddress(`${lists}?find=other+words`);
      assert.equal(query(), "other words");
    });
  }
});

describe("the presets", () => {
  const savePresets = (t, customVocabPresets) => {
    fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify({ customVocabPresets }));
    t.after(() => fakes.localStorage.clear());
  };

  test("an own one without an id of its own offers no link", async (t) => {
    savePresets(t, [{ name: "Secret client", slugs: ["usability"] }]);
    const offersLink = (html) => html.includes("Opens this page with the lists that are on.");
    const own = await open("#/vocabulary/presets?preset=custom-secret%20client");
    assert.equal(own.title(), "Secret client");
    assert.equal(offersLink(own.html()), false);
    const shipped = await open(`#/vocabulary/presets?preset=${manifest.vocabPresets[0].id}`);
    assert.equal(offersLink(shipped.html()), true);
  });

  test("one whose lists are all gone counts as missing at its address", async (t) => {
    savePresets(t, [{ id: "zzz-qqq", name: "Zzz", slugs: ["gone"] }]);
    const page = await open("#/vocabulary/presets?preset=zzz-qqq");
    assert.equal(page.app.route.kind, "vocab-presets");
    assert.equal(page.app.placeNotice.text, "There is no preset “zzz-qqq”.");
    assert.equal(page.title(), "Presets");
  });

  test("stand from A to Z with their number of lists and a copy of each", async () => {
    const html = await openWith("#/vocabulary/presets");
    const names = [...html.matchAll(/<b>(.*?)<\/b>/g)].map(([, name]) => name);
    const { compare } = new Intl.Collator("en", { sensitivity: "base", numeric: true });
    assert.deepEqual(names, [...names].sort(compare));
    assert.equal(names.length, manifest.vocabPresets.length);
    assert.equal(countIn(html, /class="copy-button"/g), names.length);
  });

  test("in groups, each has the sign of its domain", async () => {
    const html = await openWith("#/vocabulary/presets", "group=domain");
    const groups = new Set(manifest.vocabPresets.map(({ domainSlug }) => domainSlug));
    assert.equal(countIn(html, /class="collection-band"[^>]*><header><svg/g), groups.size);
  });

  test("a hundred and more come in pages", async () => {
    const page = await open("#/vocabulary");
    for (let at = 0; at < 60; at += 1) {
      await page.change(({ vocab }) => vocab.saveCustomPreset(`Mine ${at}`, ["usability"]));
    }
    await page.change(({ go }) => go({ kind: "vocab-presets" }));
    const html = mainOf(page.html());
    const total = manifest.vocabPresets.length + 60;
    assert.ok(html.includes(`${total} presets, 1 to 100 shown`));
    assert.match(html, /aria-label="Page 1" aria-current="page"/);
    assert.match(html, /aria-label="Page before" disabled/);
  });

  test("the page of a preset shows its lists under their domains", async () => {
    const preset = manifest.vocabPresets.find(({ domainSlug }) => domainSlug === null);
    const html = await openWith(`#/vocabulary/presets?preset=${preset.id}`);
    const domains = new Set(preset.slugs.map((slug) => findVocab(slug).domainSlug));
    assert.equal(countIn(html, /class="collection-band"/g), domains.size);
    for (const slug of preset.slugs) assert.ok(html.includes(linkTo(findVocab(slug))));
  });
});
