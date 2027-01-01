import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { makeLocalVocab, manifest } from "./support.mjs";

const [CARD_A, CARD_B] = manifest.cards.map(({ slug }) => slug);
const [LIST_A, LIST_B] = manifest.vocabularies;
const AUDIT = "#/prompts/audit-dependencies";
const GENERAL = "#/prompts/general";

describe("navigation", () => {
  const { fakes, browser, openTab, reloadTab } = setupApp(manifest);
  beforeEach(() => fakes.localStorage.clear());

  const saidBy = (tab) => tab.current.describeStatus(null).text;
  const scrollBy = (top) => {
    fakes.window.scrollY = top;
  };

  test("the start opens General session, and each tab its own start", async () => {
    const tab = await openTab();
    assert.equal(browser.location.hash, GENERAL);
    assert.equal(tab.current.selectedItem.title, "General session");
    assert.equal(fakes.document.title, "General session, Agent prompts");
    for (const [name, kind] of [
      ["cards", "cards"],
      ["vocabulary", "vocab-lists"],
      ["reading", "own-rules"],
      ["prompts", "prompt"],
    ]) {
      await browser.press(tab.current.tabHref(name));
      assert.deepEqual([tab.current.tab, tab.current.route.kind], [name, kind]);
    }
  });

  test("another tab opens where it was left, at the same height; the same tab opens at its start", async () => {
    const tab = await openTab(AUDIT);
    scrollBy(700);
    await browser.press(tab.current.tabHref("cards"));
    assert.equal(fakes.window.scrollY, 0);
    scrollBy(300);
    assert.equal(tab.current.tabHref("prompts"), AUDIT);
    await browser.press(tab.current.tabHref("prompts"));
    assert.equal(tab.current.selectedItem.slug, "audit-dependencies");
    assert.equal(fakes.window.scrollY, 700);

    assert.equal(tab.current.tabHref("prompts"), GENERAL);
    await browser.press(tab.current.tabHref("prompts"));
    assert.equal(tab.current.selectedItem.title, "General session");
    assert.equal(fakes.window.scrollY, 0);
  });

  test("Back, Forward and a reload return to the height of each page", async () => {
    const tab = await openTab(AUDIT);
    scrollBy(500);
    await browser.press("#/prompts/general");
    scrollBy(40);
    await browser.back();
    assert.equal(tab.current.selectedItem.slug, "audit-dependencies");
    assert.equal(fakes.window.scrollY, 500);
    await browser.forward();
    assert.equal(fakes.window.scrollY, 40);
    scrollBy(90);
    fakes.window.dispatchEvent(new Event("pagehide"));
    fakes.window.scrollY = 0;
    await reloadTab();
    assert.equal(fakes.window.scrollY, 90);
  });

  test("Back from a section returns to where the page was read, a tab to where it was left", async () => {
    const page = "#/rules/references/code-craft.md";
    const tab = await openTab(page);
    scrollBy(1500);
    await browser.press(`${page}?section=quality-cleanup`);
    scrollBy(2424);
    await browser.press("#/cards");
    scrollBy(10);
    await browser.press(tab.current.tabHref("reading"));
    assert.equal(fakes.window.scrollY, 2424);
    await browser.back();
    await browser.back();
    assert.equal(browser.location.hash, `${page}?section=quality-cleanup`);
    assert.equal(fakes.window.scrollY, 2424);
    await browser.back();
    assert.equal(browser.location.hash, page);
    assert.equal(fakes.window.scrollY, 1500);
  });

  test("the title gets the focus after a press, and nothing takes it when the page loads", async () => {
    const tab = await openTab(AUDIT);
    assert.deepEqual(browser.focused, []);
    await browser.press("#/cards");
    assert.deepEqual(browser.focused, ["main h1"]);
    browser.showElement("#value-SCOPE");
    await act(() => tab.current.go({ kind: "prompt", slug: "audit-dependencies" }));
    assert.equal(browser.focused.at(-1), "main h1");
    await act(() => tab.current.go({ kind: "cards" }));
    await act(() =>
      tab.current.go({ kind: "prompt", slug: "audit-dependencies" }, { isSearchHit: true }),
    );
    assert.equal(browser.focused.at(-1), "#value-SCOPE");
    await act(() => tab.current.setParam("audit-dependencies", "SCOPE", "web/"));
    await act(() => tab.current.go({ kind: "cards" }));
    await act(() =>
      tab.current.go({ kind: "prompt", slug: "audit-dependencies" }, { isSearchHit: true }),
    );
    assert.equal(browser.focused.at(-1), "main h1");
  });

  test("a section, a card and a stage are scrolled into view", async () => {
    await openTab();
    for (const [address, element] of [
      ["#/rules/ROOT.md?section=purpose", "#purpose"],
      [`#/cards/${CARD_A}`, `[data-card="${CARD_A}"]`],
      ["#/vocabulary/flows/web-application?stage=3", "#stage-3"],
    ]) {
      browser.showElement(element);
      await browser.press(address);
      assert.equal(browser.scrolled.at(-1), element);
    }
  });

  describe("switches in a link", () => {
    test("they are set once, said, and taken back by Undo", async () => {
      const tab = await openTab("#/cards");
      await act(() => tab.current.cards.toggleSelect(CARD_A));
      await browser.typeAddress(`#/cards?sel=${CARD_B}`);
      assert.deepEqual(tab.current.cards.selectedSlugs, [CARD_B]);
      assert.equal(saidBy(tab), "The link switched on 1 card");
      assert.notEqual(tab.current.announcement.text, "");
      await act(() => tab.current.undoLastStep());
      assert.deepEqual(tab.current.cards.selectedSlugs, [CARD_A]);

      await browser.press("#/prompts/general");
      await browser.back();
      assert.deepEqual(tab.current.cards.selectedSlugs, [CARD_A]);
      const reloaded = await reloadTab();
      assert.deepEqual(reloaded.current.cards.selectedSlugs, [CARD_A]);
    });

    test("a link that is pressed on the page sets them, and Back does not set them again", async () => {
      const tab = await openTab("#/cards");
      await browser.press(`${AUDIT}?sel=${LIST_A.slug}`);
      assert.deepEqual(tab.current.lists.on, [LIST_A.slug]);
      assert.equal(saidBy(tab), "The link switched on 1 list");
      await act(() => tab.current.lists.setOn([LIST_A.slug], false));
      await browser.press("#/cards");
      await browser.back();
      assert.deepEqual(tab.current.lists.on, []);
    });

    test("the first address of a tab sets them, and a reload does not set them again", async () => {
      const tab = await openTab(`${AUDIT}?sel=${LIST_A.slug},${LIST_B.slug}`);
      assert.deepEqual(tab.current.lists.on, [LIST_A.slug, LIST_B.slug]);
      assert.equal(saidBy(tab), "The link switched on 2 lists");
      await act(() => tab.current.lists.setOn([LIST_A.slug], false));
      assert.deepEqual((await reloadTab()).current.lists.on, [LIST_B.slug]);
    });

    test("a card that lets an agent merge is opened, and the person switches it on", async () => {
      const card = "autonomy-go";
      const tab = await openTab(`#/cards?sel=${card}`);
      assert.deepEqual(tab.current.cards.selectedSlugs, []);
      assert.deepEqual(tab.current.route, { kind: "cards", card });
      assert.match(tab.current.placeNotice.text, /^A link cannot switch on “/);
      await act(() => tab.current.cards.toggleSelect(card));
      assert.deepEqual(tab.current.cards.selectedSlugs, [card]);
    });

    test("an address without switches changes none", async () => {
      const tab = await openTab();
      await act(() => tab.current.cards.toggleSelect(CARD_A));
      await act(() => tab.current.lists.setOn([LIST_A.slug], true));
      for (const address of ["#/cards", "#/cards?stage=anytime", "#/vocabulary", AUDIT]) {
        await browser.typeAddress(address);
      }
      assert.deepEqual(tab.current.cards.selectedSlugs, [CARD_A]);
      assert.deepEqual(tab.current.lists.on, [LIST_A.slug]);
    });
  });

  describe("an address that does not exist", () => {
    test("opens the nearest page and says so until the next one", async () => {
      const tab = await openTab("#/prompts/audit-query");
      assert.match(tab.current.selectedItem.slug, /^audit-.*queries$/);
      assert.equal(browser.location.hash, `#/prompts/${tab.current.selectedItem.slug}`);
      assert.deepEqual(tab.current.placeNotice, {
        text: "There is no prompt “audit-query”. This is the nearest one.",
        search: null,
      });
      await browser.press("#/cards");
      assert.equal(tab.current.placeNotice, null);
    });

    test("opens the start of its tab and offers a search when nothing is near", async () => {
      const tab = await openTab("#/prompts/xyz");
      assert.equal(browser.location.hash, GENERAL);
      assert.deepEqual(tab.current.placeNotice, {
        text: "There is no prompt “xyz”.",
        search: "xyz",
      });
    });
  });

  describe("windows", () => {
    test("Back closes a window and stays on the page", async () => {
      const tab = await openTab(AUDIT);
      scrollBy(400);
      await act(() => tab.current.openWindow({ kind: "settings" }));
      assert.equal(tab.current.window.kind, "settings");
      await browser.back();
      assert.equal(tab.current.window, null);
      assert.equal(tab.current.selectedItem.slug, "audit-dependencies");
      assert.equal(fakes.window.scrollY, 400);
    });

    test("closing one leaves no entry behind it", async () => {
      const tab = await openTab("#/cards");
      await browser.press(AUDIT);
      const { position } = browser;
      await act(() => tab.current.openWindow({ kind: "search" }));
      await act(() => tab.current.closeWindow());
      assert.deepEqual([tab.current.window, browser.position], [null, position]);
      await browser.back();
      assert.equal(tab.current.route.kind, "cards");
    });

    test("a window that opens another one while it closes ends with the other one open", async () => {
      const tab = await openTab();
      await act(() => tab.current.openWindow({ kind: "search" }));
      await act(() => {
        tab.current.closeWindow();
        tab.current.openWindow({ kind: "settings" });
      });
      assert.equal(tab.current.window.kind, "settings");
      await browser.back();
      assert.equal(tab.current.window, null);
    });

    test("a page opened from a window takes its place in the history", async () => {
      const tab = await openTab("#/cards");
      await act(() => tab.current.openWindow({ kind: "search" }));
      await browser.press(AUDIT);
      assert.equal(tab.current.window, null);
      await browser.back();
      assert.deepEqual([tab.current.route.kind, tab.current.window], ["cards", null]);
    });

    test("a reload opens the page without the window", async () => {
      const tab = await openTab(AUDIT);
      await act(() => tab.current.openWindow({ kind: "settings" }));
      const reloaded = await reloadTab();
      assert.equal(reloaded.current.window, null);
      assert.equal(reloaded.current.selectedItem.slug, "audit-dependencies");
    });

    test("an old address with a query opens the search with it, once", async () => {
      const tab = await openTab("#/vocabulary/lists?q=motion");
      assert.deepEqual(tab.current.window, { kind: "search", query: "motion" });
      await browser.back();
      assert.deepEqual([tab.current.window, tab.current.route.kind], [null, "vocab-lists"]);
      assert.equal((await reloadTab()).current.window, null);
    });
  });

  test("a link to a page carries what is on there and says what it leaves out", async (t) => {
    const copied = catchCopies(t, fakes);
    const tab = await openTab();
    await act(() => tab.current.cards.toggleSelect(CARD_A));
    await act(() => tab.current.lists.setOn([LIST_A.slug], true));
    await act(() => tab.current.copyLink({ kind: "cards" }));
    await act(() => tab.current.copyLink({ kind: "prompt", slug: "audit-dependencies" }));
    await act(() => tab.current.copyLink({ kind: "guide", slug: manifest.guides[0].slug }));
    const base = "https://example.test/agent-prompts/";
    assert.deepEqual(copied, [
      `${base}#/cards?sel=${CARD_A}`,
      `${base}#/prompts/audit-dependencies?sel=${LIST_A.slug}`,
      `${base}#/guides/${manifest.guides[0].slug}`,
    ]);
    assert.equal(saidBy(tab), "Copied the link");
  });

  test("a link to the cards says that a card that may merge stays off", async (t) => {
    const copied = catchCopies(t, fakes);
    const tab = await openTab();
    await act(() => tab.current.cards.toggleSelect("autonomy-go"));
    await act(() => tab.current.copyLink({ kind: "cards" }));
    assert.deepEqual(copied, ["https://example.test/agent-prompts/#/cards?sel=autonomy-go"]);
    assert.equal(saidBy(tab), "Copied the link, without: 1 card");
  });

  test("a link never names a thing that only this browser has", async (t) => {
    const copied = catchCopies(t, fakes);
    const list = makeLocalVocab({ id: "team-words", slug: "team-words", title: "Team words" });
    const prompt = { slug: "team-notes", title: "Team notes", promptMd: "Do it" };
    fakes.localStorage.setItem(
      "agent_prompts_state_v1",
      JSON.stringify({ localVocabs: [list], localPrompts: [prompt] }),
    );
    const tab = await openTab();
    await act(() => tab.current.lists.setOn([list.slug, LIST_A.slug], true));
    await act(() => tab.current.copyLink({ kind: "prompt", slug: prompt.slug }));
    assert.deepEqual(copied, []);
    assert.equal(saidBy(tab), "This page is only in this browser, so it has no link");
    await act(() => tab.current.copyLink({ kind: "prompt", slug: "audit-dependencies" }));
    const base = "https://example.test/agent-prompts/";
    assert.deepEqual(copied, [`${base}#/prompts/audit-dependencies?sel=${LIST_A.slug}`]);
    assert.equal(saidBy(tab), "Copied the link, without: 1 own list");
  });
});
