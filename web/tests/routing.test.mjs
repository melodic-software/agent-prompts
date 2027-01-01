import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  buildShareUrl,
  defaultPagesBaseUrl,
  href,
  isInLibrary,
  rulePathOf,
  tabOf,
} from "../src/domain/addresses.ts";
import { compareLabels, foldSearchText } from "../src/domain/filter.ts";
import { choosePlace, nameOfPage } from "../src/domain/nearestThing.ts";
import { parseAddress } from "../src/domain/routing.ts";
import {
  normalizeCustomPreset,
  normalizeLocalPrompts,
  normalizeLocalVocabs,
} from "../src/state/storage.ts";
import { MERGING_CARDS } from "../src/taxonomy.ts";
import { findPrompt, makeLocalVocab, manifest } from "./support.mjs";

const [CARD_A, CARD_B] = manifest.cards.map(({ slug }) => slug);
const [LIST_A, LIST_B] = manifest.vocabularies;
const [FLOW] = manifest.vocabFlows;
const [DOMAIN] = manifest.vocabDomains;
const [GUIDE] = manifest.guides;
const OWN_PROMPT = {
  ...findPrompt("audit-dependencies"),
  slug: "local-mine-1",
  title: "Weekly newsletter",
  isLocal: true,
};
const OWN_LIST = makeLocalVocab({ slug: "local-words-1", title: "Billing words" });
const OWN_PRESET = {
  id: "custom-1798745956049",
  name: "Mine",
  summary: "",
  slugs: [],
  domainSlug: null,
};
const shelf = {
  manifest,
  localPrompts: [OWN_PROMPT],
  localVocabs: [OWN_LIST],
  customVocabPresets: [OWN_PRESET],
};
const parse = (hash) => parseAddress(hash, shelf);
const GENERAL = { kind: "prompt", slug: "__general__" };
const ALL_LISTS = { kind: "vocab-lists" };

function everyRoute() {
  const { prompts, cards, rulesDocs, guides, vocabularies, vocabDomains } = manifest;
  return [
    GENERAL,
    ...[...prompts, OWN_PROMPT].map(({ slug }) => ({ kind: "prompt", slug })),
    { kind: "cards" },
    { kind: "cards", stage: "2 Design" },
    ...cards.map(({ slug }) => ({ kind: "cards", card: slug })),
    { kind: "own-rules" },
    ...rulesDocs.map(({ path }) => ({ kind: "rule", rulePath: rulePathOf(path) })),
    { kind: "rule", rulePath: "ROOT.md", section: "purpose" },
    ...guides.map(({ slug }) => ({ kind: "guide", slug })),
    { kind: "guide", slug: GUIDE.slug, section: "a-b" },
    ALL_LISTS,
    { kind: "vocab-lists", filter: { scope: "Web", domain: DOMAIN.slug, universal: true } },
    { kind: "vocab-lists", filter: { family: DOMAIN.familySlug } },
    ...vocabDomains.map(({ slug }) => ({ kind: "vocab-domain", domainSlug: slug })),
    ...[...vocabularies, OWN_LIST].map(({ slug, domainSlug }) => ({
      kind: "vocab-list",
      domainSlug,
      slug,
    })),
    { kind: "vocab-list", domainSlug: LIST_A.domainSlug, slug: LIST_A.slug, section: "core" },
    { kind: "vocab-presets" },
    ...[...manifest.vocabPresets, OWN_PRESET].map(({ id }) => ({
      kind: "vocab-preset",
      presetId: id,
    })),
    { kind: "vocab-flows" },
    ...manifest.vocabFlows.map(({ id }) => ({ kind: "vocab-flow", flowId: id })),
    { kind: "vocab-flow", flowId: FLOW.id, stage: 0 },
  ];
}

describe("the address of a page", () => {
  test("leads back to the same page, for every page, and no two pages share one", () => {
    const routes = everyRoute();
    const addresses = routes.map(href);
    for (const [at, route] of routes.entries()) {
      const { missing, unknown, ...found } = parse(addresses[at]);
      assert.deepEqual([found.route, missing, unknown], [route, null, []], addresses[at]);
    }
    assert.equal(new Set(addresses).size, addresses.length);
  });

  test("has a name for the title of the window and a tab", () => {
    for (const route of everyRoute()) {
      assert.ok(nameOfPage(route, shelf), href(route));
      assert.match(tabOf(route), /^(prompts|cards|vocabulary|reading)$/);
    }
    assert.equal(nameOfPage({ kind: "prompt", slug: OWN_PROMPT.slug }, shelf), OWN_PROMPT.title);
    assert.equal(
      nameOfPage({ kind: "vocab-preset", presetId: "custom-1798745956049" }, shelf),
      "Mine",
    );
  });

  test("a fragment that is no address of a page is left to the browser", () => {
    for (const hash of ["#main-content", "#overview", "prompts"]) assert.equal(parse(hash), null);
  });

  for (const [hash, route] of [
    ["", GENERAL],
    ["#", GENERAL],
    ["#/", GENERAL],
    ["#/prompts", GENERAL],
    ["#/prompts/general", GENERAL],
    ["#/prompts/__general__", GENERAL],
    ["#/cards?stage=all", { kind: "cards" }],
    ["#/cards?stage=anytime", { kind: "cards", stage: "Anytime" }],
    ["#/cards?stage=bogus", { kind: "cards" }],
    ["#/rules", { kind: "rule", rulePath: "ROOT.md" }],
    ["#/rules/prompts/ROOT.md?section=x", { kind: "rule", rulePath: "ROOT.md", section: "x" }],
    ["#/rules/adapters/codex.md", { kind: "rule", rulePath: "adapters/codex.md" }],
    ["#/guides", { kind: "guide", slug: GUIDE.slug }],
    ["#/vocabulary", ALL_LISTS],
    ["#/vocabulary/domains", ALL_LISTS],
    ["#/vocabulary/lists?q=motion", ALL_LISTS],
    ["#/vocabulary/lists?family=unknown&universal=0", ALL_LISTS],
    ["#/vocabulary/lists?universal=true", { kind: "vocab-lists", filter: { universal: true } }],
    [`#/vocabulary/domains/${DOMAIN.slug}`, { kind: "vocab-domain", domainSlug: DOMAIN.slug }],
    [
      `#/vocabulary/presets?preset=${manifest.vocabPresets[0].id}`,
      { kind: "vocab-preset", presetId: manifest.vocabPresets[0].id },
    ],
    [`#/vocabulary/flows/${FLOW.id}?stage=5`, { kind: "vocab-flow", flowId: FLOW.id, stage: 5 }],
    [`#/vocabulary/flows/${FLOW.id}?stage=6`, { kind: "vocab-flow", flowId: FLOW.id }],
    [
      "#/vocabulary/games/card-deckbuilding",
      {
        kind: "vocab-list",
        domainSlug: manifest.vocabularies.find(({ slug }) => slug === "card-mechanics").domainSlug,
        slug: "card-mechanics",
      },
    ],
    [
      `#/vocabulary/a-former-domain/${LIST_A.slug}`,
      { kind: "vocab-list", domainSlug: LIST_A.domainSlug, slug: LIST_A.slug },
    ],
  ]) {
    test(`"${hash}" of an earlier page still opens`, () => {
      const { missing, ...found } = parse(hash);
      assert.deepEqual([found.route, missing], [route, null]);
    });
  }

  test("the words of an old search go into the search window", () => {
    assert.equal(parse("#/vocabulary/lists?q=bezier%20curve").query, "bezier curve");
    assert.equal(parse("#/vocabulary/lists").query, null);
  });
});

describe("what a link switches on", () => {
  test("cards on Cards, lists on a prompt and on Vocabulary, nothing elsewhere", () => {
    const sel = (path, ...slugs) => parse(`${path}?sel=${slugs.join(",")}`).switchesOn;
    assert.deepEqual(sel("#/cards", CARD_B, CARD_A, CARD_B), {
      kind: "cards",
      slugs: [CARD_B, CARD_A],
    });
    const lists = { kind: "lists", slugs: [LIST_A.slug, "card-mechanics"] };
    for (const path of ["#/prompts/general", "#/vocabulary", `#/vocabulary/flows/${FLOW.id}`]) {
      assert.deepEqual(sel(path, LIST_A.slug, "card-deckbuilding"), lists, path);
    }
    for (const path of ["#/rules", "#/guides", "#/rules/own"]) {
      assert.equal(sel(path, LIST_A.slug), null, path);
    }
  });

  test("an address that names nothing, or only unknown things, changes nothing", () => {
    for (const hash of ["#/cards", "#/cards?sel=", "#/prompts/general?sel=gone", "#/cards?sel=,"]) {
      assert.equal(parse(hash).switchesOn, null, hash);
    }
    const { notice } = choosePlace(parse(`#/cards?sel=${CARD_A},gone,lost`), shelf);
    assert.equal(notice.text, "The link names cards that do not exist: “gone”, “lost”.");
  });
});

describe("a card that lets an agent merge", () => {
  const MERGING = ["autonomy-go", "unattended-run"];
  const ONLY_MENTION_IT = ["host-resource-triage", "rescan-resume", "zero-leftovers-done"];
  const [FIRST] = MERGING;
  const { title } = manifest.cards.find(({ slug }) => slug === FIRST);

  test("is not switched on by a link, which opens it and says so", () => {
    const asked = parse(`#/cards?sel=${CARD_A},${MERGING.join(",")}`);
    assert.deepEqual(asked.switchesOn, { kind: "cards", slugs: [CARD_A] });
    for (const hash of [`#/cards?sel=${FIRST}`, `#/cards/${CARD_A}?sel=${FIRST},gone`]) {
      assert.equal(parse(hash).switchesOn, null);
      const { route, notice } = choosePlace(parse(hash), shelf);
      assert.deepEqual(route, { kind: "cards", card: FIRST });
      assert.ok(notice.text.includes(`A link cannot switch on “${title}”`), notice.text);
      assert.equal(notice.text.includes("“gone”"), hash.includes("gone"));
    }
  });

  test("is known, so a new card that speaks of merging has to be sorted first", () => {
    const speaking = manifest.cards
      .filter(({ content }) => /\b(?:merg(?:e|es|ed|ing)|deploy\w*)\b/i.test(content))
      .map(({ slug }) => slug);
    assert.deepEqual(new Set(speaking), new Set([...MERGING, ...ONLY_MENTION_IT]));
    assert.deepEqual([...MERGING_CARDS], MERGING);
  });
});

describe("an address that leads nowhere", () => {
  const place = (hash) => choosePlace(parse(hash), shelf);

  test("opens the thing with the nearest name", () => {
    for (const [hash, wanted] of [
      ["#/prompts/audit-dependancies", "#/prompts/audit-dependencies"],
      ["#/prompts/newsletter", "#/prompts/local-mine-1"],
      [`#/cards/${CARD_A}s`, `#/cards/${CARD_A}`],
      ["#/vocabulary/design/usabilty", "#/vocabulary/ux/usability"],
      ["#/vocabulary/flows/web-app", "#/vocabulary/flows/web-application"],
      ["#/rules/codex.md", "#/rules/adapters/codex.md"],
    ]) {
      const { route, notice } = place(hash);
      assert.equal(href(route), wanted, hash);
      assert.match(notice.text, /^There is no .*“.*”\. This is the nearest one\.$/);
      assert.equal(notice.search, null);
    }
  });

  test("opens the start of its tab when no name is near", () => {
    for (const [hash, wanted, what] of [
      ["#/prompts/xyz", "#/prompts/general", "prompt"],
      ["#/cards/xyz", "#/cards", "card"],
      ["#/rules/xyz.zz", "#/rules/own", "rule"],
      ["#/guides/xyz", "#/rules/own", "guide"],
      ["#/vocabulary/xyz/qqq", "#/vocabulary", "list"],
      ["#/vocabulary/domains/ux/qqq", "#/vocabulary", "list"],
      ["#/vocabulary/domains/usabilty", "#/vocabulary", "domain"],
      ["#/vocabulary/flows/xyz", "#/vocabulary/flows", "flow"],
      ["#/vocabulary/presets/xyz", "#/vocabulary/presets", "preset"],
      ["#/no/such", "#/prompts/general", "page"],
    ]) {
      const { route, notice } = place(hash);
      assert.equal(href(route), wanted, hash);
      assert.ok(notice.text.startsWith(`There is no ${what} “`), notice.text);
      assert.ok(notice.search, hash);
    }
  });

  test("a broken percent sign does not break the page", () => {
    assert.equal(place("#/prompts/%E0%A4%A").notice.search, "%E0%A4%A");
  });
});

describe("a link to send", () => {
  const BASE = "https://example.github.io/agent-prompts/";
  const canBeShared = (route) => isInLibrary(route, manifest);
  const withSwitches = (slugs) => ({ slugs, library: manifest });

  test("carries the switches, each once, and nothing that only this browser has", () => {
    const route = { kind: "prompt", slug: "audit-dependencies" };
    const switches = [LIST_A.slug, OWN_LIST.slug, LIST_B.slug, LIST_A.slug];
    assert.equal(
      buildShareUrl(`${BASE}?old=1#old`, route, withSwitches(switches)),
      `${BASE}#/prompts/audit-dependencies?sel=${LIST_A.slug},${LIST_B.slug}`,
    );
    assert.equal(
      buildShareUrl(
        BASE,
        { kind: "vocab-lists", filter: { scope: "Web" } },
        withSwitches([LIST_A.slug]),
      ),
      `${BASE}#/vocabulary/lists?scope=Web&sel=${LIST_A.slug}`,
    );
  });

  test("what it switches on is what it was made with, for every page that takes switches", () => {
    for (const route of everyRoute().filter(canBeShared)) {
      const slugs = route.kind === "cards" ? [CARD_B, CARD_A] : [LIST_B.slug, LIST_A.slug];
      const takes = !["rule", "guide"].includes(route.kind);
      const { hash } = new URL(buildShareUrl(BASE, route, withSwitches(takes ? slugs : [])));
      const found = parse(hash);
      assert.deepEqual(found.route, route);
      assert.deepEqual(found.switchesOn?.slugs ?? null, takes ? slugs : null, hash);
    }
  });

  test("is not offered for the own presets among all", () => {
    const isShared = (view) => canBeShared({ kind: "vocab-presets", view });
    assert.deepEqual(["in=local", "in=ux%2Clocal", "in=ux", "find=local", ""].map(isShared), [
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  test("is not offered for own things", () => {
    const refused = everyRoute().filter((route) => !canBeShared(route));
    assert.deepEqual(refused.map(href), [
      "#/prompts/local-mine-1",
      "#/rules/own",
      "#/vocabulary/local/local-words-1",
      "#/vocabulary/presets?preset=custom-1798745956049",
    ]);
  });

  test("is not offered for restored things, whatever their ids look like", () => {
    const [prompt] = normalizeLocalPrompts([{ slug: "team-notes", title: "Team notes" }]);
    const [list] = normalizeLocalVocabs([{ slug: "team-words", title: "Team words" }]);
    const preset = normalizeCustomPreset({ name: "Secret client", slugs: [LIST_A.slug] });
    for (const route of [
      { kind: "prompt", slug: prompt.slug },
      { kind: "vocab-list", domainSlug: list.domainSlug, slug: list.slug },
      { kind: "vocab-preset", presetId: preset.id },
    ]) {
      assert.equal(canBeShared(route), false, href(route));
    }
    const route = { kind: "prompt", slug: "audit-dependencies" };
    assert.equal(
      buildShareUrl(BASE, route, withSwitches([list.slug, LIST_A.slug])),
      `${BASE}#/prompts/audit-dependencies?sel=${LIST_A.slug}`,
    );
  });

  test("without an address of its own the page is where the repository publishes it", () => {
    assert.equal(
      defaultPagesBaseUrl("ExampleOrg/agent-prompts"),
      "https://exampleorg.github.io/agent-prompts/",
    );
    assert.equal(defaultPagesBaseUrl("exampleorg"), "https://exampleorg.github.io/");
    assert.equal(defaultPagesBaseUrl(""), "/");
  });
});

test("words are compared without case and accents, and names in the order of a person", () => {
  assert.equal(foldSearchText("Naïve Bézier"), "naive bezier");
  const labels = ["Stage 10", "stage 2", "Bézier", "Alpha"];
  assert.deepEqual([...labels].sort(compareLabels), ["Alpha", "Bézier", "stage 2", "Stage 10"]);
});
