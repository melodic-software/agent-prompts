import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { useState } from "react";

import { useMarkedText } from "../src/frame/useMarkedText.ts";
import { catchCopies } from "./copies.mjs";
import { act } from "./hook-harness.mjs";
import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open, openTab, renderHook, fakes } = setupPages();
const [LIST] = manifest.vocabularies;
const [CARD] = manifest.cards;
const SLUG = "audit-unbounded-queries";
const PAGE = `#/prompts/${SLUG}`;
const FETCHES = "The agent fetches the linked files from the web.";
const WHOLE = "Everything is in the text.";
const NO_PROMPT = "There is no prompt in it: this is for a session that already runs.";

describe("a refused copy", () => {
  beforeEach((t) => {
    catchCopies(t, fakes);
    fakes.document.execCommand = () => false;
  });

  const noteOf = (page) =>
    /<aside class="text-panel".*?<\/header>/s.exec(page.html())?.[0].match(/<p>(.*?)<\/p>/)?.[1];

  test("the note beside the text is about the copy that was refused", async () => {
    const page = await open(PAGE);
    const fromPage = { from: "prompt-page", slug: SLUG };
    const card = { kind: "extras", task: "", lists: [], cards: [CARD.slug], ownRules: false };
    for (const [request, note] of [
      [fromPage, FETCHES],
      [{ ...fromPage, outputMode: "inline" }, WHOLE],
      [{ ...fromPage, outputMode: "task-only" }, WHOLE],
      [{ kind: "lists", slugs: [LIST.slug], format: "urls" }, FETCHES],
      [{ kind: "lists", slugs: [LIST.slug], format: "terms" }, WHOLE],
      [card, NO_PROMPT],
    ]) {
      await page.change(({ copies }) => copies.copy(request));
      assert.equal(noteOf(page), note, JSON.stringify(request));
    }
  });

  test("the message names the keys of every computer, on the page and for a screen reader", async () => {
    const page = await open(PAGE);
    await page.change(({ copies }) => copies.copyText("one", "Copied"));
    for (const { text } of [page.app.describeStatus(null), page.app.announcement]) {
      assert.match(text, /Ctrl\+C.*Cmd\+C/);
    }
  });

  test("a refused link has its address and no note", async () => {
    const page = await open(PAGE);
    await page.change(({ copies }) => copies.copyText("https://example.test/x", "Copied"));
    assert.match(page.html(), /<aside class="text-panel".*https:\/\/example\.test\/x/s);
    assert.equal(noteOf(page), undefined);
  });

  test("the open text without a refused copy is described as the copy of the page", async () => {
    const page = await open(PAGE);
    await page.change(({ textPanel }) => textPanel.setOpen(true));
    assert.equal(noteOf(page), FETCHES);
  });

  test("every refusal marks the text again, also for the same text", async () => {
    const tab = await openTab(PAGE);
    const statuses = [tab.current.copies.status];
    for (const text of ["one", "two", "two"]) {
      await act(() => tab.current.copies.copyText(text, "Copied"));
      statuses.push(tab.current.copies.status);
    }
    const marked = [];
    const element = { focus: () => marked.push("focus") };
    fakes.window.getSelection = () => ({
      selectAllChildren: (target) => marked.push(target === element && "select"),
    });
    const ref = { current: element };
    let status = null;
    let render;
    await renderHook(() => {
      [, render] = useState(0);
      useMarkedText(ref, status);
    });
    for (const [at, next] of statuses.entries()) {
      status = next;
      await act(() => render((count) => count + 1));
      await act(() => render((count) => count + 1));
      assert.equal(marked.length, at * 2);
    }
    assert.deepEqual(marked.slice(0, 2), ["focus", "select"]);
    delete fakes.window.getSelection;
  });
});
