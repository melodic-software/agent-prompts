import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { act, setupHookHarness } from "./hook-harness.mjs";

describe("useAppShortcuts", () => {
  let useAppShortcuts;
  const { fakes, renderHook } = setupHookHarness(async () => {
    ({ useAppShortcuts } = await import("../src/state/useAppShortcuts.ts"));
  });

  test("handles Mod+Shift+C, IME composition, editable inputs, and open dialogs", async () => {
    let openDialog = false;
    fakes.document.activeElement = null;
    fakes.document.querySelector = (selector) =>
      selector === "dialog[open]" && openDialog ? {} : null;

    let copies = 0;
    let undos = 0;
    let pickerOpens = 0;
    let shortcutOpens = 0;
    await renderHook(() =>
      useAppShortcuts({
        onCopy: () => {
          copies += 1;
        },
        onUndo: () => {
          undos += 1;
        },
        onOpenPicker: () => {
          pickerOpens += 1;
        },
        onOpenShortcuts: () => {
          shortcutOpens += 1;
        },
      }),
    );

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
      return event;
    };

    const copyKeys = { key: "C", ctrlKey: true, shiftKey: true };
    assert.equal((await press(copyKeys)).defaultPrevented, true);
    assert.equal(copies, 1);
    assert.equal((await press({ ...copyKeys, repeat: true })).defaultPrevented, true);
    assert.equal(copies, 1);

    fakes.document.activeElement = { tagName: "INPUT" };
    const inputCopy = await press({ key: "c", metaKey: true, shiftKey: true });
    assert.equal(inputCopy.defaultPrevented, true);
    assert.equal(copies, 2);

    const helpInInput = await press({ key: "?" });
    assert.equal(helpInInput.defaultPrevented, false);
    assert.equal(shortcutOpens, 0);

    fakes.document.activeElement = null;
    const helpOutside = await press({ key: "?" });
    assert.equal(helpOutside.defaultPrevented, true);
    assert.equal(shortcutOpens, 1);

    openDialog = true;
    const helpWithDialog = await press({ key: "?" });
    const copyWithDialog = await press(copyKeys);
    assert.equal(helpWithDialog.defaultPrevented, false);
    assert.equal(copyWithDialog.defaultPrevented, true);
    assert.equal(shortcutOpens, 1);
    assert.equal(copies, 3);
    openDialog = false;

    const composingCopy = await press({ ...copyKeys, isComposing: true });
    const ime229Copy = await press({ ...copyKeys, keyCode: 229 });
    const composingPicker = await press({ key: "k", ctrlKey: true, isComposing: true });
    const ime229Help = await press({ key: "?", keyCode: 229 });
    assert.equal(composingCopy.defaultPrevented, false);
    assert.equal(ime229Copy.defaultPrevented, false);
    assert.equal(composingPicker.defaultPrevented, false);
    assert.equal(ime229Help.defaultPrevented, false);
    assert.equal(copies, 3);
    assert.equal(pickerOpens, 0);
    assert.equal(shortcutOpens, 1);

    const undoKeys = { key: "z", ctrlKey: true };
    for (const [activeElement, runs] of [
      [null, true],
      [{ tagName: "INPUT", type: "checkbox" }, true],
      [{ tagName: "SELECT" }, true],
      [{ tagName: "TEXTAREA" }, false],
      [{ tagName: "INPUT", type: "search" }, false],
    ]) {
      fakes.document.activeElement = activeElement;
      const before = undos;
      const event = await press(undoKeys);
      assert.equal(undos - before, runs ? 1 : 0, JSON.stringify(activeElement));
      assert.equal(event.defaultPrevented, runs);
    }
    fakes.document.activeElement = null;
    const redo = await press({ ...undoKeys, shiftKey: true });
    assert.equal(redo.defaultPrevented, false);

    let cardsSearchFocused = 0;
    fakes.document.getElementById = (id) =>
      id === "cardsSearch"
        ? {
            focus() {
              cardsSearchFocused += 1;
            },
          }
        : null;
    const slashOnCards = await press({ key: "/" });
    assert.equal(slashOnCards.defaultPrevented, true);
    assert.equal(cardsSearchFocused, 1);
  });
});
