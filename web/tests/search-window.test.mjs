import assert from "node:assert/strict";
import { afterEach, before, describe, test } from "node:test";

import { href } from "../src/domain/addresses.ts";
import { parseAddress } from "../src/domain/routing.ts";
import { search } from "../src/domain/search.ts";
import { indexLibrary } from "../src/domain/searchIndex.ts";
import { startComponentServer } from "./component-server.mjs";
import { setupLiveParts } from "./live-part.mjs";
import { setupPages } from "./page-harness.mjs";
import { findVocab, manifest } from "./support.mjs";

const { open } = setupPages();
const { open: openPart, close } = setupLiveParts();
afterEach(close);
const load = startComponentServer();
let targets;
let grouping;
let looks;
let texts;

before(async () => {
  targets = await load("search/hitTargets.ts");
  grouping = await load("search/groupHits.ts");
  looks = await load("search/hitLooks.ts");
  texts = await load("search/hitTexts.ts");
});

const index = indexLibrary(manifest);
const own = { allVocabs: manifest.vocabularies, allVocabPresets: manifest.vocabPresets };
const shelf = { manifest, localPrompts: [], localVocabs: [], customVocabPresets: [] };

const things = { allPrompts: manifest.prompts, allProfiles: [], cards: {}, vocab: own };

describe("a hit", () => {
  test("of every kind in the library has the look of its place and a preview", () => {
    for (const item of index.filter(({ id }) => id !== "general")) {
      const hit = { item, passages: [] };
      const { look, label } = looks.placeOfHit(hit, own);
      assert.ok(look.hue && look.icon, item.name);
      assert.ok(label || looks.KIND_SIGNS[item.kind].title, item.name);
      assert.ok(texts.previewOf(hit, things).trim(), item.name);
    }
  });

  test("shows the part of the text where the words were found", () => {
    const [hit] = search(index, "message hierarchy", { kinds: ["vocabulary"] }).hits.filter(
      ({ passages }) => passages[0]?.section,
    );
    const [first] = texts.previewOf(hit, things).split("\n");
    assert.equal(first, `## ${hit.passages[0].section.title}`);
  });

  test("keeps a first heading that says something else than the name", () => {
    const item = { kind: "own-rules", id: "own-rules", name: "Your rules", own: true };
    const previewOf = (temporaryRules) =>
      texts.previewOf({ item, passages: [] }, { ...things, cards: { temporaryRules } });
    assert.equal(previewOf("# Deployment policy\n\n- a"), "# Deployment policy\n\n- a");
    assert.equal(previewOf("# Your rules\n\n- a"), "- a");
  });

  test("shows the part under a heading with code in it", () => {
    const item = { kind: "own-rules", id: "own-rules", name: "Your rules", own: true };
    const cards = { temporaryRules: "- a\n\n## Use `git` well\n\n- b" };
    const passages = [{ section: { id: "use-git-well", title: "Use git well" } }];
    const preview = texts.previewOf({ item, passages }, { ...things, cards });
    assert.equal(preview, "## Use `git` well\n\n- b");
  });

  test("of every kind in the library opens a page that exists", () => {
    const lost = index
      .map((item) => href(targets.routeOf({ item, passages: [] }, manifest.vocabularies)))
      .filter((address) => parseAddress(address, shelf)?.missing !== null);
    assert.deepEqual(lost, []);
  });

  test("can be copied, unless it is a flow", () => {
    const without = index.filter((item) => targets.copyOf({ item, passages: [] }, own) === null);
    assert.deepEqual([...new Set(without.map(({ kind }) => kind))], ["flow"]);
  });
});

describe("hits by kind", () => {
  test("start with the best hit and leave no kind out", () => {
    const { groups, total } = grouping.groupHits(index, "test");
    assert.equal(groups[0].hits[0].item, search(index, "test").hits[0].item);
    assert.equal(
      groups.reduce((sum, group) => sum + group.total, 0),
      total,
    );
    assert.ok(groups.every(({ hits }) => hits.length > 0 && hits.length <= 5));
  });

  test("show all of a kind that is open", () => {
    const { groups } = grouping.groupHits(index, "test", ["vocabulary"]);
    const lists = groups.find(({ kind }) => kind === "vocabulary");
    assert.ok(lists.total > 20);
    assert.equal(lists.hits.length, lists.total);
  });

  test("are the nearest ones when nothing has all the words", () => {
    const { groups, total } = grouping.groupHits(index, "hierarchy zzzz");
    assert.equal(total, 0);
    assert.ok(groups.length > 0);
  });
});

describe("the window Search", () => {
  test("shows the hits of its words with the best one marked", async () => {
    const page = await open("#/");
    await page.change(({ openWindow }) => openWindow({ kind: "search", query: "unbounded" }));
    const { hits, total } = search(index, "unbounded", { limit: 20 });
    assert.match(page.window(), new RegExp(`${total} hits?.*${hits[0].item.name}`));
    assert.equal(page.html().match(/data-marked/g).length, 1);
  });

  test("marks the pasted lists first, so that Enter switches them on", async () => {
    const page = await open("#/");
    const query = "usability, layout";
    await page.change(({ openWindow }) => openWindow({ kind: "search", query }));
    const marked = page.html().match(/<[^>]*data-marked[^>]*>/g);
    assert.equal(marked.length, 1);
    assert.match(marked[0], /class="hit pasted"/);

    const part = await openPart("search/SearchWindow.tsx", "SearchWindow");
    await part.type("Search", query);
    const titles = query.split(", ").map((slug) => findVocab(slug).title);
    await part.press(`Switch on these 2 lists${titles.join(", ")}`);
    assert.deepEqual(part.app.lists.on, ["usability", "layout"]);
    assert.equal(part.app.route.kind, "vocab-lists");
  });

  test("words without commas stay a search, even when each names a list", async () => {
    const page = await open("#/");
    await page.change(({ openWindow }) =>
      openWindow({ kind: "search", query: "usability layout" }),
    );
    assert.doesNotMatch(page.html(), /hit pasted/);
  });
});
