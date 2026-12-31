import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  ALL_CARD_STAGES,
  ANYTIME_CARD_STAGE,
  composeCombinedCards,
  filterCards,
  groupCardsByStage,
  groupLifecycleCards,
  parseCardsHashRoute,
  resolveCardSlugs,
  resolveCardStageParam,
  selectAnytimeCards,
  serializeCardsHashRoute,
} from "../src/domain/cards.ts";
import { manifest } from "./support.mjs";

describe("injectable prompt cards domain", () => {
  test("groups lifecycle cards in canonical 0-to-5 order and separates Anytime controls", () => {
    const groups = groupLifecycleCards(manifest.cards);
    const anytime = selectAnytimeCards(manifest.cards);

    assert.deepEqual(
      groups.map((g) => g.stage),
      ALL_CARD_STAGES.filter((s) => s !== ANYTIME_CARD_STAGE),
    );
    assert.ok(anytime.length >= 4);
    const totalGrouped = groups.reduce((sum, g) => sum + g.cards.length, 0);
    assert.equal(totalGrouped + anytime.length, manifest.cards.length);
  });

  test("lists the cards of each stage by title, whatever order they come in", () => {
    const titles = groupCardsByStage([...manifest.cards].reverse()).map((group) => ({
      stage: group.stage,
      titles: group.cards.map((card) => card.title),
    }));

    assert.deepEqual(
      titles.map((group) => group.stage),
      ALL_CARD_STAGES,
    );
    for (const group of titles) {
      assert.deepEqual(
        group.titles,
        [...group.titles].sort((a, b) => a.localeCompare(b, "en")),
        group.stage,
      );
    }
  });

  test("filters cards by stage and search terms across title, slug, trigger, and payload", () => {
    const designOnly = filterCards(manifest.cards, { query: "", stage: "2 Design" });
    assert.ok(designOnly.length >= 2);
    assert.ok(designOnly.every((card) => card.stage === "2 Design"));

    const browserHits = filterCards(manifest.cards, { query: "viewport console", stage: "all" });
    assert.deepEqual(
      browserHits.map((card) => card.slug),
      ["live-browser-qa"],
    );

    const noHits = filterCards(manifest.cards, { query: "live-browser-qa", stage: "Anytime" });
    assert.deepEqual(noHits, []);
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

  test("normalizes card route params, slugs, and round-trips serialization", () => {
    assert.equal(resolveCardStageParam("2 design"), "2 Design");
    assert.equal(resolveCardStageParam("anytime"), "Anytime");
    assert.equal(resolveCardStageParam("bogus"), "all");
    assert.deepEqual(resolveCardSlugs(manifest.cards, ["align-first", "missing", "align-first"]), [
      "align-first",
    ]);

    assert.equal(serializeCardsHashRoute("all", []), "#/cards");
    assert.equal(
      serializeCardsHashRoute("3 Implement", ["cut-waste", "clean-cutover"]),
      "#/cards?stage=3%20Implement&sel=cut-waste,clean-cutover",
    );

    const parsed = parseCardsHashRoute(
      [],
      new URLSearchParams("stage=anytime&sel=autonomy-go,bogus"),
      manifest.cards,
    );
    assert.deepEqual(parsed, { stage: "Anytime", sel: ["autonomy-go"], notice: null });
  });
});
