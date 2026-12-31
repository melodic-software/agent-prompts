import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LEARNING } from "../src/config.ts";
import { chooseSubject } from "../src/domain/learning.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { startComponentServer } from "./component-server.mjs";
import { setupPages } from "./page-harness.mjs";
import { findVocab, makeLocalVocab } from "./support.mjs";

const { open, fakes } = setupPages();
const load = startComponentServer();
beforeEach(() => fakes.localStorage.clear());

const list = findVocab("usability");
const sections = parseVocabSections(list.content);
const terms = sections.flatMap(({ items }) => items);
const PAGE = `#/vocabulary/${list.domainSlug}/${list.slug}`;
const OWN = makeLocalVocab({ id: "local-own-1", slug: "local-own-1" });
const OWN_PAGE = `#/vocabulary/${OWN.domainSlug}/${OWN.slug}`;

const count = (html, pattern) => html.match(pattern)?.length ?? 0;
const capLinks = (html) => html.match(/<a [^>]*aria-label="Learn: [^>]*>/g) ?? [];
const openOwnPage = () => {
  fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify({ localVocabs: [OWN] }));
  return open(OWN_PAGE);
};

async function renderMenu(app, doc, ids, mayShareOwn = false) {
  const { AppContext } = await load("frame/AppContext.tsx");
  const { LearnMenu } = await load("learn/LearnMenu.tsx");
  const subject = chooseSubject(doc, ids);
  const questions = app.learning.questionsFor(subject);
  const learner = { doc, mayShareOwn, agree() {} };
  const menu = createElement(LearnMenu, {
    menuId: "menu",
    name: doc.title,
    learner,
    subject,
    questions,
  });
  return { questions, html: renderToStaticMarkup(createElement(AppContext, { value: app }, menu)) };
}

describe("the caps of a list", () => {
  test("one stands at the list, at each section and at each term", async () => {
    const html = (await open(PAGE)).html();
    assert.equal(count(html, /class="learn"/g), 1 + sections.length + terms.length);
  });

  test("a press opens the first question at the chosen service in a new tab", async () => {
    const links = capLinks((await open(PAGE)).html());
    assert.ok(links.length >= terms.length);
    const start = LEARNING.services[0].ask.split("{question}")[0].replaceAll("&", "&amp;");
    for (const link of links) {
      assert.ok(link.includes(`href="${start}`), link);
      assert.match(link, /target="_blank" rel="noopener noreferrer"/);
    }
  });

  test("one switch hides all of them and stays to bring them back", async () => {
    const page = await open(PAGE);
    await page.change(({ learning }) => learning.setOn(false));
    for (const html of [page.html(), (await open(PAGE)).html()]) {
      assert.equal(count(html, /class="learn"/g), 0);
      assert.equal(count(html, /class="learn-switch"/g), 1);
    }
  });

  test("an own list shows no address of a service before the person agrees", async () => {
    const page = await openOwnPage();
    assert.equal(page.title(), OWN.title);
    assert.equal(count(page.html(), /class="learn"/g), 3);
    assert.deepEqual(capLinks(page.html()), []);
    for (const { ask } of LEARNING.services) {
      assert.ok(!page.html().includes(new URL(ask).host));
    }
  });
});

describe("the menu of a cap", () => {
  test("offers every question that fits as a link and as a text to copy", async () => {
    const { app } = await open(PAGE);
    const { html, questions } = await renderMenu(app, list, [terms[0].id]);
    assert.ok(questions.length > 1);
    for (const { label } of questions) {
      assert.match(
        html,
        new RegExp(`<a class="menu-item"[^>]*>${label.replace("?", "\\?")}<small>`),
      );
      assert.ok(html.includes(`aria-label="Copy the question “${label}”"`));
    }
  });

  test("a list that is too long for one link offers its parts", async () => {
    const { app } = await open(PAGE);
    const { html } = await renderMenu(app, findVocab("interaction"));
    assert.match(html, /<details/);
    assert.ok(count(html, /<li><a class="menu-item" href="https:/g) > 1);
  });

  test("an own list asks first, and has its links after that", async () => {
    const { app } = await openOwnPage();
    const before = await renderMenu(app, OWN);
    assert.match(before.html, /Show the links/);
    assert.equal(count(before.html, /<a /g), 0);
    const after = await renderMenu(app, OWN, undefined, true);
    assert.equal(count(after.html, /<a class="menu-item"/g), after.questions.length);
    assert.doesNotMatch(after.html, /Show the links/);
  });
});

test("Copy of a section takes its terms without their explanations", async () => {
  const { app, html } = await open(PAGE);
  const [first, second] = sections;
  assert.ok(html().includes(`aria-label="Copy ${first.title}"`));
  const ids = first.items.map(({ id }) => id);
  const { text } = app.copies.preview({ kind: "terms", slug: list.slug, ids, format: "terms" });
  assert.ok(first.items.every(({ lead }) => text.includes(lead)));
  assert.ok(!text.includes(second.items[0].lead));
  const explained = first.items.find(({ gloss }) => gloss);
  assert.ok(html().includes(explained.gloss.replaceAll("&", "&amp;")));
  assert.ok(!text.includes(explained.gloss));
});
