import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { GENERAL_SLUG } from "../src/domain/sources.ts";
import { setupBrowser } from "./browser.mjs";

const START = { kind: "prompt", slug: GENERAL_SLUG };
const WORD = "test";

const { open } = setupBrowser();

async function openSearch(t, look) {
  const page = await open(t, START, look);
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("searchbox").fill(WORD);
  await dialog.locator("[data-hit]").first().waitFor();
  return { page, dialog };
}

const widthOf = (locator) => locator.evaluate((element) => element.getBoundingClientRect().width);
const isTooWide = (locator) =>
  locator.evaluate((element) => element.scrollWidth > element.clientWidth);

describe("the window Search", { concurrency: true }, () => {
  test("is 1120 wide on a wide screen and shows the preview beside the hits", async (t) => {
    const { dialog } = await openSearch(t, { width: 1440 });
    await dialog.getByRole("complementary", { name: "Preview" }).waitFor();
    assert.equal(await widthOf(dialog), 1120);
    assert.equal(await isTooWide(dialog), false);
  });

  test("fits on a phone", async (t) => {
    const { dialog } = await openSearch(t, { width: 375 });
    assert.ok((await widthOf(dialog)) <= 375);
    assert.equal(await isTooWide(dialog), false);
    assert.equal(await isTooWide(dialog.locator(".search-results")), false);
  });

  test("the arrows go from a button of a group to the hits beside it", async (t) => {
    const { page, dialog } = await openSearch(t);
    const groups = dialog.locator(".hit-group");
    const later = groups.filter({ has: page.locator("header button") }).last();
    const button = later.locator("header button");
    const hasFocus = (locator) => locator.evaluate((element) => element === document.activeElement);
    await button.focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await hasFocus(later.locator("[data-hit]").first()), true);
    await button.focus();
    await page.keyboard.press("ArrowUp");
    const before = later.locator("xpath=preceding-sibling::section[1]");
    assert.equal(await hasFocus(before.locator("[data-hit]").last()), true);
  });
});
