import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { act } from "./hook-harness.mjs";
import { setupLiveParts } from "./live-part.mjs";
import { manifest } from "./support.mjs";

const REMOVED = "Removed the earlier copies";
const { fakes, open, close } = setupLiveParts();
beforeEach(() => fakes.localStorage.clear());
afterEach(close);

describe("the earlier copies in the window Search", () => {
  async function openWithCopies(t) {
    catchCopies(t, fakes);
    const page = await open("search/SearchWindow.tsx", "SearchWindow");
    for (const { slug } of manifest.prompts.slice(0, 2)) {
      await page.change(({ copies }) => copies.copy({ from: "prompt-list", slug }));
    }
    assert.equal(page.names("li").length, 2);
    return page;
  }
  const buttons = (page) =>
    page.names("button").filter((name) => ["Undo", "Remove all"].includes(name));
  const said = (page) => page.names("p")[0];

  test("come back with Undo after Remove all", async (t) => {
    const page = await openWithCopies(t);
    const before = page.names("li");
    assert.deepEqual(buttons(page), ["Remove all"]);
    await page.press("Remove all");
    assert.deepEqual(page.names("li"), []);
    assert.deepEqual(buttons(page), ["Undo"]);
    assert.equal(said(page), REMOVED);
    await page.press("Undo");
    assert.deepEqual(page.names("li"), before);
    assert.deepEqual(buttons(page), ["Remove all"]);
    assert.equal(said(page), `Undone: ${REMOVED}`);
  });

  test("keep the mark on the same copy when it moves to the front", async (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 30, 14, 2) });
    const page = await openWithCopies(t);
    const [, second] = page.names("li");
    await page.focus(second);
    const [marked] = page.mainCopies();
    await page.press(marked);
    assert.equal(page.names("li")[0], second);
    assert.deepEqual(page.mainCopies(), [marked]);
  });

  test("name their day as soon as somebody comes back on another one", async (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 30, 14, 2) });
    const page = await openWithCopies(t);
    const status = () => page.app.describeStatus(null).text;
    assert.ok(page.names("li").every((name) => name.includes("14:02")));
    assert.ok(page.names("li").every((name) => !name.includes("30 Dec")));
    assert.match(status(), /^Copied 14:02/);
    t.mock.timers.tick(24 * 60 * 60 * 1000);
    await act(() => fakes.document.dispatchEvent(new Event("visibilitychange")));
    assert.ok(page.names("li").every((name) => name.includes("30 Dec 14:02")));
    assert.match(status(), /^Copied 30 Dec 14:02/);
    await page.change(({ cards }) => cards.setTemporaryRules("- one"));
    assert.match(status(), /30 Dec 14:02/);
  });

  test("keep their Undo beside a newer copy", async (t) => {
    const page = await openWithCopies(t);
    await page.press("Remove all");
    const { slug } = manifest.prompts[2];
    await page.change(({ copies }) => copies.copy({ from: "prompt-list", slug }));
    assert.deepEqual(buttons(page), ["Undo", "Remove all"]);
    await page.press("Undo");
    assert.equal(page.names("li").length, 3);
  });

  test("leave the line for the number of hits once somebody types", async (t) => {
    const page = await openWithCopies(t);
    await page.press("Remove all");
    await page.type("Search", "unbounded");
    assert.match(said(page), /^\d+ hits?$/);
    await page.type("Search", "");
    await page.press("Undo");
    await page.press("Remove all");
    assert.equal(said(page), REMOVED);
  });
});
