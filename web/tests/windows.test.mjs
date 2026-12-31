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

describe("the window Settings", () => {
  test("marks the profile in use and no other", async () => {
    const page = await open("#/");
    await page.change(({ openWindow }) => openWindow({ kind: "settings" }));
    const rows = page.html().match(/<div class="profile-row".*?<\/div>/gs);
    const inUse = rows.filter((row) => row.includes('aria-current="true"'));
    assert.equal(inUse.length, 1);
    assert.match(inUse[0], new RegExp(`${page.app.activeProfile.name}.*in use`, "s"));
  });
});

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
