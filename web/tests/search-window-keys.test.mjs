import assert from "node:assert/strict";
import { before, describe, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { startComponentServer } from "./component-server.mjs";
import { setupPages } from "./page-harness.mjs";

const { fakes, open } = setupPages();
const load = startComponentServer();
let AppContext;
let SearchWindow;

before(async () => {
  ({ AppContext } = await load("frame/AppContext.tsx"));
  ({ SearchWindow } = await load("search/SearchWindow.tsx"));
});

function Probe({ onRender }) {
  onRender(SearchWindow({ query: "unbounded" }));
  return null;
}

async function openSearch(t) {
  class Field extends fakes.Element {
    closest() {
      return null;
    }
  }
  globalThis.HTMLInputElement = Field;
  t.after(() => delete globalThis.HTMLInputElement);
  const { app } = await open("#/");
  let tree;
  const onRender = (rendered) => {
    tree = rendered;
  };
  renderToStaticMarkup(
    createElement(AppContext, { value: app }, createElement(Probe, { onRender })),
  );
  const done = [];
  tree.props.children.props.ref.current = {
    querySelector: (selector) => {
      assert.equal(selector, "[data-marked] [data-hit]");
      return { click: () => done.push("open") };
    },
    querySelectorAll: () => [{ closest: () => null, focus: () => done.push("move") }],
  };
  const press = (key, nativeEvent = {}) =>
    tree.props.onKeyDown({
      key,
      nativeEvent,
      target: new Field(fakes.document),
      preventDefault: () => done.push("prevent"),
    });
  return { done, press };
}

describe("the keys of the window Search", () => {
  test("Enter opens the marked hit and an arrow moves to the hits", async (t) => {
    const { done, press } = await openSearch(t);
    press("Enter");
    press("ArrowDown");
    assert.deepEqual(done, ["prevent", "open", "prevent", "move"]);
  });

  test("a key that belongs to an input method does nothing", async (t) => {
    const { done, press } = await openSearch(t);
    for (const key of ["Enter", "ArrowDown", "ArrowUp"]) {
      press(key, { isComposing: true });
      press(key, { keyCode: 229 });
    }
    assert.deepEqual(done, []);
  });
});
