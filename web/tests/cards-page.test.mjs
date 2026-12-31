import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open } = setupPages();

describe("the page Cards", () => {
  test("shows every card once, with a switch of its name", async () => {
    const page = await open("#/cards");
    await page.change(({ cards }) => cards.setTemporaryRules("Use tabs."));
    const html = page.html();
    const rows = [...html.matchAll(/data-card="([^"]+)"/g)].map(([, slug]) => slug);
    assert.equal(rows.length, manifest.cards.length);
    assert.deepEqual(new Set(rows), new Set(manifest.cards.map(({ slug }) => slug)));
    assert.equal(html.match(/role="switch"/g).length, rows.length + 1, "the cards and your rules");
  });

  test("the address of a card opens its text", async () => {
    const [card, other] = manifest.cards;
    const html = (await open(`#/cards/${card.slug}`)).html();
    const rowOf = (slug) => html.slice(html.indexOf(`data-card="${slug}"`)).split("data-card=")[1];
    assert.match(rowOf(card.slug), /aria-expanded="true"/);
    assert.doesNotMatch(rowOf(other.slug), /aria-expanded="true"/);
  });
});
