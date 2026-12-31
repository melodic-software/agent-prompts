import assert from "node:assert/strict";
import { afterEach, before, beforeEach, describe, test } from "node:test";

import { createElement } from "react";

import { startComponentServer } from "./component-server.mjs";
import { act } from "./hook-harness.mjs";
import { setupLiveParts } from "./live-part.mjs";
import { makeLocalVocab, manifest } from "./support.mjs";

const { fakes, open, close } = setupLiveParts();
const load = startComponentServer();
beforeEach(() => fakes.localStorage.clear());
afterEach(close);

describe("the window Save as preset", () => {
  const NAME = "";
  const slugs = ["usability", "layout"];

  async function openWindow() {
    const page = await open("vocabulary/PresetWindow.tsx", "PresetWindow", {
      hash: "#/vocabulary",
    });
    await page.change(({ lists }) => lists.setOn(slugs, true));
    await page.change((app) => app.openWindow({ kind: "save-preset" }));
    return page;
  }

  test("asks for a name and stays open without one", async () => {
    const page = await openWindow();
    assert.ok(!page.names("span").includes("needed"));
    await page.type(NAME, "  ");
    await page.press("Save preset");
    assert.ok(page.names("span").includes("needed"));
    assert.deepEqual(page.app.window, { kind: "save-preset" });
    assert.deepEqual(page.app.vocab.customVocabPresets, []);
  });

  test("saves the lists that are on, opens the preset and forgets the name", async () => {
    const page = await openWindow();
    await page.type(NAME, " Pack ");
    await page.press("Save preset");
    const [preset] = page.app.vocab.customVocabPresets;
    assert.deepEqual([preset.name, preset.slugs], ["Pack", slugs]);
    assert.deepEqual(page.app.route, { kind: "vocab-preset", presetId: preset.id });
    assert.equal(page.app.window, null);
    assert.deepEqual(page.app.drafts.values, {});
  });

  test("keeps the name when no list is on any more", async () => {
    const page = await openWindow();
    await page.type(NAME, "Pack");
    await page.change(({ lists }) => lists.setOn(slugs, false));
    await page.press("Save preset");
    assert.deepEqual(page.app.vocab.customVocabPresets, []);
    assert.deepEqual(page.app.drafts.values, { "save-preset": { name: "Pack" } });
  });
});

function WindowProbe({ Window, given, onRender }) {
  onRender(Window(given));
  return null;
}

describe("the window Assignment", () => {
  let AppContext;
  let AssignmentWindow;
  let createRoot;

  before(async () => {
    ({ AppContext } = await load("frame/AppContext.tsx"));
    ({ AssignmentWindow } = await load("vocabulary/AssignmentWindow.tsx"));
    ({ createRoot } = await import("react-dom/client"));
  });

  test("copies the lists with the answers that were chosen", async (t) => {
    const own = makeLocalVocab({});
    const chosen = { slugs: ["usability", own.slug], terms: { [own.slug]: ["core:0"] } };
    const done = [];
    const app = {
      vocab: { allVocabs: [...manifest.vocabularies, own] },
      copies: { copy: (request) => done.push(request) },
      closeWindow: () => done.push("closed"),
    };
    let dialog;
    const onRender = (rendered) => {
      dialog = rendered;
    };
    const probe = createElement(WindowProbe, { Window: AssignmentWindow, given: chosen, onRender });
    const root = createRoot(new fakes.Element(fakes.document));
    t.after(() => act(() => root.unmount()));
    await act(() => root.render(createElement(AppContext, { value: app }, probe)));

    const questions = () => dialog.props.children.props.children.slice(1);
    for (const [at, answer] of ["change", "local-json", "challenge-greenfield"].entries()) {
      const { answers, value, onChange } = questions()[at].props;
      assert.notEqual(value, answer);
      assert.ok(answers.some(([known]) => known === answer));
      await act(() => onChange(answer));
      assert.equal(questions()[at].props.value, answer);
    }
    dialog.props.main.run();
    const answers = { purpose: "change", tracker: "local-json", design: "challenge-greenfield" };
    assert.deepEqual(done, ["closed", { kind: "assignment", ...chosen, ...answers }]);
  });
});
