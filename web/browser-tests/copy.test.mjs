import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { GENERAL_SLUG } from "../src/domain/sources.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { manifest } from "../tests/support.mjs";
import { follow, setupBrowser, titleOf } from "./browser.mjs";

const [card] = manifest.cards;
const [list] = manifest.vocabularies;
const taskPrompt = manifest.prompts.find(({ kind }) => kind === "task");
const TASK = "Look at the folder docs only.";

async function pressCopy(page, name) {
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await page.getByRole("button", { name, exact: true }).click();
  await page.waitForFunction(async () => (await navigator.clipboard.readText()) !== "");
  return page.evaluate(() => navigator.clipboard.readText());
}

const { open } = setupBrowser();

describe("Copy", () => {
  test("puts the text on the clipboard that the page shows, with the typed task", async (t) => {
    const page = await open(t, { kind: "prompt", slug: GENERAL_SLUG });
    await page.getByLabel("Task for this session").fill(TASK);
    const copied = await pressCopy(page, "Copy prompt");
    await page.getByRole("button", { name: "Show text" }).click();
    const shown = page.getByRole("complementary", { name: "Text that Copy takes" }).locator("pre");
    assert.equal(copied, await shown.textContent());
    assert.ok(copied.includes(TASK));
  });

  test("of a prompt from the library takes the typed task", {
    todo: "the field takes the words, but only General session and the workflows copy them",
  }, async (t) => {
    const page = await open(t, { kind: "prompt", slug: taskPrompt.slug });
    await page.getByLabel("Task for this session").fill(TASK);
    assert.ok((await pressCopy(page, "Copy prompt")).includes(TASK));
  });

  test("of one card takes its text and nothing else", async (t) => {
    const page = await open(t, { kind: "cards" });
    const copied = await pressCopy(page, `Copy ${card.title}`);
    assert.equal(copied.trim(), card.content.trim());
  });

  test("of a prompt takes the card and the list that are on, also after a reload", async (t) => {
    const page = await open(t, { kind: "cards" });
    await page.getByRole("switch", { name: card.title, exact: true }).click();
    const { domainSlug, slug, title } = list;
    await follow(page, { kind: "vocab-list", domainSlug, slug });
    await titleOf(page, title).waitFor();
    await page.getByRole("switch", { name: "Include in prompts" }).click();
    await follow(page, { kind: "prompt", slug: taskPrompt.slug });
    await titleOf(page, taskPrompt.title).waitFor();
    const copied = await pressCopy(page, "Copy prompt");
    await page.reload();
    const again = await pressCopy(page, "Copy prompt");
    const [{ items }] = parseVocabSections(list.content);
    assert.ok(copied.includes(taskPrompt.primaryPath), "the prompt is missing");
    assert.ok(copied.includes(card.content.trim()), "the card is missing");
    const missing = items.filter(({ lead }) => !copied.includes(lead));
    assert.deepEqual(missing, [], "the list is not whole");
    assert.equal(again, copied);
  });
});
