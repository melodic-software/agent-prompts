import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { catchCopies } from "./copies.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const COPIES_KEY = "agent_prompts_copies_v1";
const TAB_KEY = "agent_prompts_tab_copies_v1";
const GENERAL = "__general__";
const [CARD_A, CARD_B] = manifest.cards;
const [LIST] = manifest.vocabularies;
const [RULE] = manifest.rulesDocs;
const RULES = "- never touch the billing module\n- answer in haiku";
const TASK = "Fix the private client login";
const FROM_PAGE = { from: "prompt-page", slug: GENERAL };
const FROM_LIST = { from: "prompt-list", slug: GENERAL };
const deliveryIn = (text) => /`DELIVERY_MODE`: `([^`]+)`/.exec(text)?.[1];

describe("one command for every copy", () => {
  let copied;
  const { fakes, openTab, reloadTab } = setupApp(manifest);
  beforeEach((t) => {
    fakes.localStorage.clear();
    copied = catchCopies(t, fakes);
  });

  const save = (state) => fakes.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  const say = (tab, request = null) => tab.current.describeStatus(request);
  const copyAs = (tab, request) => act(() => tab.current.copies.copy(request));
  const again = (tab, id) => act(() => tab.current.copies.takeAgain(id));
  const inBrowser = () => fakes.localStorage.getItem(COPIES_KEY);

  async function openUsualSet() {
    save({ temporaryRules: RULES, selectedSlug: GENERAL });
    const tab = await openTab();
    await act(() => tab.current.cards.toggleSelect(CARD_A.slug));
    await act(() => tab.current.cards.toggleSelect(CARD_B.slug));
    await act(() => tab.current.setParam(GENERAL, "TASK_BRIEF", TASK));
    return tab;
  }

  describe("take again", () => {
    test("the same tab gives the identical text, also after a reload, and switches nothing on", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, FROM_PAGE);
      await act(() => tab.current.startOver());
      await again(tab);
      const reloaded = await reloadTab();
      await again(reloaded);
      assert.match(copied[0], new RegExp(TASK));
      assert.match(copied[0], /answer in haiku/);
      assert.deepEqual(copied, Array(3).fill(copied[0]));
      assert.deepEqual(reloaded.current.cards.selectedSlugs, []);
    });

    test("a new tab gives it without the words for the task and with the own rules of now", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, FROM_PAGE);
      await act(() => tab.current.cards.setTemporaryRules("- the rules of today"));
      const next = await openTab();
      assert.match(next.current.copies.recent[0].sentence, /Your rules, 1 line$/);
      await again(next);
      const text = copied.at(-1);
      assert.match(text, /the rules of today/);
      assert.doesNotMatch(text, /answer in haiku|private client/);
      assert.ok(text.includes(CARD_A.content.trim()) && text.includes(CARD_B.content.trim()));
      assert.deepEqual(next.current.cards.selectedSlugs, []);
    });

    test("the browser keeps neither the own rules nor the words for the task", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, FROM_PAGE);
      await copyAs(tab, { from: "extras", take: ["task", "own-rules"] });
      assert.equal(JSON.parse(inBrowser()).length, 2);
      assert.doesNotMatch(inBrowser(), /haiku|private client/);
      assert.doesNotMatch(fakes.sessionStorage.getItem(TAB_KEY), /haiku/);
    });

    test("the browser does not keep what was typed into a field without a preset", async () => {
      const slug = "local-letter";
      const params = [
        { name: "CLIENT", default: "", allowed: "value" },
        { name: "TONE", default: "calm", allowed: "value" },
      ];
      const promptMd = "Write to {{CLIENT}} in a {{TONE}} tone.";
      save({ localPrompts: [{ slug, title: "Letter", promptMd, params }] });
      const tab = await openTab(`#/prompts/${slug}`);
      await act(() => tab.current.setParam(slug, "CLIENT", "Private Client Ltd"));
      await act(() => tab.current.setParam(slug, "TONE", "warm"));
      await copyAs(tab, { from: "prompt-page", slug });
      assert.match(copied[0], /Write to Private Client Ltd in a warm tone/);
      assert.doesNotMatch(inBrowser(), /Private Client/);
      assert.match(inBrowser(), /warm/);
      await again(await reloadTab());
      assert.equal(copied[1], copied[0]);
    });

    test("end-to-end chosen for one session ends with a reload", async () => {
      const tab = await openUsualSet();
      await act(() => tab.current.patchSession({ deliveryMode: "end-to-end" }));
      await copyAs(tab, FROM_PAGE);
      await again(tab);
      assert.deepEqual(copied.map(deliveryIn), ["end-to-end", "end-to-end"]);
      const reloaded = await reloadTab();
      assert.doesNotMatch(reloaded.current.copies.recent[0].sentence, /without asking/);
      await again(reloaded);
      assert.equal(deliveryIn(copied.at(-1)), "ask-before-merge");
    });

    test("every kind of copy comes back, newest first, each once", async () => {
      const requests = [
        FROM_LIST,
        { kind: "extras", task: "", lists: [], cards: [CARD_A.slug], ownRules: false },
        { from: "extras", take: ["own-rules"] },
        { kind: "lists", slugs: [LIST.slug], format: "terms" },
        { kind: "document", path: RULE.path },
      ];
      save({ temporaryRules: RULES });
      const tab = await openTab();
      for (const request of [...requests, requests[1]]) await copyAs(tab, request);
      const [prompt, card, rules, list, rule] = copied;
      const next = await openTab();
      const { recent } = next.current.copies;
      assert.equal(new Set(recent.map(({ sentence }) => sentence)).size, requests.length);
      for (const { id } of recent) await again(next, id);
      assert.deepEqual(copied.slice(requests.length + 1), [card, rule, list, rules, prompt]);
      const idsOf = (copies) => copies.map(({ id }) => id).sort();
      assert.deepEqual(idsOf(next.current.copies.recent), idsOf(recent));
    });

    test("every form and purpose of a copy is still there in a new tab", async () => {
      const [section] = parseVocabSections(LIST.content);
      const terms = { kind: "terms", slug: LIST.slug, ids: [section.items[0].id], format: "terms" };
      const lists = { kind: "lists", slugs: [LIST.slug], format: "terms" };
      const [{ id: flowId, stages }] = manifest.vocabFlows;
      const requests = [
        { ...lists, explained: true, purpose: "change" },
        { ...lists, format: "checklist", explained: true },
        { ...terms, purpose: null },
        { ...terms, format: "checklist" },
        { kind: "stage", flowId, stage: stages[0].order, modifiers: [], purpose: "check" },
        {
          kind: "assignment",
          slugs: [LIST.slug],
          purpose: "change",
          tracker: "local-json",
          design: "challenge-greenfield",
          explained: true,
        },
        { from: "extras", take: ["lists"], explained: true, purpose: "check" },
        { ...FROM_PAGE, explained: true },
      ];
      save({ attachedVocabs: [LIST.slug] });
      const tab = await openTab();
      for (const request of requests) await copyAs(tab, request);
      const { recent } = (await openTab()).current.copies;
      assert.deepEqual(recent.map(({ text }) => text).reverse(), copied);
    });

    test("the list holds the last eight and can be emptied", async () => {
      const tab = await openTab();
      for (const { slug } of manifest.cards.slice(0, 9)) {
        await copyAs(tab, { kind: "extras", task: "", lists: [], cards: [slug], ownRules: false });
      }
      assert.equal(tab.current.copies.recent.length, 8);
      assert.match(tab.current.copies.recent[0].sentence, new RegExp(manifest.cards[8].title));
      await act(() => tab.current.copies.removeRecent());
      assert.deepEqual(tab.current.copies.recent, []);
      assert.equal(inBrowser(), "[]");
      assert.equal(fakes.sessionStorage.getItem(TAB_KEY), "{}");
      assert.equal(tab.current.copies.takeAgain(), false);
      await act(() => tab.current.copies.restoreRecent());
      assert.equal(tab.current.copies.recent.length, 8);
      await again(tab);
      assert.equal(copied.at(-1), copied.at(-2));
    });

    test("the same copy after a reload takes its old place in the list", async () => {
      const [section] = parseVocabSections(LIST.content);
      const tab = await openTab();
      await act(() => tab.current.lists.setOn([LIST.slug], true));
      await act(() => tab.current.lists.setTicks(LIST.slug, [section.items[0].id]));
      const requests = [FROM_PAGE, { from: "extras", take: ["lists"], purpose: "check" }];
      for (const request of requests) await copyAs(tab, request);
      const idsInBrowser = () => JSON.parse(inBrowser()).map(({ id }) => id);
      const before = idsInBrowser();
      assert.equal(before.length, requests.length);
      const reloaded = await reloadTab();
      for (const request of requests) await copyAs(reloaded, request);
      assert.deepEqual(copied.slice(2), copied.slice(0, 2));
      assert.deepEqual(idsInBrowser(), before);
    });

    test("removed copies come back once, also when one was copied again", async () => {
      const tab = await openTab();
      const requests = [FROM_LIST, { kind: "document", path: RULE.path }];
      for (const request of requests) await copyAs(tab, request);
      assert.equal(tab.current.copies.canRestore, false);
      await act(() => tab.current.copies.removeRecent());
      assert.equal(tab.current.copies.canRestore, true);
      await copyAs(tab, FROM_LIST);
      assert.equal(tab.current.copies.canRestore, true);
      await act(() => tab.current.copies.restoreRecent());
      assert.equal(tab.current.copies.canRestore, false);
      assert.equal(JSON.parse(inBrowser()).length, requests.length);
    });

    test("a copy in another tab arrives, and neither tab drops a copy of the other", async () => {
      const a = await openTab();
      const b = await openTab();
      await copyAs(a, FROM_LIST);
      await copyAs(b, { kind: "document", path: RULE.path });
      await act(() =>
        fakes.window.dispatchEvent(Object.assign(new Event("storage"), { key: COPIES_KEY })),
      );
      assert.equal(a.current.copies.recent.length, 2);
      assert.equal(b.current.copies.recent.length, 2);
    });

    test("entries that are broken or whose parts are gone do not show", async () => {
      const card = { kind: "extras", task: "", lists: [], cards: [CARD_A.slug], ownRules: false };
      const entry = (id, choice) => ({ id, at: 1, choice });
      fakes.localStorage.setItem(
        COPIES_KEY,
        JSON.stringify([
          7,
          entry("a", { kind: "toString" }),
          entry("b", { ...card, cards: ["gone"] }),
          entry("c", { kind: "lists" }),
          entry("d", card),
        ]),
      );
      const tab = await openTab();
      assert.deepEqual(
        tab.current.copies.recent.map(({ id }) => id),
        ["d"],
      );
      fakes.localStorage.setItem(COPIES_KEY, "{broken");
      assert.deepEqual((await openTab()).current.copies.recent, []);
    });
  });

  describe("what the page says", () => {
    test("the line stands for as long as the main button would take the same text", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, FROM_PAGE);
      assert.match(say(tab, FROM_PAGE).text, /^Copied \d\d:\d\d$/);
      assert.deepEqual([say(tab, FROM_PAGE).isTaken, say(tab, FROM_PAGE).tone], [true, "ok"]);
      await copyAs(tab, FROM_PAGE);
      assert.match(say(tab, FROM_PAGE).text, /^Copied \d\d:\d\d, 2 times$/);
      assert.equal(say(tab, FROM_PAGE).canCopyAgain, false);

      await act(() => tab.current.setParam(GENERAL, "TASK_BRIEF", "Another task"));
      const changed = say(tab, FROM_PAGE);
      assert.match(changed.text, /^Changed since the copy at \d\d:\d\d$/);
      assert.deepEqual([changed.isTaken, changed.canCopyAgain], [false, true]);
      await act(() => tab.current.setParam(GENERAL, "TASK_BRIEF", TASK));
      assert.equal(say(tab, FROM_PAGE).isTaken, true);
    });

    test("a copy of something else names what was taken", async () => {
      const tab = await openUsualSet();
      const oneCard = {
        kind: "extras",
        task: "",
        lists: [],
        cards: [CARD_A.slug],
        ownRules: false,
      };
      await copyAs(tab, oneCard);
      const words = `${CARD_A.title}, card, nothing else`;
      assert.ok(say(tab, FROM_PAGE).text.endsWith(`: ${words}`), say(tab, FROM_PAGE).text);
      assert.equal(say(tab, FROM_PAGE).isTaken, false);
      assert.ok(tab.current.announcement.text.endsWith(words));
    });

    test("a missing value is named beside the copy", async () => {
      const tab = await openTab("#/prompts/distill-artifact");
      const request = { from: "prompt-page", slug: "distill-artifact" };
      await copyAs(tab, request);
      assert.match(say(tab, request).text, /^Copied \d\d:\d\d\. Target is missing$/);
      assert.equal(say(tab, request).tone, "warn");
    });

    test("a page that opens again names the last copy until something happens", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, FROM_PAGE);
      const reloaded = await reloadTab();
      const { text, isEarlier } = say(reloaded, FROM_PAGE);
      assert.match(text, /^Last copy .*\d\d:\d\d: General session, Ask before merge, .*2 cards/);
      assert.equal(isEarlier, true);
      assert.equal(reloaded.current.announcement.text, "");
      await act(() => reloaded.current.startOver());
      assert.match(say(reloaded, FROM_PAGE).text, /^Started over: 2 cards and the task cleared$/);
    });

    test("a copy ends the message of a step and leaves its Undo", async () => {
      const tab = await openUsualSet();
      const leaveOut = { kind: "card-off", slug: CARD_A.slug };
      await act(() => tab.current.changePart(leaveOut, FROM_PAGE));
      assert.equal(say(tab, FROM_PAGE).text, `Switched off “${CARD_A.title}”`);
      assert.equal(tab.current.announcement.text, `Switched off “${CARD_A.title}”`);
      assert.equal(tab.current.undoOffer.isNewest, true);
      await copyAs(tab, FROM_PAGE);
      assert.equal(say(tab, FROM_PAGE).isTaken, true);
      assert.equal(tab.current.undoOffer.isNewest, false);
      await act(() => tab.current.undoLastStep());
      assert.deepEqual(tab.current.cards.selectedSlugs, [CARD_A.slug, CARD_B.slug]);
      assert.equal(say(tab, FROM_PAGE).text, `Undone: Switched off “${CARD_A.title}”`);
    });

    test("a switch of a row says itself, so that the line is silent for a screen reader", async () => {
      const tab = await openTab();
      await act(() => tab.current.cards.toggleSelect(CARD_A.slug));
      assert.equal(say(tab).text, `Switched on “${CARD_A.title}”`);
      assert.equal(tab.current.announcement.text, "");
      assert.ok(tab.current.undoOffer);
    });

    test("a refused clipboard shows the text until the next change, and nothing is remembered", async () => {
      const tab = await openUsualSet();
      fakes.document.execCommand = () => false;
      await copyAs(tab, FROM_PAGE);
      const { failedText, preview } = tab.current.copies;
      assert.equal(failedText, preview(FROM_PAGE).text);
      assert.equal(say(tab, FROM_PAGE).tone, "danger");
      assert.equal(tab.current.announcement.isAlert, true);
      assert.deepEqual(tab.current.copies.recent, []);
      assert.equal(tab.current.isCopiedValue(GENERAL, "TASK_BRIEF"), false);
      await act(() => tab.current.cards.toggleSelect(CARD_B.slug));
      assert.equal(tab.current.copies.failedText, null);
    });

    test("the text on the page of a prompt is the text of its copy", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, FROM_PAGE);
      assert.equal(copied[0], tab.current.copies.page.text);
      assert.deepEqual(tab.current.copies.status.parts, tab.current.copies.page.parts);
    });

    test("one step makes a prompt that merges without asking ask first", async () => {
      const slug = "drain-repository-backlog";
      const tab = await openTab();
      const request = { from: "prompt-list", slug };
      assert.equal(deliveryIn(tab.current.copies.preview(request).text), "end-to-end");
      await act(() => tab.current.changePart({ kind: "ask-before-merge" }, request));
      assert.equal(deliveryIn(tab.current.copies.preview(request).text), "ask-before-merge");
      await act(() => tab.current.undoLastStep());
      assert.equal(deliveryIn(tab.current.copies.preview(request).text), "end-to-end");
    });
  });

  describe("the extras", () => {
    test("own rules alone, one card and the cards leave everything on", async () => {
      const tab = await openUsualSet();
      await copyAs(tab, { from: "extras", take: ["own-rules"] });
      const { slug } = CARD_B;
      const oneCard = { kind: "extras", task: "", lists: [], cards: [slug], ownRules: false };
      await copyAs(tab, oneCard);
      await copyAs(tab, { from: "extras", take: ["cards"] });
      assert.match(copied[0], /answer in haiku/);
      assert.ok(!copied[0].includes(CARD_A.content.trim()));
      assert.equal(copied[1].trim(), CARD_B.content.trim());
      assert.doesNotMatch(copied[2], /answer in haiku/);
      assert.ok(copied[2].includes(CARD_A.content.trim()));
      assert.deepEqual(tab.current.cards.selectedSlugs, [CARD_A.slug, CARD_B.slug]);
      assert.equal(tab.current.cards.temporaryRules, RULES);
    });

    test("nothing to take is no copy and says so", async () => {
      const tab = await openTab();
      await copyAs(tab, { from: "extras", take: ["cards", "own-rules"] });
      assert.deepEqual(copied, []);
      assert.equal(say(tab).text, "There is nothing to copy here");
      assert.equal(tab.current.copies.status, null);
    });
  });

  describe("the copy key", () => {
    const MAIN = "[data-main-copy]:enabled";
    const reach = (isHidden) => (isHidden ? {} : null);
    const front = ({ buttons = [] } = {}) => ({
      querySelectorAll: (selector) => (selector === MAIN ? buttons : []),
    });

    function showPage(t, { page = front(), dialogs = [] }) {
      const added = {
        querySelectorAll: (selector) =>
          selector === "dialog[open]" ? dialogs : page.querySelectorAll(selector),
      };
      const { querySelectorAll } = fakes.document;
      Object.assign(fakes.document, added);
      t.after(() => Object.assign(fakes.document, { querySelectorAll }));
    }

    function mainCopy(pressed, name, { hidden = false } = {}) {
      return { closest: () => reach(hidden), click: () => pressed.push(name) };
    }

    const pressKey = () => {
      const init = { key: "C", ctrlKey: true, shiftKey: true };
      const event = Object.assign(new Event("keydown", { cancelable: true }), init);
      return act(() => fakes.window.dispatchEvent(event));
    };

    test("it presses the main Copy that can be used, in the front window", async (t) => {
      const pressed = [];
      await openTab();
      const page = front({
        buttons: [mainCopy(pressed, "hidden", { hidden: true }), mainCopy(pressed, "page")],
      });
      showPage(t, { page });
      await pressKey();
      const dialog = front({ buttons: [mainCopy(pressed, "dialog")] });
      showPage(t, { page, dialogs: [front(), dialog] });
      await pressKey();
      assert.deepEqual(pressed, ["page", "dialog"]);
    });

    test("with nothing to copy it says so and leaves the clipboard alone", async (t) => {
      const tab = await openTab();
      showPage(t, {});
      await pressKey();
      assert.deepEqual(copied, []);
      assert.equal(say(tab).text, "There is nothing to copy here");
    });
  });
});
