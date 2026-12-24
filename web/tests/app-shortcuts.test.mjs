import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, afterEach, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement, act as reactAct, useState } from "react";

import { createDefaultUniversalProfile } from "../src/domain/sources.ts";

async function act(callback) {
  return reactAct(async () => callback());
}

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(path.resolve(testDir, "../src/generated/manifest.json"), "utf8"),
);

class FakeElement extends EventTarget {
  nodeType = 1;
  nodeName = "DIV";
  tagName = "DIV";
  namespaceURI = "http://www.w3.org/1999/xhtml";
  dataset = {};
  classList = { add() {}, remove() {} };

  constructor(ownerDocument) {
    super();
    this.ownerDocument = ownerDocument;
  }
}

function Probe({ useHook, result }) {
  result.current = useHook();
  return null;
}

function createFakes() {
  const document = new FakeElement(null);
  document.nodeType = 9;
  document.nodeName = "#document";
  document.documentElement = new FakeElement(document);
  const window = new EventTarget();
  window.document = document;
  window.HTMLIFrameElement = class {};
  return {
    document,
    window,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
}

describe("useAppShortcuts", () => {
  const originals = {};
  const fakes = createFakes();
  const roots = [];
  let createRoot;
  let useAppShortcuts;

  before(async () => {
    for (const [name, value] of Object.entries(fakes)) {
      originals[name] = Object.getOwnPropertyDescriptor(globalThis, name);
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
    ({ createRoot } = await import("react-dom/client"));
    ({ useAppShortcuts } = await import("../src/state/useAppShortcuts.ts"));
  });

  afterEach(() =>
    act(() => {
      for (const root of roots.splice(0)) root.unmount();
    }),
  );

  after(() => {
    for (const [name, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });

  async function renderHook(useHook) {
    const result = {};
    const root = createRoot(new FakeElement(fakes.document));
    roots.push(root);
    await act(() => root.render(createElement(Probe, { useHook, result })));
    return result;
  }

  test("handles Mod+Shift+C, IME composition, editable inputs, and open dialogs", async (t) => {
    const prevActive = fakes.document.activeElement;
    const prevQuerySelector = fakes.document.querySelector;
    let openDialog = false;
    fakes.document.activeElement = null;
    fakes.document.querySelector = (selector) =>
      selector === "dialog[open]" && openDialog ? {} : null;
    t.after(() => {
      if (prevActive === undefined) delete fakes.document.activeElement;
      else fakes.document.activeElement = prevActive;
      if (prevQuerySelector === undefined) delete fakes.document.querySelector;
      else fakes.document.querySelector = prevQuerySelector;
    });

    const copied = [];
    let pickerOpens = 0;
    let shortcutOpens = 0;
    const selectedItem = manifest.prompts[0];
    const activeProfile = createDefaultUniversalProfile();

    const hook = await renderHook(() => {
      const [canCopyPrompt, setCanCopyPrompt] = useState(true);
      useAppShortcuts({
        manifest,
        selectedItem,
        activeProfile,
        overridesOn: false,
        sessionOverrides: {
          harness: null,
          outputMode: null,
          deliveryMode: null,
          scope: null,
          vocabs: null,
        },
        paramValues: {},
        attachedVocabs: [],
        copyText: async (text, message) => {
          copied.push({ text, message });
        },
        onOpenPicker: () => {
          pickerOpens += 1;
        },
        onOpenShortcuts: () => {
          shortcutOpens += 1;
        },
        canCopyPrompt,
      });
      return { setCanCopyPrompt };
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
      return event;
    };

    const composerCopy = await press({ key: "C", ctrlKey: true, shiftKey: true });
    assert.equal(composerCopy.defaultPrevented, true);
    assert.equal(copied.length, 1);
    assert.equal(copied[0].message, `Copied "${selectedItem.title}"`);

    fakes.document.activeElement = { tagName: "INPUT" };
    const inputCopy = await press({ key: "c", metaKey: true, shiftKey: true });
    assert.equal(inputCopy.defaultPrevented, true);
    assert.equal(copied.length, 2);

    const helpInInput = await press({ key: "?" });
    assert.equal(helpInInput.defaultPrevented, false);
    assert.equal(shortcutOpens, 0);

    fakes.document.activeElement = null;
    const helpOutside = await press({ key: "?" });
    assert.equal(helpOutside.defaultPrevented, true);
    assert.equal(shortcutOpens, 1);

    openDialog = true;
    const helpWithDialog = await press({ key: "?" });
    const copyWithDialog = await press({ key: "C", ctrlKey: true, shiftKey: true });
    assert.equal(helpWithDialog.defaultPrevented, false);
    assert.equal(copyWithDialog.defaultPrevented, false);
    assert.equal(shortcutOpens, 1);
    assert.equal(copied.length, 2);
    openDialog = false;

    const composingCopy = await press({
      key: "C",
      ctrlKey: true,
      shiftKey: true,
      isComposing: true,
    });
    const ime229Copy = await press({
      key: "C",
      ctrlKey: true,
      shiftKey: true,
      keyCode: 229,
    });
    const composingPicker = await press({ key: "k", ctrlKey: true, isComposing: true });
    const ime229Help = await press({ key: "?", keyCode: 229 });
    assert.equal(composingCopy.defaultPrevented, false);
    assert.equal(ime229Copy.defaultPrevented, false);
    assert.equal(composingPicker.defaultPrevented, false);
    assert.equal(ime229Help.defaultPrevented, false);
    assert.equal(copied.length, 2);
    assert.equal(pickerOpens, 0);
    assert.equal(shortcutOpens, 1);

    await act(() => hook.current.setCanCopyPrompt(false));
    const catalogCopy = await press({ key: "C", ctrlKey: true, shiftKey: true });
    assert.equal(catalogCopy.defaultPrevented, false);
    assert.equal(copied.length, 2);
  });
});
