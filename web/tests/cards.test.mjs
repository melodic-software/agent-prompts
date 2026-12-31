import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  ALL_CARD_STAGES,
  composeCombinedCards,
  composeSessionAddendum,
  groupCardsByStage,
  resolveCardSlugs,
  resolveCardStageParam,
} from "../src/domain/cards.ts";
import { manifest } from "./support.mjs";

describe("injectable prompt cards domain", () => {
  test("every card stands in the group of its stage, in the order in which it is copied", () => {
    const groups = groupCardsByStage([...manifest.cards].reverse());
    assert.deepEqual(
      groups.map(({ stage }) => stage),
      ALL_CARD_STAGES,
    );
    const shown = groups.flatMap(({ cards }) => cards.map(({ slug }) => slug));
    const copied = composeCombinedCards(manifest.cards, shown).ordered.map(({ slug }) => slug);
    assert.deepEqual(shown, copied);
    assert.equal(shown.length, manifest.cards.length);
  });

  test("composes combined cards in canonical stage order regardless of click order", () => {
    const deliver = manifest.cards.find((card) => card.stage === "5 Deliver");
    const discover = manifest.cards.find((card) => card.stage === "0 Discover");
    const anytime = manifest.cards.find((card) => card.stage === "Anytime");
    assert.ok(deliver && discover && anytime);

    const combined = composeCombinedCards(manifest.cards, [
      anytime.slug,
      deliver.slug,
      discover.slug,
      discover.slug,
    ]);
    assert.deepEqual(
      combined.ordered.map((card) => card.slug),
      [discover.slug, deliver.slug, anytime.slug],
    );
    assert.equal(combined.totalWords, discover.words + deliver.words + anytime.words);
    assert.equal(
      combined.text,
      [discover.content.trim(), deliver.content.trim(), anytime.content.trim()].join("\n\n"),
    );
  });

  test("a stage and a card are known by their names in an address", () => {
    assert.equal(resolveCardStageParam("2 design"), "2 Design");
    assert.equal(resolveCardStageParam("anytime"), "Anytime");
    assert.equal(resolveCardStageParam("bogus"), "all");
    assert.deepEqual(resolveCardSlugs(manifest.cards, ["align-first", "missing", "align-first"]), [
      "align-first",
    ]);
  });

  test("the own rules stand last, under their heading, and only when there are some", () => {
    const [card] = manifest.cards;
    const text = composeSessionAddendum(manifest.cards, [card.slug], " - mine \n");
    assert.equal(text, `${card.content.trim()}\n\n## My rules\n\n- mine`);
    assert.equal(composeSessionAddendum(manifest.cards, [], "  \n"), "");
  });
});
