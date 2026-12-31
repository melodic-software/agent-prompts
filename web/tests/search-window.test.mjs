import assert from "node:assert/strict";
import { before, describe, test } from "node:test";

import { href } from "../src/domain/addresses.ts";
import { parseAddress } from "../src/domain/routing.ts";
import { search } from "../src/domain/search.ts";
import { indexLibrary } from "../src/domain/searchIndex.ts";
import { startComponentServer } from "./component-server.mjs";
import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open } = setupPages();
const load = startComponentServer();
let targets;

before(async () => {
  targets = await load("search/hitTargets.ts");
});

const index = indexLibrary(manifest);
const own = { allVocabs: manifest.vocabularies, allVocabPresets: manifest.vocabPresets };
const shelf = { manifest, localPrompts: [], localVocabs: [], customVocabPresets: [] };

describe("a hit", () => {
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

describe("the window Search", () => {
  test("shows the hits of its words with the best one marked", async () => {
    const page = await open("#/");
    await page.change(({ openWindow }) => openWindow({ kind: "search", query: "unbounded" }));
    const { hits, total } = search(index, "unbounded", { limit: 20 });
    assert.match(page.window(), new RegExp(`${total} hits?.*${hits[0].item.name}`));
    assert.equal(page.html().match(/data-marked/g).length, 1);
  });
});
