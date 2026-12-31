import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, test } from "node:test";

import Ajv2020 from "ajv/dist/2020.js";

import { LEARNING, PURPOSES } from "../src/config.ts";
import { EMPTY_PROMPT_SETTINGS } from "../src/domain/effectiveSettings.ts";
import { ASSIGNMENT_PURPOSES, findPurpose } from "../src/domain/purposes.ts";
import { resolveCopy } from "../src/domain/resolveCopy.ts";
import { createDefaultUniversalProfile, createGeneralSessionItem } from "../src/domain/sources.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { findPrompt, findVocab, makeLocalVocab, manifest } from "./support.mjs";

const GENERAL = "__general__";
const LIST = findVocab("composition");
const OWN = makeLocalVocab({
  slug: "local-mine",
  title: "Mine",
  content: "# Mine\n\n## Core\n\n- Own term (own explanation)\n- Other",
});
const TASK = findPrompt("ablate-agent-text");
const FLOW = manifest.vocabFlows[0];
const library = {
  manifest,
  prompts: [createGeneralSessionItem(manifest), ...manifest.prompts],
  profiles: [createDefaultUniversalProfile()],
  vocabs: [...manifest.vocabularies, OWN],
  ownRules: "",
  learning: null,
};
const SETTINGS = {
  selectedSlug: GENERAL,
  activeProfileId: "universal",
  overridesOn: true,
  promptSettings: { [GENERAL]: EMPTY_PROMPT_SETTINGS },
  attachedVocabs: [LIST.slug, OWN.slug],
  tickedTerms: {},
  paramValues: {},
  cardSlugs: [],
  ownRulesOn: true,
};
const [service] = LEARNING.services;
const copyOf = (request, patch = {}, settings = {}) =>
  resolveCopy({ ...library, ...patch }, { ...SETTINGS, ...settings }, request).text;

const slugs = [LIST.slug, OWN.slug];
const lists = { kind: "lists", slugs, format: "terms" };
const assignment = {
  kind: "assignment",
  slugs,
  purpose: "check",
  tracker: "local-json",
  design: "challenge-greenfield",
};
const stage = { kind: "stage", flowId: FLOW.id, stage: FLOW.stages[0].order, modifiers: [] };
const REQUESTS = [
  { from: "prompt-page", slug: GENERAL },
  { from: "prompt-page", slug: GENERAL, outputMode: "inline" },
  { from: "prompt-page", slug: TASK.slug },
  { from: "prompt-page", slug: TASK.slug, outputMode: "task-only" },
  { from: "prompt-list", slug: TASK.slug },
  { from: "extras", take: ["lists"] },
  lists,
  { ...lists, format: "checklist" },
  { ...lists, purpose: null },
  { ...assignment },
];

const glossesOf = ({ content }) =>
  parseVocabSections(content).flatMap(({ items }) => items.flatMap(({ gloss }) => gloss || []));
const leadsOf = ({ content }) =>
  parseVocabSections(content).flatMap(({ items }) => items.map(({ lead }) => lead));

describe("config/purposes.json", () => {
  const read = (name) =>
    JSON.parse(fs.readFileSync(new URL(`../config/${name}`, import.meta.url), "utf8"));

  test("follows its schema, and each id stands once", () => {
    const validate = new Ajv2020({ allErrors: true }).compile(read("purposes.schema.json"));
    assert.ok(validate(read("purposes.json")), JSON.stringify(validate.errors, null, 2));
    const ids = PURPOSES.purposes.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("the default purpose exists and changes no files", () => {
    assert.equal(findPurpose().id, PURPOSES.default);
    assert.match(findPurpose().text, /change no files/);
    assert.equal(findPurpose("gone"), findPurpose());
  });

  test("an assignment has a purpose for every way the task can run, the careful one first", () => {
    const url = new URL("../../tasks/execute-vocabulary-backlog/prompt.md", import.meta.url);
    const [, options] = /`EXECUTION_MODE`: `[^`]+` \(([^)]+)\)/.exec(fs.readFileSync(url, "utf8"));
    const modes = [...options.matchAll(/`([^`]+)`/g)].map(([, mode]) => mode);
    assert.deepEqual(
      ASSIGNMENT_PURPOSES.map(({ backlog }) => backlog),
      modes,
    );
    assert.equal(modes[0], "audit-and-plan");
  });
});

describe("a copy without a wish for more", () => {
  test("takes every term and no explanation, wherever lists go along", () => {
    for (const request of REQUESTS) {
      const text = copyOf(request);
      const label = JSON.stringify(request);
      for (const doc of [LIST, OWN]) {
        const missing = leadsOf(doc).filter((lead) => !text.includes(lead));
        assert.deepEqual(missing, [], label);
        const kept = glossesOf(doc).filter((gloss) => text.includes(gloss));
        assert.deepEqual(kept, [], label);
      }
      assert.ok(!text.includes(LIST.path), `${label}: the file behind the address explains them`);
    }
  });

  test("names the list and the section of every term, also of a single one", () => {
    const [, section] = parseVocabSections(LIST.content);
    const [term] = section.items;
    const text = copyOf({ kind: "terms", slug: LIST.slug, ids: [term.id], format: "terms" });
    assert.ok(text.endsWith(`# ${LIST.title}\n\n## ${section.title}\n\n- ${term.lead}`), text);
  });

  test("leaves the words of an own list in another form alone, except for explanations", () => {
    const content =
      "# Notes\n\nSee (this) first.\n\n- One (why)\n  - Two (what) more\n* Three (how)";
    const own = makeLocalVocab({ slug: "local-notes", title: "Notes", content });
    const choice = { ...lists, slugs: [own.slug], purpose: null };
    const patch = { vocabs: [own] };
    assert.equal(
      copyOf(choice, patch),
      "# Notes\n\nSee (this) first.\n\n- One\n  - Two (what) more\n* Three",
    );
    assert.equal(copyOf({ ...choice, explained: true }, patch), content);
    assert.match(
      copyOf({ ...choice, format: "checklist" }, patch),
      /^ {2}- \[ \] Two \(what\) more$/m,
    );
  });
});

describe("a copy with explanations", () => {
  test("takes all of them, in full or as the address of the list", () => {
    for (const request of [...REQUESTS, { ...lists, format: "urls" }]) {
      const text = copyOf({ ...request, explained: true });
      const label = JSON.stringify(request);
      assert.ok(text.includes("Own term (own explanation)"), label);
      const missing = glossesOf(LIST).filter((gloss) => !text.includes(gloss));
      assert.ok(missing.length === 0 || text.includes(`/${LIST.path}`), label);
    }
  });

  test("a stage takes them only then", () => {
    const [first] = FLOW.stages[0].slugs.map(findVocab).filter((doc) => glossesOf(doc).length > 0);
    const [gloss] = glossesOf(first);
    assert.ok(!copyOf(stage).includes(gloss));
    assert.ok(copyOf({ ...stage, explained: true }).includes(gloss));
  });
});

describe("what the agent should do with the terms", () => {
  const purposeIn = (text) => PURPOSES.purposes.filter((purpose) => text.includes(purpose.text));
  const idsIn = (text) => purposeIn(text).map(({ id }) => id);

  test("is to discuss them, until a person chooses another purpose", () => {
    for (const request of [lists, { from: "extras", take: ["lists"] }, stage]) {
      const label = JSON.stringify(request);
      assert.deepEqual(idsIn(copyOf(request)), ["discuss"], label);
      assert.deepEqual(idsIn(copyOf({ ...request, purpose: "change" })), ["change"], label);
      assert.deepEqual(idsIn(copyOf({ ...request, purpose: "gone" })), ["discuss"], label);
      const bare = copyOf({ ...request, purpose: null });
      assert.deepEqual(idsIn(bare), [], label);
      assert.ok(!bare.includes(PURPOSES.sense), label);
    }
  });

  test("is not asked beside a prompt or a task, which say it themselves", () => {
    const task = { paramValues: { [GENERAL]: { TASK_BRIEF: "Fix the crash" } } };
    const texts = [
      ...REQUESTS.filter(({ from }) => from?.startsWith("prompt")).map((request) =>
        copyOf(request),
      ),
      copyOf({ from: "extras", take: ["task", "lists"], purpose: "change" }, {}, task),
    ];
    for (const text of texts) {
      assert.deepEqual(idsIn(text), []);
      assert.equal(text.split(PURPOSES.withTask).length, 2);
      assert.ok(text.includes(PURPOSES.sense));
    }
  });

  test("is not asked in a checklist, nor where no list goes along", () => {
    assert.deepEqual(idsIn(copyOf({ ...lists, format: "checklist", purpose: "check" })), []);
    const none = { attachedVocabs: [] };
    for (const outputMode of ["compact", "inline", "task-only"]) {
      const text = copyOf({ from: "prompt-page", slug: GENERAL, outputMode }, {}, none);
      assert.ok(!text.includes(PURPOSES.withTask) && !text.includes(PURPOSES.sense), outputMode);
    }
  });

  test("stands before the terms, with how to read them", () => {
    const text = copyOf(lists);
    const [request, sense, terms] = [findPurpose().text, PURPOSES.sense, `### ${LIST.title}`];
    assert.ok(text.indexOf(request) >= 0 && text.indexOf(request) < text.indexOf(sense));
    assert.ok(text.indexOf(sense) < text.indexOf(terms));
  });
});

describe("the search links in a text for an agent", () => {
  const addressOf = (pattern) => pattern.replace("{question}", "QUESTION");
  const withRequest = REQUESTS.filter(
    ({ format, purpose }) => format !== "checklist" && purpose !== null,
  );

  test("stand in every text with a request while they are on, once", () => {
    for (const request of [...withRequest, stage]) {
      const text = copyOf(request, { learning: service });
      const label = JSON.stringify(request);
      assert.equal(text.split(addressOf(service.ask)).length, 2, label);
      assert.equal(text.split(addressOf(service.pictures)).length, 2, label);
      assert.doesNotMatch(text, /\{(ask|pictures|question)\}/, label);
    }
  });

  test("are gone when they are switched off, and follow the chosen service", () => {
    const names = LEARNING.services.map(({ ask }) => new URL(ask).host);
    const hostsIn = (learning) =>
      names.filter((name) => copyOf(lists, { learning }).includes(name));
    assert.deepEqual(hostsIn(null), []);
    for (const [at, learning] of LEARNING.services.entries()) {
      assert.deepEqual(hostsIn(learning), [names[at]]);
    }
    const without = LEARNING.services.find(({ pictures }) => pictures === undefined);
    assert.doesNotMatch(copyOf(lists, { learning: without }), /for pictures|undefined/);
  });
});

describe("the assignment", () => {
  const [term] = parseVocabSections(LIST.content)[0].items;

  test("leads to the task and sets what the person chose", () => {
    const text = copyOf(assignment);
    assert.match(
      text,
      /- Task: https:\/\/\S+\/main\/tasks\/execute-vocabulary-backlog\/prompt\.md\n/,
    );
    assert.match(text, /- `TRACKER_MODE`: `local-json`/);
    assert.match(text, /- `EXECUTION_MODE`: `audit-and-plan`/);
    assert.match(text, /- `DESIGN_SYSTEM_POSTURE`: `challenge-greenfield`/);
    assert.match(
      copyOf({ ...assignment, purpose: "change" }),
      /`EXECUTION_MODE`: `end-to-end-waves`/,
    );
  });

  test("lets the agent do no work for a purpose that has none", () => {
    for (const purpose of ["discuss", "gone", ""]) {
      assert.match(copyOf({ ...assignment, purpose }), /`EXECUTION_MODE`: `audit-and-plan`/);
    }
  });

  test("holds only the ticked terms of a list, also with explanations", () => {
    const ticked = { ...assignment, terms: { [LIST.slug]: [term.id] }, explained: true };
    const text = copyOf(ticked);
    assert.ok(text.includes(`- ${term.raw}`));
    assert.ok(!text.includes(LIST.path));
    const others = leadsOf(LIST).filter((lead) => lead !== term.lead && text.includes(`- ${lead}`));
    assert.deepEqual(others, []);
  });

  test("names the files of the library only with explanations, and never one for an own list", () => {
    const text = copyOf({ ...assignment, explained: true });
    assert.ok(text.includes(`/main/${LIST.path}`));
    assert.ok(!text.includes(`### ${LIST.title}`) && text.includes(`### ${OWN.title}`));
  });
});
