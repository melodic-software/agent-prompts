import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { act, setupHookHarness } from "./hook-harness.mjs";

describe("useAppShortcuts", () => {
  let useAppShortcuts;
  const { fakes, browser, renderHook } = setupHookHarness(async () => {
    ({ useAppShortcuts } = await import("../src/state/useAppShortcuts.ts"));
  });

  const press = async (init) => {
    const event = Object.assign(new Event("keydown", { cancelable: true }), {
      key: "",
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      altKey: false,
      isComposing: false,
      keyCode: 0,
      ...init,
    });
    await act(() => fakes.window.dispatchEvent(event));
    return event.defaultPrevented;
  };

  async function listen(slashOpensSearch = true) {
    const done = [];
    fakes.document.activeElement = null;
    await renderHook(() =>
      useAppShortcuts({
        onCopy: () => done.push("copy"),
        onUndo: () => done.push("undo"),
        onSearch: () => done.push("search"),
        slashOpensSearch,
      }),
    );
    return done;
  }

  const COPY = { key: "C", ctrlKey: true, shiftKey: true };
  const UNDO = { key: "z", ctrlKey: true };
  const INPUT = { tagName: "INPUT", type: "text" };

  test("the copy key works everywhere, once for each press", async () => {
    const done = await listen();
    assert.equal(await press(COPY), true);
    assert.equal(await press({ ...COPY, repeat: true }), true);
    fakes.document.activeElement = INPUT;
    assert.equal(await press({ key: "c", metaKey: true, shiftKey: true }), true);
    fakes.document.activeElement = null;
    browser.showElement("dialog[open]");
    assert.equal(await press(COPY), true);
    assert.deepEqual(done, ["copy", "copy", "copy"]);
  });

  test("a key that belongs to an input method does nothing", async () => {
    const done = await listen();
    for (const keys of [COPY, UNDO, { key: "k", ctrlKey: true }, { key: "/" }]) {
      assert.equal(await press({ ...keys, isComposing: true }), false);
      assert.equal(await press({ ...keys, keyCode: 229 }), false);
    }
    assert.deepEqual(done, []);
  });

  test("Undo leaves the undo of a text field to the browser", async () => {
    const done = await listen();
    for (const [activeElement, runs] of [
      [null, true],
      [{ tagName: "INPUT", type: "checkbox" }, true],
      [{ tagName: "SELECT" }, true],
      [{ tagName: "TEXTAREA" }, false],
      [{ tagName: "INPUT", type: "search" }, false],
    ]) {
      fakes.document.activeElement = activeElement;
      assert.equal(await press(UNDO), runs, JSON.stringify(activeElement));
    }
    fakes.document.activeElement = null;
    assert.equal(await press({ ...UNDO, shiftKey: true }), false);
    assert.deepEqual(done, ["undo", "undo", "undo"]);
  });

  test("Ctrl+K opens the search also in a field, and a slash only outside of fields and windows", async () => {
    const done = await listen();
    fakes.document.activeElement = INPUT;
    assert.equal(await press({ key: "k", ctrlKey: true }), true);
    assert.equal(await press({ key: "/" }), false);
    fakes.document.activeElement = null;
    assert.equal(await press({ key: "/" }), true);
    browser.showElement("dialog[open]");
    assert.equal(await press({ key: "/" }), false);
    assert.deepEqual(done, ["search", "search"]);
  });

  test("a slash that is switched off is a slash", async () => {
    const done = await listen(false);
    assert.equal(await press({ key: "/" }), false);
    assert.equal(await press({ key: "k", metaKey: true }), true);
    assert.deepEqual(done, ["search"]);
  });
});
