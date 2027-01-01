import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { manifest } from "../tests/support.mjs";
import { setupBrowser, titleOf } from "./browser.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const PAGE_SIZE = 100;
const { vocabDomains, vocabPresets, vocabularies } = manifest;
const LISTS = `${vocabularies.length} lists`;

const { open } = setupBrowser();

const countOf = (page) => page.getByRole("search").getByRole("status");
const press = (page, name) => page.getByRole("button", { name, exact: true }).press("Enter");

async function checkCount(page, words) {
  const count = countOf(page);
  await count.filter({ hasText: words }).waitFor();
  assert.equal(await count.textContent(), words);
  assert.equal(await count.evaluate((element) => element === document.activeElement), true);
}

async function openPresets(t, view, customVocabPresets) {
  const page = await open(t, { kind: "vocab-presets", view });
  await page.evaluate(
    ([key, state]) => localStorage.setItem(key, state),
    [STATE_KEY, JSON.stringify({ customVocabPresets })],
  );
  await page.reload();
  await titleOf(page, "Presets").waitFor();
  return page;
}

describe("a button that leaves with its result gives the focus to the count", {
  concurrency: true,
}, () => {
  for (const [name, view] of [
    ["Show all lists", "find=zzzz"],
    ["Show all", "find=zzzz"],
    ["Show all", "find=usability"],
  ]) {
    test(`${name}, at ${view}`, async (t) => {
      const page = await open(t, { kind: "vocab-lists", view });
      await press(page, name);
      await checkCount(page, LISTS);
      assert.equal(new URL(page.url()).hash, "#/vocabulary");
      assert.equal(await page.getByRole("button", { name, exact: true }).count(), 0);
    });
  }

  test("Without a filter, when nothing fits both the words and the filter", async (t) => {
    const [list] = vocabularies;
    const other = vocabDomains.find(({ slug }) => slug !== list.domainSlug);
    const own = { id: "custom-1", name: "Zzzz", slugs: [list.slug] };
    const page = await openPresets(t, `in=${other.slug}&find=zzzz`, [own]);
    await press(page, `Without “Domain: ${other.title}”: 1 preset`);
    await checkCount(page, `1 of ${vocabPresets.length + 1} presets`);
    assert.equal(new URL(page.url()).hash, "#/vocabulary/presets?find=zzzz");
  });

  test("Next page on the page before the last, and Page before on the second", async (t) => {
    const slugs = [vocabularies[0].slug];
    const own = Array.from({ length: PAGE_SIZE }, (_, at) => ({
      id: `custom-${at}`,
      name: `Own ${at}`,
      slugs,
    }));
    const page = await openPresets(t, "", own);
    const total = vocabPresets.length + PAGE_SIZE;
    for (const [name, range, hash] of [
      ["Next page", `${PAGE_SIZE + 1} to ${total}`, "#/vocabulary/presets?page=2"],
      ["Page before", `1 to ${PAGE_SIZE}`, "#/vocabulary/presets"],
    ]) {
      await press(page, name);
      await checkCount(page, `${total} presets, ${range} shown`);
      assert.equal(new URL(page.url()).hash, hash);
      assert.equal(await page.getByRole("button", { name, exact: true }).isDisabled(), true);
    }
  });
});
