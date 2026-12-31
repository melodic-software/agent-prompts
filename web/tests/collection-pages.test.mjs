import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { canBeShared, href } from "../src/domain/addresses.ts";
import { setupPages } from "./page-harness.mjs";
import { findVocab, manifest } from "./support.mjs";

const { open } = setupPages();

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
    assert.equal(canBeShared(page.app.route), false);
  });

  test("a value that does not exist counts as not set", async () => {
    const html = await openWith("#/vocabulary", "sort=nonsense&page=-3&group=xyzzy");
    assert.equal(html, await openWith("#/vocabulary"));
  });

  test("the presets of one domain have an address of their own", async () => {
    const page = await open("#/vocabulary/presets?in=ux&sort=-lists");
    assert.equal(addressOf(page), "#/vocabulary/presets?in=ux&sort=-lists");
  });
});

describe("the presets", () => {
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
