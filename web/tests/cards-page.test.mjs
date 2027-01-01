import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { ALL_CARD_STAGES } from "../src/domain/cards.ts";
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

  test("every stage is a group of its own with its cards from A to Z", async () => {
    const html = (await open("#/cards")).html();
    const groups = html.split("data-stage=").slice(1);
    assert.deepEqual(
      groups.map((group) => group.match(/^"([^"]+)"/)[1]),
      ALL_CARD_STAGES.filter((stage) => manifest.cards.some((card) => card.stage === stage)),
    );
    for (const group of groups) {
      const [, stage] = group.match(/^"([^"]+)"/);
      const shown = [...group.matchAll(/data-card="([^"]+)"/g)].map(([, slug]) => slug);
      const expected = manifest.cards
        .filter((card) => card.stage === stage)
        .toSorted((a, b) => a.title.localeCompare(b.title, "en"))
        .map(({ slug }) => slug);
      assert.deepEqual(shown, expected, stage);
    }
  });

  test("a card that is on is marked, and stays in its place", async () => {
    const page = await open("#/cards");
    const orderOf = () => [...page.html().matchAll(/data-card="([^"]+)"/g)].map(([, slug]) => slug);
    const before = orderOf();
    const { slug } = manifest.cards.at(-1);
    await page.change(({ cards }) => cards.toggleSelect(slug));
    const marked = [
      ...page.html().matchAll(/<div class="row" data-on="true" data-card="([^"]+)"/g),
    ];
    assert.deepEqual(
      marked.map(([, on]) => on),
      [slug],
    );
    assert.deepEqual(orderOf(), before);
  });

  test("the address of a card opens its text", async () => {
    const [card, other] = manifest.cards;
    const html = (await open(`#/cards/${card.slug}`)).html();
    const rowOf = (slug) => html.slice(html.indexOf(`data-card="${slug}"`)).split("data-card=")[1];
    assert.match(rowOf(card.slug), /aria-expanded="true"/);
    assert.doesNotMatch(rowOf(other.slug), /aria-expanded="true"/);
  });
});
