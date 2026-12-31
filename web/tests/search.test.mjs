import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { filterAndSortPrompts, filterRulesDocs, sortByName } from "../src/domain/filter.ts";
import { parseMarkdown } from "../src/domain/markdown.ts";
import { countHitsElsewhere, findNearest, search } from "../src/domain/search.ts";
import {
  indexLibrary,
  indexOwnItems,
  indexSettings,
  SEARCH_KINDS,
} from "../src/domain/searchIndex.ts";
import { createDefaultUniversalProfile, createGeneralSessionItem } from "../src/domain/sources.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { filterAndSortVocabDocs, filterVocabDocs } from "../src/domain/vocabulary.ts";
import { findPrompt, findVocab, makeLocalVocab, manifest } from "./support.mjs";

const library = indexLibrary(manifest);
const noOwnItems = {
  localPrompts: [],
  localVocabs: [],
  customVocabPresets: [],
  temporaryRules: "",
  universalProfile: createDefaultUniversalProfile(),
  customProfiles: [],
};
const ownIndex = (fields) => indexOwnItems({ ...noOwnItems, ...fields }, manifest);
const settings = indexSettings([
  { id: "theme", name: "Color theme", otherNames: ["dark", "light"] },
  { id: "backup", name: "Export or import data", otherNames: ["backup", "restore"] },
]);
const everything = [...ownIndex({}), ...library, ...settings];
const noLimit = { limit: Number.POSITIVE_INFINITY };

const label = ({ item }) => `${item.kind}: ${item.name}`;
const labels = (query, index = everything) => search(index, query).hits.map(label);

const smallLibrary = (fields) =>
  indexLibrary({
    ...manifest,
    prompts: [],
    cards: [],
    rulesDocs: [],
    vocabularies: [],
    vocabPresets: [],
    vocabFlows: [],
    guides: [],
    ...fields,
  });
const guideNamed = (title, content = `# ${title}`) => ({
  ...manifest.guides[0],
  slug: title,
  title,
  summary: "",
  category: "",
  content,
});

describe("the index", () => {
  test("holds every named thing of the manifest once, and every section of every list", () => {
    const expected = {
      prompt: manifest.prompts.length + 1,
      card: manifest.cards.length,
      rule: manifest.rulesDocs.length,
      vocabulary: manifest.vocabularies.length,
      preset: manifest.vocabPresets.length,
      flow: manifest.vocabFlows.length,
      guide: manifest.guides.length,
      section: manifest.vocabularies.flatMap((doc) => doc.headings).length,
    };
    for (const [kind, count] of Object.entries(expected)) {
      assert.equal(library.filter((item) => item.kind === kind).length, count, kind);
    }
    const ids = everything.map((item) => `${item.kind} ${item.id} ${item.section?.id ?? ""}`);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("points to the heading ids that the page renders, and never into the contents", () => {
    const headingIds = (nodes) =>
      nodes.flatMap((node) =>
        node.type === "heading" ? [node.id] : headingIds(node.children ?? []),
      );
    const docs = [
      ...manifest.rulesDocs.map((doc) => ["rule", doc.id, doc.content]),
      ...manifest.guides.map((doc) => ["guide", doc.slug, doc.content]),
    ];
    for (const [kind, id, content] of docs) {
      const { blocks } = library.find((item) => item.kind === kind && item.id === id);
      const rendered = new Set(headingIds(parseMarkdown(content, { headingOffset: 1 })));
      const used = blocks.flatMap(({ section }) => (section ? [section.id] : []));
      const wrong = used.filter((heading) => !rendered.has(heading) || heading === "contents");
      assert.deepEqual(wrong, [], id);
    }
    assert.deepEqual(
      library
        .filter(({ kind, id }) => kind === "section" && id === "usability")
        .map(({ section }) => section),
      parseVocabSections(findVocab("usability").content).map(({ id, title }) => ({ id, title })),
    );
  });
});

describe("the ranking", () => {
  test("puts every name typed in full first, and every section among the first three", () => {
    for (const wanted of library) {
      const namesakes = library.filter(
        ({ kind, name }) => kind !== "section" && name === wanted.name,
      );
      const lowest = wanted.kind === "section" ? 3 : namesakes.length;
      const { hits } = search(everything, wanted.name, { limit: 3 });
      const place = hits.findIndex(({ item }) => item === wanted) + 1;
      assert.ok(place >= 1 && place <= lowest, `${wanted.kind} "${wanted.name}" at ${place}`);
    }
  });

  test("orders exact, beginning, word beginnings, contained, phrase in text, words in text", () => {
    const index = smallLibrary({
      guides: [
        guideNamed("Words apart", "# Words apart\n\nA map of the world. Later, a level."),
        guideNamed("Phrase", "# Phrase\n\nDraw a level map first."),
        guideNamed("Multilevel roadmap"),
        guideNamed("Map of a Level"),
        guideNamed("Level Mapping"),
        guideNamed("Level Map"),
        guideNamed("Nothing", "# Nothing\n\nOnly a map."),
      ],
    });
    assert.deepEqual(labels("level map", index), [
      "guide: Level Map",
      "guide: Level Mapping",
      "guide: Map of a Level",
      "guide: Multilevel roadmap",
      "guide: Phrase",
      "guide: Words apart",
    ]);
  });

  test("ignores case, accents, punctuation and surrounding spaces", () => {
    const index = smallLibrary({ guides: [guideNamed("Bézier-Curves (2D)")] });
    for (const query of ["bezier curves 2d", "  BÉZIER   curves", "bézier-cur".normalize("NFD")]) {
      assert.deepEqual(labels(query, index), ["guide: Bézier-Curves (2D)"], query);
    }
    assert.deepEqual(labels("curved", index), []);
  });

  test("lists equal names by kind with sections last, and the same spelling first", () => {
    const notes = {
      ...findVocab("usability"),
      title: "Notes",
      content: "# Notes\n\n## Forms\n\n- A",
    };
    const index = smallLibrary({
      vocabularies: [notes, { ...notes, slug: "forms", title: "Forms", content: "# Forms" }],
      guides: [guideNamed("forms")],
    });
    assert.deepEqual(labels("FORMS", index), [
      "vocabulary: Forms",
      "guide: forms",
      "section: Forms",
      "vocabulary: Notes",
    ]);
    assert.deepEqual(labels("Forms", index), labels("FORMS", index));
    assert.equal(labels("forms", index)[0], "guide: forms");
  });

  test("puts a prompt whose name begins with the typed words first", () => {
    assert.equal(labels("audit dep")[0], "prompt: Audit Dependencies");
    assert.match(labels("run")[0], /^prompt: Run/);
    const prompts = [createGeneralSessionItem(manifest), ...manifest.prompts];
    for (const word of new Set(prompts.map(({ title }) => title.split(" ")[0]))) {
      for (const kinds of [["prompt"], SEARCH_KINDS]) {
        const { name } = search(everything, word, { kinds }).hits[0].item;
        assert.ok(name.toLowerCase().startsWith(word.toLowerCase()), `${word}: ${name}`);
      }
    }
  });

  test("finds things by a part of the name, by another name and by words of the text", () => {
    const expected = [
      ["blast radius", "prompt: Audit Blast Radius"],
      ["socratic", "card: Socratic teaching"],
      ["overnight", "card: Unattended overnight run"],
      ["ground-truth", "card: Empirical grounding"],
      ["frontend qa", "preset: Frontend QA Audit"],
      ["web application", "flow: Web Application"],
      ["human error prevention", "section: Human Error Prevention"],
      ["severity rating", "vocabulary: Usability"],
      ["context hygiene", "guide: Working with AI"],
      ["standing rules", "own-rules: Temporary rules"],
      ["dark", "setting: Color theme"],
      ["backup", "setting: Export or import data"],
    ];
    for (const [query, wanted] of expected) {
      const firstThree = labels(query).slice(0, 3);
      assert.ok(firstThree.includes(wanted), `${query}: ${firstThree.join(", ")}`);
    }
  });

  test("gives nothing when nothing or only punctuation is typed", () => {
    for (const query of ["", "   ", "?!"]) {
      assert.deepEqual(search(everything, query), { hits: [], total: 0 });
      assert.deepEqual(countHitsElsewhere(everything, query, ["rule"]), []);
      assert.deepEqual(findNearest(everything, query, ["vocabulary"]), []);
    }
  });

  test("limits the hits, but reports how many there are", () => {
    const limited = search(everything, "audit", { limit: 2 });
    const all = search(everything, "audit", noLimit);
    assert.ok(all.total > 2);
    assert.equal(limited.total, all.total);
    assert.equal(all.hits.length, all.total);
    assert.deepEqual(limited.hits, all.hits.slice(0, 2));
  });
});

describe("passages", () => {
  const passagesIn = (query, kind, id) =>
    search(everything, query, { kinds: [kind], ...noLimit }).hits.find((h) => h.item.id === id)
      .passages;

  test("rules are found by every word of their text, from the beginning of the word", () => {
    for (const word of ["precedence", "secret", "rollback"]) {
      const found = search(library, word, { kinds: ["rule"], ...noLimit }).hits.map(
        ({ item }) => item.id,
      );
      const wordStart = new RegExp(`(?<![a-z0-9])${word}`, "i");
      const expected = manifest.rulesDocs.filter(({ content }) => wordStart.test(content));
      assert.ok(expected.length > 0, word);
      assert.deepEqual(found.toSorted(), expected.map(({ id }) => id).toSorted(), word);
    }
  });

  test("shows the passage where the words occur most and names its section", () => {
    const [secret] = passagesIn(
      "secret",
      "rule",
      "prompts/references/communication-and-handoff.md",
    );
    assert.equal(secret.section.id, "multi-session-handoffs-incident-redaction-and-memory");
    assert.match(secret.before, /If a $/);
    assert.equal(secret.match, "secret");
    assert.match(secret.after, /^ was ever committed/);
    const [slips] = passagesIn("slips", "vocabulary", "usability");
    assert.equal(slips.section.title, "Human Error Prevention");
    assert.equal(slips.match, "Slips");
  });

  test("shows the typed words in every text hit, and no passage when the name matches", () => {
    for (const query of ["usability", "slips", "latency", "undo", "contrast", "peer overlap"]) {
      for (const { item, passages } of search(everything, query, noLimit).hits) {
        if (item.name.toLowerCase().includes(query)) {
          assert.deepEqual(passages, [], item.name);
          continue;
        }
        assert.ok(passages.length > 0, `${query} in ${item.name}`);
        for (const { match } of passages) {
          const typed = query.split(" ").some((word) => match.toLowerCase().startsWith(word));
          assert.ok(typed, `${query} in ${item.name}: ${match}`);
        }
      }
    }
  });

  test("cuts long text around the match and counts the further sections", () => {
    const paragraph = `${"before ".repeat(40)}needle${" after".repeat(80)}`;
    const sections = ["One", "Two", "Three"].map((title) => `## ${title}\n\n${paragraph}`);
    const index = smallLibrary({ guides: [guideNamed("Hay", sections.join("\n\n"))] });
    const [{ passages, passageCount }] = search(index, "needle").hits;
    assert.equal(passageCount, 3);
    assert.deepEqual(
      passages.map(({ section }) => section.id),
      ["one", "two"],
    );
    const [{ before, match, after, text }] = passages;
    assert.equal(match, "needle");
    assert.match(before, /^…(before )+$/);
    assert.match(after, /^( after)+…$/);
    assert.ok(before.length + after.length < 180);
    assert.equal(text, paragraph);
  });

  test("reads text without Markdown marks and skips the list of contents", () => {
    const content = [
      "## Contents\n\n- [Zebra](#zebra)",
      "## Zebra\n\n- **Bold `code`** and [a link](https://example.com/hidden)\n  - nested item",
    ].join("\n\n");
    const index = smallLibrary({ guides: [guideNamed("Guide", content)] });
    const textFor = (query) => search(index, query).hits[0].passages[0].text;
    assert.equal(textFor("bold code and a link"), "Bold code and a link");
    assert.equal(textFor("nested item"), "nested item");
    assert.equal(search(index, "zebra").hits[0].passageCount, 1);
    assert.equal(search(index, "hidden").total, 0);
  });
});

describe("own items", () => {
  const own = ownIndex({
    localPrompts: [
      {
        ...findPrompt("audit-dependencies"),
        slug: "local-audit-1",
        isLocal: true,
        promptMd: "Check the zeppelin.",
      },
    ],
    localVocabs: [makeLocalVocab({})],
    customVocabPresets: [
      {
        id: "custom-1",
        name: "My mix",
        summary: "",
        slugs: ["local-sample", "usability"],
        domainSlug: null,
        isCustom: true,
      },
    ],
    temporaryRules: "## Peers\n\n- Other assistants may be busy",
    customProfiles: [
      { ...createDefaultUniversalProfile(), id: "work", name: "Work", body: "Quokka" },
    ],
  });
  const index = [...own, ...library];

  test("are found by name and by text", () => {
    const expected = [
      ["zeppelin", "prompt local-audit-1"],
      ["quokka", "profile work"],
      ["assistants may be busy", "own-rules own-rules"],
      ["custom term", "vocabulary local-sample"],
      ["my mix", "preset custom-1"],
    ];
    for (const [query, wanted] of expected) {
      const { item } = search(index, query).hits[0];
      assert.equal(`${item.kind} ${item.id}`, wanted, query);
      assert.equal(item.own, true);
    }
    assert.ok(labels("local sample", index).includes("preset: My mix"));
  });

  test("come before things of the page with the same name", () => {
    const [first, second] = search(index, "Audit Dependencies").hits;
    assert.deepEqual([first.item.id, first.item.own], ["local-audit-1", true]);
    assert.deepEqual([second.item.id, second.item.own], ["audit-dependencies", false]);
  });

  test("offer the place for own rules also while there are none", () => {
    assert.equal(labels("temporary rules")[0], "own-rules: Temporary rules");
  });
});

describe("a search without a hit", () => {
  const tabs = {
    prompts: ["prompt"],
    cards: ["card"],
    rules: ["own-rules", "rule"],
    guides: ["guide"],
    lists: ["vocabulary"],
  };
  const totalOf = (query, kinds) => search(everything, query, { kinds }).total;

  test("names the other kinds with exactly the number of hits that they show", () => {
    const elsewhere = countHitsElsewhere(everything, "usability", tabs.rules);
    assert.ok(elsewhere.some(({ kind }) => kind === "guide"));
    const otherKinds = SEARCH_KINDS.filter((kind) => kind !== "section");
    for (const query of [
      "socratic teaching",
      "usability",
      "unbounded queries",
      "secret",
      "two failed corrections",
      "zzqq",
    ]) {
      const counts = otherKinds
        .map((kind) => ({ kind, count: totalOf(query, [kind]) }))
        .filter(({ count }) => count > 0);
      for (const [tab, kinds] of Object.entries(tabs)) {
        const expected = totalOf(query, kinds) > 0 ? [] : counts;
        assert.deepEqual(
          countHitsElsewhere(everything, query, kinds),
          expected,
          `${query}, ${tab}`,
        );
      }
    }
  });

  test("may leave out sections, because each comes with its list", () => {
    for (const query of ["error prev", "roles", "usability", "ability", "forms", "a"]) {
      const { hits } = search(everything, query, noLimit);
      const idsOf = (kind) => hits.filter((h) => h.item.kind === kind).map((h) => h.item.id);
      const lists = new Set(idsOf("vocabulary"));
      const alone = idsOf("section").filter((id) => !lists.has(id));
      assert.deepEqual(alone, [], query);
    }
  });

  test("offers the nearest lists only when no list has all the words", () => {
    const nearest = findNearest(everything, "words about slow database queries", ["vocabulary"]);
    assert.equal(nearest.length, 5);
    assert.equal(label(nearest[0]), "vocabulary: Databases");
    assert.ok(nearest.every(({ item }) => item.kind === "vocabulary"));
    assert.deepEqual(findNearest(everything, "usability", ["vocabulary"]), []);
    assert.deepEqual(findNearest(everything, "zzqq", ["vocabulary"]), []);
  });
});

describe("the searches of the tabs", () => {
  const listHits = (query, sort = "tier") =>
    filterAndSortVocabDocs({
      docs: manifest.vocabularies,
      query,
      domainSlug: "all",
      subGroup: "all",
      scope: "all",
      onlySelected: false,
      selectedIds: new Set(),
      sort,
    });

  test("use the same ranking, so a name typed in full is always first", () => {
    const prompts = [createGeneralSessionItem(manifest), ...manifest.prompts];
    const promptHits = (query) =>
      filterAndSortPrompts({
        prompts,
        search: query,
        category: "All",
        sort: "pinned",
        pinned: new Set(["ablate-agent-text"]),
      });
    for (const { title } of prompts) assert.equal(promptHits(title)[0]?.title, title);
    assert.equal(promptHits("audit dep")[0]?.title, "Audit Dependencies");
    for (const { title } of manifest.rulesDocs) {
      assert.equal(filterRulesDocs(manifest.rulesDocs, title)[0]?.title, title);
    }
    for (const { title } of manifest.vocabularies) {
      assert.equal(listHits(title)[0]?.title, title);
      assert.equal(filterVocabDocs(manifest.vocabularies, title)[0]?.title, title);
    }
  });

  test("keep the chosen order after the names, and change nothing for an empty field", () => {
    const names = ["Zebra form", "Forms", "Other", "A form", "Form"];
    const sorted = (query) => sortByName(names, query, (name) => name);
    assert.deepEqual(sorted("form"), ["Form", "Forms", "Zebra form", "A form", "Other"]);
    assert.deepEqual(sorted(" "), names);
    const termCounts = listHits("game", "terms")
      .filter(({ title }) => !/game/i.test(title))
      .map(({ termCount }) => termCount);
    assert.ok(new Set(termCounts).size > 1);
    assert.deepEqual(
      termCounts,
      termCounts.toSorted((a, b) => b - a),
    );
  });
});

test("answers a key press in less than one frame of 16 ms", () => {
  const steps = {
    search: (query) => search(everything, query),
    counts: (query) => countHitsElsewhere(everything, query, ["profile"]),
    nearest: (query) => findNearest(everything, query, ["vocabulary"]),
  };
  const queries = ["a", "of the", "usability", "zzqq", "words about slow database queries"];
  for (const [step, run] of Object.entries(steps)) {
    for (const query of queries) {
      const times = Array.from({ length: 9 }, () => {
        const start = performance.now();
        run(query);
        return performance.now() - start;
      });
      const median = times.toSorted((a, b) => a - b)[4];
      assert.ok(median < 16, `${step} "${query}" took ${median.toFixed(1)} ms`);
    }
  }
});
