import assert from "node:assert/strict";
import { test } from "node:test";

import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { manifest } from "../tests/support.mjs";
import { pressCopy, setupBrowser, titleOf } from "./browser.mjs";

const TIMES = 6;
const LEAST_GROWTH = 5;

const CHANGES = [
  [["id", "slug", "path"], (value, at) => value.replace(/(\.md)?$/, `-${at}$1`)],
  [["title", "name"], (value, at) => `${value} ${at}`],
  [["content"], (value, at) => value.replace(/^# .+/, `$& ${at}`)],
];

const rename = (item, at) => {
  const changed = CHANGES.flatMap(([keys, change]) =>
    keys.filter((key) => key in item).map((key) => [key, change(item[key], at)]),
  );
  return { ...item, ...Object.fromEntries(changed) };
};

const repeat = (items) => [
  ...items,
  ...Array.from({ length: TIMES - 1 }, (_, at) => items.map((item) => rename(item, at + 2))).flat(),
];

const REPEATED = [
  "prompts",
  "rulesDocs",
  "vocabularies",
  "vocabPresets",
  "vocabFlows",
  "cards",
  "guides",
];
const large = {
  ...manifest,
  ...Object.fromEntries(REPEATED.map((kind) => [kind, repeat(manifest[kind])])),
};
const sizeOf = (content) => JSON.stringify(content).length;

const { open } = setupBrowser({
  plugins: [
    {
      name: "large-content",
      enforce: "pre",
      load: (id) => (id.endsWith("/src/generated/manifest.json") ? JSON.stringify(large) : null),
    },
  ],
});

test("a page with five times the content opens, finds its last list and copies it", async (t) => {
  assert.ok(sizeOf(large) >= LEAST_GROWTH * sizeOf(manifest));
  const last = large.vocabularies.at(-1);
  const page = await open(t, { kind: "vocab-lists" });
  const count = page.getByRole("search").getByRole("status");
  await count
    .filter({ hasText: `${large.vocabularies.length.toLocaleString("en")} lists` })
    .waitFor();

  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("searchbox").fill(last.title);
  const hit = dialog.locator("[data-hit]").first();
  await hit.filter({ hasText: last.title }).click();
  await titleOf(page, last.title).waitFor();

  const copied = await pressCopy(page, "Copy list");
  assert.ok(copied.includes(last.title), "the title is missing");
  const terms = parseVocabSections(last.content).flatMap(({ items }) => items);
  assert.deepEqual(
    terms.filter(({ lead }) => !copied.includes(lead)),
    [],
    "the list is not whole",
  );
});
