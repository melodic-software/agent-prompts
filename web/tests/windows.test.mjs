import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";

const { open } = setupPages();

const WINDOWS = [
  [{ kind: "settings" }, /Settings.*Profile.*Theme.*Save backup/s],
  [{ kind: "edit-prompt" }, /New prompt/],
  [{ kind: "edit-list" }, /New list/],
  [{ kind: "save-preset" }, /preset/i],
  [{ kind: "assignment", slugs: ["usability"] }, /Assignment/],
];

describe("the windows over the page", () => {
  for (const [request, words] of WINDOWS) {
    test(`${request.kind} opens over the page and closes again`, async () => {
      const page = await open("#/vocabulary/ux/usability");
      await page.change(({ openWindow }) => openWindow(request));
      assert.match(page.window(), words);
      assert.equal(page.title(), "Usability", "the page stays behind it");
      await page.change(({ closeWindow }) => closeWindow());
      assert.equal(page.window(), "");
    });
  }
});
