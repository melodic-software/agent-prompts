import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { buildCopy } from "../src/domain/buildCopy.ts";
import { FORMAT_OPTIONS, offerFormats } from "../src/domain/copyFormats.ts";
import {
  describePart,
  describeParts,
  mayMergeWithoutAsking,
  selectAdditions,
} from "../src/domain/copyParts.ts";
import { EMPTY_PROMPT_SETTINGS } from "../src/domain/effectiveSettings.ts";
import { resolveCopy } from "../src/domain/resolveCopy.ts";
import {
  createDefaultUniversalProfile,
  createGeneralSessionItem,
  createNewProfile,
} from "../src/domain/sources.ts";
import { makeLocalVocab, manifest } from "./support.mjs";

const GENERAL = "__general__";
const RULES = "- own rule one\n- own rule two\n- own rule three";
const [CARD_A, CARD_B] = manifest.cards;
const [LIST_A] = manifest.vocabularies;
const LOCAL = makeLocalVocab({ slug: "local-mine", title: "Mine only" });
const universal = createDefaultUniversalProfile();
const custom = {
  ...createNewProfile(),
  id: "custom-1",
  name: "Team",
  defaultVocabs: [LIST_A.slug],
};
const withText = { ...custom, id: "custom-2", name: "Wordy", body: "- Team bullet" };
const prompts = [createGeneralSessionItem(manifest), ...manifest.prompts];
const library = {
  manifest,
  prompts,
  profiles: [universal, custom, withText],
  vocabs: [...manifest.vocabularies, LOCAL],
  ownRules: RULES,
};
const CLEAN = {
  selectedSlug: GENERAL,
  activeProfileId: "universal",
  overridesOn: true,
  promptSettings: {},
  attachedVocabs: null,
  paramValues: {},
  cardSlugs: [],
  ownRulesOn: true,
};
const partOf = (copy, kind) => copy.parts.find((part) => part.kind === kind);
const kindsOf = (copy) => copy.parts.map(({ kind }) => kind);
const settingsFor = (slug, patch) => ({
  promptSettings: { [slug]: { ...EMPTY_PROMPT_SETTINGS, ...patch } },
});
const fromPage = (slug, state = {}, lib = library) =>
  resolveCopy(lib, { ...CLEAN, selectedSlug: slug, ...state }, { from: "prompt-page", slug });
const fromRow = (slug, state = {}, lib = library) =>
  resolveCopy(lib, { ...CLEAN, ...state }, { from: "prompt-list", slug });

const DELIVERY = [null, "read-only", "ask-before-commit", "ask-before-merge", "end-to-end"];
const FORMATS = ["compact", "inline", "task-only"];
const typedValues = ({ params }) =>
  Object.fromEntries(
    params
      .filter(({ options, name }) => options.length === 0 && name !== "HARNESS_OVERLAY")
      .map(({ name }) => [name, `typed-${name.toLowerCase()}`]),
  );

const SETS = [
  {},
  { cardSlugs: [CARD_A.slug] },
  { cardSlugs: [CARD_B.slug, CARD_A.slug], attachedVocabs: [LIST_A.slug, LOCAL.slug] },
  { ownRulesOn: false, attachedVocabs: [LOCAL.slug] },
  { activeProfileId: "custom-1", cardSlugs: [CARD_B.slug] },
  { activeProfileId: "custom-1", attachedVocabs: [] },
  { activeProfileId: "custom-2" },
  { activeProfileId: "custom-2", overridesOn: false, ownRulesOn: false },
];

function everyState(item) {
  const typed = [{}, { [item.slug]: typedValues(item) }];
  return DELIVERY.flatMap((deliveryMode) =>
    FORMATS.flatMap((outputMode) =>
      SETS.flatMap((set) =>
        typed.map((paramValues) => ({
          ...set,
          paramValues,
          ...settingsFor(item.slug, { deliveryMode, outputMode }),
        })),
      ),
    ),
  );
}

function findInText(item, text) {
  const deliveries = [...text.matchAll(/- `DELIVERY_MODE`: `([^`]+)`/g)].map((match) => match[1]);
  const lists = [LIST_A, LOCAL].filter(
    ({ title, path }) => text.includes(`### ${title}`) || (path && text.includes(`/${path}`)),
  );
  return {
    permission: deliveries.at(-1) ?? null,
    cards: [CARD_A, CARD_B].filter(({ content }) => text.includes(content.trim())),
    lists,
    rules: text.includes(RULES),
    overrides: text.includes("- Team bullet"),
    values: item.params
      .map(({ name }) => name)
      .filter((name) => name !== "TASK_BRIEF" && text.includes(`typed-${name.toLowerCase()}`)),
    task: text.includes("typed-task_brief"),
  };
}

const titles = (docs) => new Set(docs.map(({ title }) => title));

function findInParts(copy) {
  return {
    permission: partOf(copy, "permission").mode,
    cards: new Set(partOf(copy, "cards").titles),
    lists: new Set(partOf(copy, "lists")?.titles ?? []),
    rules: partOf(copy, "own-rules").included,
    overrides: partOf(copy, "overrides")?.included ?? false,
    values: (partOf(copy, "values")?.changed ?? []).map(({ name }) => name),
    task: partOf(copy, "task") !== undefined,
  };
}

describe("the parts of a copied prompt", () => {
  for (const item of prompts) {
    test(`${item.slug}: the parts named are the parts in the text, for every combination`, () => {
      const texts = new Map();
      for (const state of everyState(item)) {
        const copy = fromPage(item.slug, state);
        const found = findInText(item, copy.text);
        const expected = { ...found, cards: titles(found.cards), lists: titles(found.lists) };
        assert.deepEqual(findInParts(copy), expected, JSON.stringify(state));
        const sentence = describeParts(copy.parts);
        assert.equal(texts.get(sentence) ?? copy.text, copy.text, `two texts read: ${sentence}`);
        texts.set(sentence, copy.text);
      }
      assert.ok(texts.size > 40, String(texts.size));
    });
  }

  test("what decides stands first and the own rules last", () => {
    const item = prompts.find(({ slug }) => slug === "audit-unbounded-queries");
    const copy = fromPage(item.slug, {
      cardSlugs: [CARD_A.slug],
      attachedVocabs: [LIST_A.slug],
      activeProfileId: "custom-1",
      paramValues: { [item.slug]: { SCOPE: "web/" } },
      ...settingsFor(item.slug, { contextLoading: "exhaustive" }),
    });
    assert.equal(
      describeParts(copy.parts),
      `${item.title} · read-only · SCOPE web/ · 1 card: ${CARD_A.title} · 1 vocabulary list: ${LIST_A.title} · context loading exhaustive · profile Team · own rules, 3 lines`,
    );
    assert.equal(
      describeParts(copy.parts, true),
      `${item.title} · read-only · 1 value changed · 1 card · 1 vocabulary list · context loading exhaustive · profile Team · own rules, 3 lines`,
    );
  });

  test("easily forgotten places are named when they are empty", () => {
    const sentence = (copy) => describeParts(copy.parts);
    assert.match(sentence(fromPage("audit-unbounded-queries")), /values unchanged · no cards/);
    assert.match(sentence(fromPage("distill-artifact")), /TARGET missing/);
    assert.doesNotMatch(sentence(fromPage(GENERAL)), /values/);
    const removed = fromPage(GENERAL, { activeProfileId: "custom-1", attachedVocabs: [] });
    assert.match(sentence(removed), /no vocabulary lists/);
    assert.match(sentence(fromPage(GENERAL, { ownRulesOn: false })), /own rules left out$/);
  });

  for (const [name, value, words] of [
    ["contextLoading", "exhaustive", "context loading exhaustive"],
    ["scope", "zz/", "scope zz/"],
    ["harness", "codex", "harness codex"],
    ["wrapperOn", false, "no universal rules"],
    ["lifecycleStage", "design", "lifecycle stage 2 Design"],
    ["refPin", "sha", "pinned version"],
    ["outputMode", "inline", "Full text"],
  ]) {
    const isNamedIn = (part) =>
      (part.kind === "setting" && part.name === name && part.words.includes(words)) ||
      (name === "scope" && part.kind === "values" && part.changed[0]?.name === "SCOPE");

    test(`the setting ${name} is named if and only if it changes the text`, () => {
      const states = prompts.flatMap(({ slug }) =>
        FORMATS.map((outputMode) => [slug, name === "outputMode" ? {} : { outputMode }]),
      );
      const named = states.filter(([slug, base]) => {
        const without = fromPage(slug, settingsFor(slug, base));
        const copy = fromPage(slug, settingsFor(slug, { ...base, [name]: value }));
        const isNamed = copy.parts.some(isNamedIn);
        assert.equal(isNamed, copy.text !== without.text, `${slug} ${JSON.stringify(base)}`);
        return isNamed;
      });
      assert.ok(named.length > 0);
    });
  }

  test("a long text shows its start and its length", () => {
    const task = (end) => `Fix the login ${"and the logout ".repeat(9)}${end}`;
    const words = (text) =>
      describePart(
        partOf(fromPage(GENERAL, { paramValues: { [GENERAL]: { TASK_BRIEF: text } } }), "task"),
      );
    assert.match(words(task("page")), /^task: Fix the login.*… \(153 characters\)$/);
    assert.notEqual(words(task("page")), words(task("pages")));
    assert.equal(words("one\n two"), "task: one two");
  });
});

describe("a copy from the list of prompts", () => {
  const audit = "audit-unbounded-queries";

  test("holds the extras that are on and says what stays on the page of the prompt", () => {
    const state = {
      cardSlugs: [CARD_A.slug],
      paramValues: { [audit]: { SCOPE: "private-scope" }, [GENERAL]: { TASK_BRIEF: "old task" } },
      ...settingsFor(audit, { harness: "codex", contextLoading: "exhaustive" }),
    };
    const copy = fromRow(audit, state);
    assert.doesNotMatch(copy.text, /private-scope|codex|`exhaustive`$/m);
    assert.ok(copy.text.includes(CARD_A.content.trim()));
    assert.deepEqual(partOf(copy, "left-on-page").what, ["values", "settings"]);
    assert.match(
      describeParts(copy.parts),
      /left on its page: values, settings · own rules, 3 lines$/,
    );
    const general = fromRow(GENERAL, state);
    assert.doesNotMatch(general.text, /old task/);
    assert.deepEqual(partOf(general, "left-on-page").what, ["task"]);
    assert.equal(partOf(fromRow(audit), "left-on-page"), undefined);
  });

  test("exactly the copies with end-to-end in their text say that they may merge without asking", () => {
    const orders = (text) => text.includes("`DELIVERY_MODE`: `end-to-end`");
    const count = (profile) => {
      const lib = { ...library, profiles: [{ ...universal, ...profile }] };
      const copies = prompts.map(({ slug }) => fromRow(slug, {}, lib));
      for (const { text, parts } of copies) {
        assert.equal(mayMergeWithoutAsking(parts), orders(text));
        assert.equal(describeParts(parts).includes("may merge without asking"), orders(text));
      }
      return copies.filter(({ parts }) => mayMergeWithoutAsking(parts)).length;
    };
    assert.equal(count({}), 1);
    assert.equal(count({ deliveryMode: "ask-before-merge" }), 0);
    assert.ok(count({ deliveryMode: "end-to-end" }) > 20);
  });

  test("additions are empty on a clean page, and are the parts of the text otherwise", () => {
    const clean = { ...library, ownRules: "", profiles: [universal] };
    for (const { slug } of prompts) {
      assert.deepEqual(selectAdditions(fromRow(slug, {}, clean).parts), []);
    }
    const state = { cardSlugs: [CARD_A.slug], activeProfileId: "custom-2" };
    assert.deepEqual(
      selectAdditions(fromRow(GENERAL, state).parts).map(({ kind }) => kind),
      ["cards", "lists", "profile", "overrides", "own-rules"],
    );
    const [left] = selectAdditions(fromRow(GENERAL, { ownRulesOn: false }).parts);
    assert.equal(describePart(left), "own rules left out");
  });
});

describe("a copy without the prompt", () => {
  const state = {
    paramValues: { [GENERAL]: { TASK_BRIEF: "fix the login" } },
    cardSlugs: [CARD_B.slug, CARD_A.slug],
    attachedVocabs: [LIST_A.slug],
  };
  const extras = (take, more = {}, lib = library) =>
    resolveCopy(lib, { ...CLEAN, ...state, ...more }, { from: "extras", take });
  const isPrompt = (text) => /ROOT\.md|DELIVERY_MODE|Fetch and follow/.test(text);

  test("task words, lists, cards and own rules go without any base text", () => {
    const copy = extras(["task", "lists", "cards", "own-rules"]);
    assert.equal(isPrompt(copy.text), false);
    assert.deepEqual(kindsOf(copy), ["prompt", "task", "cards", "lists", "own-rules"]);
    const at = ["fix the login", `### ${LIST_A.title}`, CARD_A.content.trim(), RULES].map((part) =>
      copy.text.indexOf(part),
    );
    assert.ok(at.every((index) => index >= 0));
    assert.deepEqual(
      at.toSorted((a, b) => a - b),
      at,
    );
    assert.match(describeParts(copy.parts), /^no prompt · task: fix the login · 2 cards/);
  });

  test("the own rules alone go also while they are left out of the other copies", () => {
    const copy = extras(["own-rules"], { ownRulesOn: false });
    assert.equal(copy.text, `## Temporary rules\n\n${RULES}`);
    assert.equal(describeParts(copy.parts), "no prompt · own rules, 3 lines");
    const cards = extras(["cards", "own-rules"], { ownRulesOn: false });
    assert.doesNotMatch(cards.text, /own rule/);
    assert.match(describeParts(cards.parts), /own rules left out$/);
  });

  test("with nothing to take there is no copy", () => {
    const empty = { ...library, ownRules: "" };
    const nothing = { paramValues: {}, cardSlugs: [], attachedVocabs: null };
    assert.equal(extras(["task", "lists", "cards", "own-rules"], nothing, empty), null);
    assert.equal(extras(["own-rules"], {}, empty), null);
  });

  test("one card is its own text and never holds the own rules", () => {
    const choice = { kind: "extras", task: "", lists: [], cards: [CARD_A.slug], ownRules: false };
    assert.equal(buildCopy(library, choice).text, CARD_A.content.trim());
  });
});

describe("copies of lists, terms and documents", () => {
  test("the parts name the lists and what the format gives", () => {
    const choice = { kind: "lists", slugs: [LIST_A.slug, LOCAL.slug], format: "urls" };
    const copy = buildCopy(library, choice);
    assert.match(copy.text, new RegExp(`Vocabulary: https://.*${LIST_A.path}`));
    assert.equal(
      describeParts(copy.parts),
      `2 vocabulary lists: ${LIST_A.title}, Mine only · Links`,
    );
    const sentences = ["terms", "diagnostic", "urls"].map((format) =>
      describeParts(buildCopy(library, { ...choice, format }).parts),
    );
    assert.equal(new Set(sentences).size, 3);
  });

  test("terms are named with their list, their number and their form", () => {
    const doc = makeLocalVocab({
      slug: "local-terms",
      title: "Words",
      content: "# Words\n\n## Zeta\n\n- beta (second)\n- alpha (first)\n\n## Eta\n\n- gamma",
    });
    const lib = { ...library, vocabs: [doc] };
    const base = { kind: "terms", slug: doc.slug, order: "conceptual", termsOnly: false };
    const section = buildCopy(lib, { ...base, shape: "section", ids: ["zeta:0", "zeta:1"] });
    assert.equal(section.text, "## Zeta\n\n- beta (second)\n- alpha (first)");
    assert.equal(describeParts(section.parts), "Words, Zeta, 2 terms");
    const list = buildCopy(lib, {
      ...base,
      shape: "checklist",
      ids: ["zeta:1", "eta:0"],
      termsOnly: true,
      order: "alpha",
    });
    assert.equal(list.text, "# Words\n\n## Eta\n\n- [ ] gamma\n\n## Zeta\n\n- [ ] alpha");
    assert.equal(describeParts(list.parts), "Words, 2 terms · checklist, terms only, A–Z");
  });

  test("a rule and a guide are copied whole", () => {
    for (const doc of [manifest.rulesDocs[0], manifest.guides[0]]) {
      const copy = buildCopy(library, { kind: "document", path: doc.path });
      assert.equal(copy.text, doc.content);
      assert.equal(describeParts(copy.parts), doc.title);
    }
  });

  test("a copy with a part that no longer exists is no copy", () => {
    const { choice } = fromPage(GENERAL, {
      attachedVocabs: [LOCAL.slug],
      cardSlugs: [CARD_A.slug],
    });
    assert.ok(buildCopy(library, choice));
    assert.equal(buildCopy({ ...library, vocabs: manifest.vocabularies }, choice), null);
    assert.equal(buildCopy(library, { ...choice, cards: ["gone"] }), null);
    assert.equal(buildCopy(library, { ...choice, slug: "gone" }), null);
    assert.equal(buildCopy(library, { ...choice, profileId: "gone" }), null);
    assert.equal(buildCopy(library, { kind: "document", path: "gone.md" }), null);
  });
});

describe("the offered formats", () => {
  const offer = (slug, setting, state = {}) =>
    offerFormats(
      setting,
      (outputMode) => fromPage(slug, { ...state, ...settingsFor(slug, { outputMode }) }).text,
    );

  test("no two formats of a prompt give the same text, and the chosen one gives the text of the setting", () => {
    for (const { slug } of prompts) {
      const textIn = (outputMode) => fromPage(slug, settingsFor(slug, { outputMode })).text;
      for (const [setting] of FORMAT_OPTIONS) {
        const { options, chosen } = offer(slug, setting);
        const texts = options.map(([format]) => textIn(format));
        assert.equal(new Set(texts).size, options.length, slug);
        assert.ok(options.some(([format]) => format === chosen));
        assert.equal(textIn(chosen), textIn(setting));
      }
    }
  });

  test("the task text alone is not offered where it is the full text", () => {
    const { options, chosen } = offer(GENERAL, "task-only");
    assert.deepEqual(
      options.map(([format]) => format),
      ["compact", "inline"],
    );
    assert.equal(chosen, "inline");
    const withLists = offer(GENERAL, "task-only", { activeProfileId: "custom-1" });
    assert.equal(withLists.chosen, "task-only");
  });
});
