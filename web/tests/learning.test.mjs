import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, test } from "node:test";

import Ajv2020 from "ajv/dist/2020.js";

import { LEARNING } from "../src/config.ts";
import {
  chooseSubject,
  findService,
  offerLearning,
  questionsFor,
  writeQuestion,
} from "../src/domain/learning.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { findVocab, makeLocalVocab, manifest } from "./support.mjs";

const { services, questions, listGroups } = LEARNING;
const lists = manifest.vocabularies;
const google = findService(LEARNING, "google-ai-mode");
const ask = (id) => questions.find((question) => question.id === id);
const idsOf = ({ items }) => items.map(({ id }) => id);
const questionIn = (href) => new URL(href).searchParams.get("q");
const labelsFor = (subject, service = google) =>
  questionsFor(LEARNING, service, subject).map(({ label }) => label);

describe("config/learning.json", () => {
  const read = (name) =>
    JSON.parse(fs.readFileSync(new URL(`../config/${name}`, import.meta.url), "utf8"));

  test("follows its schema", () => {
    const validate = new Ajv2020({ allErrors: true }).compile(read("learning.schema.json"));
    assert.ok(validate(read("learning.json")), JSON.stringify(validate.errors, null, 2));
  });

  test("has each id once and names only services and groups that exist", () => {
    for (const entries of [services, questions]) {
      const ids = entries.map(({ id }) => id);
      assert.equal(new Set(ids).size, ids.length, `An id stands twice: ${ids}`);
    }
    assert.ok(services.some(({ id }) => id === LEARNING.defaultService));
    for (const { id, lists: group } of questions) {
      assert.ok(group === undefined || Object.hasOwn(listGroups, group), `${id}: ${group}`);
    }
  });

  test("names only domains and lists that exist, none of them in vain", () => {
    const domainOf = new Map(lists.map(({ slug, domainSlug }) => [slug, domainSlug]));
    const domains = new Set(domainOf.values());
    for (const group of Object.values(listGroups)) {
      const isInDomains = (slug) => group.domains.includes(domainOf.get(slug));
      assert.deepEqual(
        group.domains.filter((slug) => !domains.has(slug)),
        [],
      );
      assert.deepEqual(
        group.lists.filter((slug) => !domainOf.has(slug) || isInDomains(slug)),
        [],
      );
      assert.deepEqual(
        group.except.filter((slug) => !isInDomains(slug)),
        [],
      );
    }
  });

  test("leaves no gap in a question", () => {
    const subject = chooseSubject(findVocab("composition"));
    for (const question of questions) {
      assert.doesNotMatch(writeQuestion(question, subject), /[{}]/, question.id);
    }
  });
});

describe("What a person can learn about", () => {
  const list = findVocab("composition");
  const [first, second] = parseVocabSections(list.content);

  test("the chosen terms decide whether it is a term, a section, a choice or the list", () => {
    const scopeOf = (ids) => chooseSubject(list, ids)?.scope;
    assert.equal(scopeOf([first.items[0].id]), "term");
    assert.equal(scopeOf(idsOf(first)), "section");
    assert.equal(scopeOf(idsOf(first).slice(1)), "choice");
    assert.equal(scopeOf([...idsOf(first), ...idsOf(second)]), "choice");
    assert.equal(scopeOf(), "list");
    assert.equal(scopeOf(["gone:0"]), undefined);
    assert.equal(scopeOf([]), undefined);
  });

  test("a question names the domain, the list and the section of a term, but no explanation", () => {
    const text = writeQuestion(ask("explain"), chooseSubject(list, [first.items[0].id]));
    for (const words of [list.domain, list.title, first.title, first.items[0].lead]) {
      assert.ok(text.includes(words), `${words} is missing in: ${text}`);
    }
    for (const doc of lists) {
      const whole = writeQuestion(ask("explain"), chooseSubject(doc));
      for (const { gloss } of parseVocabSections(doc.content).flatMap(({ items }) => items)) {
        assert.ok(!gloss || !whole.includes(gloss), `${doc.slug}: ${gloss}`);
      }
    }
  });

  test("a question about more than one section says which term belongs to which section", () => {
    const [a] = first.items;
    const [b] = second.items;
    const text = writeQuestion(ask("teach"), chooseSubject(list, [a.id, b.id]));
    assert.ok(text.includes(`${first.title}: ${a.lead}. ${second.title}: ${b.lead}`), text);
  });
});

describe("The questions that are offered", () => {
  const visual = findVocab("composition");
  const other = findVocab("debugging");
  const [term] = parseVocabSections(visual.content)[0].items;

  test("pictures only for lists about something that can be seen, each label once", () => {
    assert.ok(labelsFor(chooseSubject(visual)).includes("Show pictures"));
    assert.ok(!labelsFor(chooseSubject(other)).includes("Show pictures"));
    assert.ok(!labelsFor(chooseSubject(findVocab("gpu-programming"))).includes("Show pictures"));
    for (const service of services) {
      const labels = labelsFor(chooseSubject(visual, [term.id]), service);
      assert.equal(new Set(labels).size, labels.length, `${service.id}: ${labels}`);
      assert.ok(labels.includes("Show pictures"), service.id);
    }
  });

  test("pictures of one term come from the search for pictures where the service has one", () => {
    const subject = chooseSubject(visual, [term.id]);
    const hrefWith = (service) => {
      const question = questionsFor(LEARNING, service, subject).find(
        ({ label }) => label === "Show pictures",
      );
      return offerLearning({ service, question, subject }).href;
    };
    assert.equal(new URL(hrefWith(google)).searchParams.get("udm"), "2");
    assert.equal(questionIn(hrefWith(google)), `${term.lead} ${visual.title}`);
    const without = services.find(({ pictures }) => pictures === undefined);
    assert.ok(hrefWith(without).startsWith(without.ask.split("{")[0]));
  });

  test("what is missing is asked only about a whole section or list", () => {
    const { label } = ask("missing");
    const ids = idsOf(parseVocabSections(other.content)[0]);
    assert.ok(labelsFor(chooseSubject(other)).includes(label));
    assert.ok(labelsFor(chooseSubject(other, ids)).includes(label));
    assert.ok(!labelsFor(chooseSubject(other, ids.slice(1))).includes(label));
    assert.ok(!labelsFor(chooseSubject(other, ids.slice(0, 1))).includes(label));
  });

  test("a new service, group and question need no code", () => {
    const service = {
      id: "new",
      name: "New",
      ask: "https://new.example/ask?lang=en&text={question}",
      start: "https://new.example/",
      maxAddressLength: 900,
    };
    const question = {
      id: "quiz",
      label: "Quiz me",
      about: "",
      text: "Quiz: {terms} ({list})",
      for: ["term"],
      lists: "bugs",
    };
    const config = {
      defaultService: "new",
      services: [service],
      listGroups: { bugs: { domains: [], lists: [other.slug], except: [] } },
      questions: [question],
    };
    const [bug] = parseVocabSections(other.content)[0].items;
    const subject = chooseSubject(other, [bug.id]);
    assert.equal(findService(config, "gone"), service);
    assert.deepEqual(questionsFor(config, service, subject), [question]);
    assert.deepEqual(questionsFor(config, service, chooseSubject(visual, [term.id])), []);
    const { href } = offerLearning({ service, question, subject });
    assert.equal(new URL(href).searchParams.get("text"), `Quiz: ${bug.lead} (${other.title})`);
  });
});

describe("The address", () => {
  const offersFor = (service, subject) =>
    questionsFor(LEARNING, service, subject).map((question) => ({
      where: `${service.id}, ${question.id}, ${subject.list.slug}, ${subject.sections[0].title}`,
      offer: offerLearning({ service, question, subject }),
    }));

  test("every section of the library fits into one address of every service", () => {
    const sections = lists.flatMap((doc) =>
      parseVocabSections(doc.content).map((section) => chooseSubject(doc, idsOf(section))),
    );
    const offers = services.flatMap((service) =>
      sections.flatMap((subject) => offersFor(service, subject)),
    );
    const tooLong = offers.filter(({ offer }) => offer.kind !== "link");
    assert.deepEqual(
      tooLong.map(({ where }) => where),
      [],
    );
  });

  test("no address of a list is longer than the service takes", () => {
    const wholes = lists.map((doc) => chooseSubject(doc));
    for (const service of services) {
      for (const { where, offer } of wholes.flatMap((subject) => offersFor(service, subject))) {
        const hrefs = offer.steps?.map(({ href }) => href) ?? [offer.href];
        assert.ok(hrefs.length > 0, where);
        assert.ok(
          Math.max(...hrefs.map(({ length }) => length)) <= service.maxAddressLength,
          where,
        );
      }
    }
  });

  test("a list that is too long loses no term when its sections go one after the other", () => {
    const question = ask("go-through");
    const offerFor = (doc) =>
      offerLearning({ service: google, question, subject: chooseSubject(doc) });
    const long = lists.filter((doc) => offerFor(doc).kind === "too-long");
    assert.ok(long.length > 20, `Only ${long.length} lists are too long`);
    for (const doc of long) {
      const offer = offerFor(doc);
      assert.equal(offer.question, writeQuestion(question, chooseSubject(doc)));
      assert.equal(offer.start, google.start);
      const sections = parseVocabSections(doc.content);
      assert.deepEqual(
        offer.steps.map(({ title }) => title),
        sections.map(({ title }) => title),
      );
      for (const [at, { items }] of sections.entries()) {
        const names = items.map(({ lead }) => lead.replaceAll("`", "")).join("; ");
        assert.ok(questionIn(offer.steps[at].href).includes(names), `${doc.slug}: ${names}`);
      }
    }
  });

  const offerOwn = (content, service = google) => {
    const subject = chooseSubject(makeLocalVocab({ content: `# Own\n\n## Core\n\n${content}` }));
    return offerLearning({ service, question: ask("explain"), subject, mayShareOwn: true });
  };

  test("a section that is too long is split into parts with every term once", () => {
    const terms = Array.from({ length: 90 }, (_, at) => `A term with some words ${at}`);
    const offer = offerOwn(terms.map((term) => `- ${term}`).join("\n"));
    assert.equal(offer.kind, "too-long");
    assert.ok(offer.steps.length > 1);
    assert.equal(offer.steps[0].title, `Core, part 1 of ${offer.steps.length}`);
    const inSteps = offer.steps.flatMap(({ href }) =>
      questionIn(href).match(/A term with some words \d+/g),
    );
    assert.deepEqual(inSteps, terms);
  });

  test("one term that is too long leaves the way by the clipboard", () => {
    const offer = offerOwn(`- ${"long ".repeat(800)}`);
    assert.equal(offer.kind, "too-long");
    assert.deepEqual(offer.steps, []);
    assert.ok(offer.question.includes("long long"));
  });

  test("signs in a term change neither the question nor the address around it", () => {
    const lead = 'C++ & C# = 100% #1? "a/b" $& {list} 日本 é';
    for (const service of services) {
      const { href, question } = offerOwn(`- ${lead}`, service);
      assert.equal(new URL(href).origin, new URL(service.ask).origin);
      assert.equal(new URL(href).hash, "");
      assert.ok(questionIn(href).includes(lead), questionIn(href));
      assert.equal(questionIn(href), question);
    }
    const half = String.fromCharCode(0xd83d);
    assert.equal(offerOwn(`- half ${half} pair`).kind, "link");
  });
});

describe("Own lists", () => {
  const doc = makeLocalVocab({
    title: "Secret plans",
    content: "# Secret plans\n\n## Core\n\n- Hidden term (why it is hidden)\n- Other term",
  });
  const subject = chooseSubject(doc);
  const options = { service: google, question: ask("explain"), subject };

  test("nothing of them stands in an address before the person has agreed", () => {
    for (const service of services) {
      for (const question of questionsFor(LEARNING, service, subject)) {
        const offer = offerLearning({ service, question, subject });
        assert.equal(offer.kind, "ask-first");
        assert.ok(offer.notice.includes(service.name) && offer.notice.includes(doc.title));
        assert.doesNotMatch(JSON.stringify(offer), /https?:|Hidden term/);
      }
    }
  });

  test("after that, only the names of list, section and terms go along", () => {
    const text = questionIn(offerLearning({ ...options, mayShareOwn: true }).href);
    assert.ok(text.includes("Field: Secret plans, Core. Terms: Hidden term; Other term."), text);
    assert.doesNotMatch(text, /why it is hidden|Custom/);
  });

  test("a list of the library needs no question", () => {
    const ofLibrary = chooseSubject(findVocab("composition"));
    assert.notEqual(offerLearning({ ...options, subject: ofLibrary }).kind, "ask-first");
  });
});

test("a service that is no longer there gives way to the default one", () => {
  assert.equal(findService(LEARNING, "gone").id, LEARNING.defaultService);
  for (const service of services) assert.equal(findService(LEARNING, service.id), service);
});
