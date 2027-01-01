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

const AFTER = 4;
const BEFORE = 2;

class Place {
  DOCUMENT_POSITION_FOLLOWING = AFTER;
  DOCUMENT_POSITION_PRECEDING = BEFORE;

  constructor(at, name, done) {
    this.at = at;
    this.focus = () => done.push(name);
  }
  closest() {
    return null;
  }
  compareDocumentPosition(other) {
    if (other.at === this.at) return 0;
    return other.at > this.at ? AFTER : BEFORE;
  }
}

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
  const found = {
    "[data-marked] [data-hit]": { click: () => done.push("open") },
    input: new Place(0, "field", done),
  };
  const rows = [1, 2, 4, 5].map((at) => new Place(at, `row ${at}`, done));
  tree.props.children.props.ref.current = {
    querySelector: (selector) => found[selector],
    querySelectorAll: () => rows,
  };
  const focusOn = (at) => {
    fakes.document.activeElement = new Place(at, "", done);
  };
  focusOn(0);
  t.after(() => delete fakes.document.activeElement);
  const press = (key, nativeEvent = {}) =>
    tree.props.onKeyDown({
      key,
      nativeEvent,
      target: new Field(fakes.document),
      preventDefault: () => done.push("prevent"),
    });
  return { done, press, focusOn };
}

describe("the keys of the window Search", () => {
  test("Enter opens the marked hit and an arrow moves to the hits", async (t) => {
    const { done, press } = await openSearch(t);
    press("Enter");
    press("ArrowDown");
    assert.deepEqual(done, ["prevent", "open", "prevent", "row 1"]);
  });

  for (const [from, at, down, up] of [
    ["the field", 0, "row 1", "field"],
    ["a hit", 2, "row 4", "row 1"],
    ["a button between two groups", 3, "row 4", "row 2"],
    ["the last hit", 5, "row 5", "row 4"],
  ]) {
    test(`the arrows go from ${from} to its neighbors`, async (t) => {
      const { done, press, focusOn } = await openSearch(t);
      focusOn(at);
      press("ArrowDown");
      press("ArrowUp");
      assert.deepEqual(done, ["prevent", down, "prevent", up]);
    });
  }

  test("a key that belongs to an input method does nothing", async (t) => {
    const { done, press } = await openSearch(t);
    for (const key of ["Enter", "ArrowDown", "ArrowUp"]) {
      press(key, { isComposing: true });
      press(key, { keyCode: 229 });
    }
    assert.deepEqual(done, []);
  });
});
