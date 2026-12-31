import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { buildCopy } from "../src/domain/buildCopy.ts";
import { FORMAT_OPTIONS, offerFormats } from "../src/domain/copyFormats.ts";
import { describePart, describeParts, mayMergeWithoutAsking } from "../src/domain/copyParts.ts";
import { EMPTY_PROMPT_SETTINGS } from "../src/domain/effectiveSettings.ts";
import { describePermission } from "../src/domain/permission.ts";
import { resolveCopy } from "../src/domain/resolveCopy.ts";
import {
  createDefaultUniversalProfile,
  createGeneralSessionItem,
  createNewProfile,
} from "../src/domain/sources.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { makeLocalVocab, manifest } from "./support.mjs";

const GENERAL = "__general__";
const RULES = "- own rule one\n- own rule two\n- own rule three";
const [CARD_A, CARD_B] = manifest.cards;
const [LIST_A] = manifest.vocabularies;
const LOCAL = makeLocalVocab({ slug: "local-mine", title: "Mine only" });
const [TICK_A, TICK_B] = parseVocabSections(LIST_A.content)[0].items;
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
  tickedTerms: {},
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
  { activeProfileId: "custom-1", tickedTerms: { [LIST_A.slug]: [TICK_A.id, TICK_B.id] } },
  { attachedVocabs: [LOCAL.slug, LIST_A.slug], tickedTerms: { [LIST_A.slug]: [TICK_B.id] } },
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
  const isWhole = ({ path }) => path !== "" && text.includes(`/${path}`);
  const bodyOf = ({ title }) => text.split(`### ${title}\n`)[1]?.split(/\n(?:### |## |---)/)[0];
  const termsOf = (doc) => {
    if (isWhole(doc)) return null;
    const terms = bodyOf(doc).match(/^- /gm)?.length ?? 0;
    return terms === doc.termCount ? null : terms;
  };
  const lists = [LIST_A, LOCAL]
    .filter((doc) => isWhole(doc) || text.includes(`### ${doc.title}\n`))
    .map((doc) => [doc.title, termsOf(doc)]);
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
    cards: new Set(partOf(copy, "cards").items.map(({ title }) => title)),
    lists: new Map(partOf(copy, "lists")?.items.map(({ title, terms }) => [title, terms])),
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
        const expected = { ...found, cards: titles(found.cards), lists: new Map(found.lists) };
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
      `${item.title}, Read only, Scope: web/, ${CARD_A.title}, ${LIST_A.title} list, All rules read first, Profile Team, Your rules, 3 lines`,
    );
    assert.equal(
      describeParts(copy.parts, true),
      `${item.title}, Read only, 1 value, 1 card, 1 list, All rules read first, Profile Team, your rules`,
    );
  });

  test("easily forgotten places are named when they are empty", () => {
    const sentence = (copy) => describeParts(copy.parts);
    assert.match(sentence(fromPage("audit-unbounded-queries")), /values unchanged, no cards/);
    assert.match(sentence(fromPage("distill-artifact")), /Target is missing/);
    assert.doesNotMatch(sentence(fromPage(GENERAL)), /values/);
    const removed = fromPage(GENERAL, { activeProfileId: "custom-1", attachedVocabs: [] });
    assert.match(sentence(removed), /no lists/);
    assert.match(sentence(fromPage(GENERAL, { ownRulesOn: false })), /Your rules left out$/);
  });

  test("a copy that names the address of a profile has something to fetch", () => {
    const url = "https://example.com/team.md";
    const lib = { ...library, profiles: [universal, { ...custom, url }] };
    const state = {
      activeProfileId: custom.id,
      attachedVocabs: [],
      promptSettings: { [GENERAL]: { ...EMPTY_PROMPT_SETTINGS, outputMode: "inline" } },
    };
    const copy = fromPage(GENERAL, state, lib);
    assert.ok(copy.text.includes(url));
    assert.equal(copy.hasLinksToFetch, true);
    assert.equal(fromPage(GENERAL, state).hasLinksToFetch, false);
  });

  test("the rules of the profile are offered only where a copy can hold them", () => {
    for (const { slug } of prompts) {
      for (const outputMode of FORMATS) {
        const [on, off] = [true, false].map((overridesOn) =>
          fromPage(slug, {
            activeProfileId: withText.id,
            overridesOn,
            promptSettings: { [slug]: { ...EMPTY_PROMPT_SETTINGS, outputMode } },
          }),
        );
        const carries = on.text !== off.text;
        assert.deepEqual(partOf(on, "overrides"), {
          kind: "overrides",
          included: carries,
          canInclude: false,
        });
        assert.equal(partOf(off, "overrides").canInclude, carries);
      }
    }
  });

  for (const [name, value, words] of [
    ["contextLoading", "exhaustive", "All rules read first"],
    ["scope", "zz/", "Scope: zz/"],
    ["harness", "codex", "Coding agent Codex"],
    ["wrapperOn", false, "Operating rules left out"],
    ["lifecycleStage", "design", "Stage 2 Design"],
    ["refPin", "sha", "Version as on this page"],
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

  test("a long text shows its start in one line", () => {
    const words = (text) =>
      describePart(
        partOf(fromPage(GENERAL, { paramValues: { [GENERAL]: { TASK_BRIEF: text } } }), "task"),
      );
    assert.equal(
      words("Fix the login bug on the\nstart page"),
      "Task: Fix the login bug on the sta…",
    );
    assert.equal(words("one\n two"), "Task: one two");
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
      /left on its page: values, settings, Your rules, 3 lines$/,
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
        assert.equal(describeParts(parts).includes(describePermission("end-to-end")), orders(text));
      }
      return copies.filter(({ parts }) => mayMergeWithoutAsking(parts)).length;
    };
    assert.equal(count({}), 1);
    assert.equal(count({ deliveryMode: "ask-before-merge" }), 0);
    assert.ok(count({ deliveryMode: "end-to-end" }) > 20);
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
    assert.match(describeParts(copy.parts), /^Without a prompt, Task: fix the login, /);
  });

  test("the own rules alone go also while they are left out of the other copies", () => {
    const copy = extras(["own-rules"], { ownRulesOn: false });
    assert.equal(copy.text, `## My rules\n\n${RULES}`);
    assert.equal(describeParts(copy.parts), "Your rules, 3 lines, nothing else");
    const cards = extras(["cards", "own-rules"], { ownRulesOn: false });
    assert.doesNotMatch(cards.text, /own rule/);
    assert.match(describeParts(cards.parts), /Your rules left out$/);
  });

  test("with nothing to take there is no copy", () => {
    const empty = { ...library, ownRules: "" };
    const nothing = { paramValues: {}, cardSlugs: [], attachedVocabs: null };
    assert.equal(extras(["task", "lists", "cards", "own-rules"], nothing, empty), null);
    assert.equal(extras(["own-rules"], {}, empty), null);
  });

  test("one card is its own text and never holds the own rules", () => {
    const choice = { kind: "extras", task: "", lists: [], cards: [CARD_A.slug], ownRules: false };
    const copy = buildCopy(library, choice);
    assert.equal(copy.text, CARD_A.content.trim());
    assert.equal(describeParts(copy.parts), `${CARD_A.title}, card, nothing else`);
  });
});

describe("copies of lists, terms and documents", () => {
  test("the parts name the lists and the form of the text", () => {
    const choice = { kind: "lists", slugs: [LIST_A.slug, LOCAL.slug], format: "urls" };
    const copy = buildCopy(library, choice);
    assert.match(copy.text, new RegExp(`Vocabulary: https://.*${LIST_A.path}`));
    assert.equal(
      describeParts(copy.parts),
      `${LIST_A.title} list, Mine only list, as addresses, to discuss`,
    );
    const forms = [
      { format: "terms" },
      { format: "terms", purpose: "check" },
      { format: "terms", purpose: "change" },
      { format: "terms", purpose: null },
      { format: "terms", explained: true },
      { format: "checklist" },
      { format: "checklist", explained: true },
      { format: "urls" },
    ];
    const copies = forms.map((form) => buildCopy(library, { ...choice, ...form }));
    assert.equal(new Set(copies.map(({ text }) => text)).size, forms.length);
    assert.equal(new Set(copies.map(({ parts }) => describeParts(parts))).size, forms.length);
  });

  test("terms are named with their list, their number and their form", () => {
    const doc = makeLocalVocab({
      slug: "local-terms",
      title: "Words",
      content: "# Words\n\n## Zeta\n\n- beta (second)\n- alpha (first)\n\n## Eta\n\n- gamma",
    });
    const lib = { ...library, vocabs: [doc] };
    const base = { kind: "terms", slug: doc.slug, format: "terms" };
    const ids = ["zeta:0", "zeta:1"];
    const section = buildCopy(lib, { ...base, ids, purpose: null });
    assert.equal(section.text, "# Words\n\n## Zeta\n\n- beta\n- alpha");
    assert.equal(
      describeParts(section.parts),
      "Words, Zeta, 2 terms, without explanations, nothing else",
    );
    const explained = buildCopy(lib, { ...base, ids, explained: true });
    assert.ok(explained.text.endsWith("# Words\n\n## Zeta\n\n- beta (second)\n- alpha (first)"));
    assert.equal(
      describeParts(explained.parts),
      "Words, Zeta, 2 terms, to discuss, with explanations, nothing else",
    );
    const list = buildCopy(lib, { ...base, format: "checklist", ids: ["zeta:1", "eta:0"] });
    assert.equal(list.text, "# Words\n\n## Zeta\n\n- [ ] alpha\n\n## Eta\n\n- [ ] gamma");
    assert.equal(
      describeParts(list.parts),
      "Words, 2 terms, as a checklist, without explanations, nothing else",
    );
    assert.equal(buildCopy(lib, { ...base, ids: ["gone:3"] }), null);
  });

  test("a rule and a guide are copied whole", () => {
    for (const doc of [manifest.rulesDocs[0], manifest.guides[0]]) {
      const copy = buildCopy(library, { kind: "document", path: doc.path });
      assert.equal(copy.text, doc.content);
      assert.equal(describeParts(copy.parts), `${doc.title}, nothing else`);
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

describe("ticked terms", () => {
  const ticks = { [LIST_A.slug]: [TICK_A.id, TICK_B.id] };
  const state = { attachedVocabs: [LIST_A.slug, LOCAL.slug], tickedTerms: ticks };

  test("go into every kind of copy instead of the whole list, and are counted", () => {
    const requests = [
      { from: "prompt-page", slug: GENERAL },
      { from: "prompt-page", slug: GENERAL, outputMode: "inline" },
      { from: "prompt-list", slug: GENERAL },
      { from: "extras", take: ["lists", "cards"] },
      { kind: "lists", slugs: [LIST_A.slug, LOCAL.slug], format: "terms", terms: ticks },
      {
        kind: "assignment",
        slugs: [LIST_A.slug],
        purpose: "check",
        tracker: "issue-tracker",
        design: "align-brownfield",
        terms: ticks,
      },
    ];
    const [other] = parseVocabSections(LIST_A.content)[1].items;
    for (const request of requests) {
      const copy = resolveCopy(library, { ...CLEAN, ...state }, request);
      const label = JSON.stringify(request);
      assert.ok(copy.text.includes(TICK_A.lead) && copy.text.includes(TICK_B.lead), label);
      assert.ok(!copy.text.includes(other.lead), label);
      assert.match(describeParts(copy.parts), new RegExp(`${LIST_A.title}, 2 terms`), label);
    }
  });

  test("of a list that is off, or that no longer exist, change nothing", () => {
    const plain = fromPage(GENERAL, { attachedVocabs: [LOCAL.slug] });
    assert.equal(fromPage(GENERAL, { ...state, attachedVocabs: [LOCAL.slug] }).text, plain.text);
    const whole = fromPage(GENERAL, { attachedVocabs: [LIST_A.slug] });
    const gone = { attachedVocabs: [LIST_A.slug], tickedTerms: { [LIST_A.slug]: ["gone:7"] } };
    assert.equal(fromPage(GENERAL, gone).text, whole.text);
    assert.equal(partOf(fromPage(GENERAL, gone), "lists").items[0].terms, null);
  });

  test("a copy taken again keeps the terms of its time", () => {
    const { choice, text } = fromPage(GENERAL, state);
    assert.equal(buildCopy(library, JSON.parse(JSON.stringify(choice))).text, text);
  });
});

test("a stage of a flow is copied with the lists that were added to it", () => {
  const flow = manifest.vocabFlows.find(({ modifiers }) => modifiers.length > 0);
  const [modifier] = flow.modifiers;
  const [order] = modifier.stages;
  const base = { kind: "stage", flowId: flow.id, stage: order };
  const plain = buildCopy(library, { ...base, modifiers: [] });
  const more = buildCopy(library, { ...base, modifiers: [modifier.id] });
  const count = (copy) => partOf(copy, "lists").items.length;
  assert.ok(count(more) > count(plain));
  for (const { title } of partOf(more, "lists").items) assert.ok(more.text.includes(title), title);
  assert.ok(describeParts(plain.parts).startsWith(`${flow.name}, stage `));
  assert.equal(buildCopy(library, { ...base, stage: 9, modifiers: [] }), null);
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
