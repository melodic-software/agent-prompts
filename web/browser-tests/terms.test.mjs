import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, test } from "node:test";

import { GENERAL_SLUG } from "../src/domain/sources.ts";
import { pressCopy, setupBrowser } from "./browser.mjs";

const START = { kind: "prompt", slug: GENERAL_SLUG };
const DESCRIPTION = "gray shapes that show where the text will be while the page loads";
const NAME = "Skeleton screen";
const RECORD = JSON.parse(
  fs.readFileSync(
    new URL(
      "../../terms/design/motion/small-animations/skeleton-screen.term.json",
      import.meta.url,
    ),
    "utf8",
  ),
);

const { open, openContext, openAddress } = setupBrowser();

async function search(page, words) {
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("searchbox").fill(words);
  return { page, dialog, terms: dialog.locator(".hit-group", { hasText: "Terms" }) };
}
const searchFor = async (t, words, look) => search(await open(t, START, look), words);

describe("terms in the window Search", { concurrency: true }, () => {
  test("are found from a description, and only the name is copied", async (t) => {
    const { page, dialog, terms } = await searchFor(t, DESCRIPTION);
    const first = terms.locator(".hit").first();
    await first.getByText(NAME).waitFor();
    const preview = dialog.getByRole("complementary", { name: "Preview" });
    await preview.getByRole("heading", { name: NAME }).waitFor();
    await preview.getByText(RECORD.definition).waitFor();
    await preview.getByRole("link", { name: RECORD.sources[0].title }).first().waitFor();
    assert.equal(await pressCopy(page, `Copy ${NAME}`), NAME);
  });

  test("open their list at the place where the term is", async (t) => {
    const { page, terms } = await searchFor(t, DESCRIPTION);
    await terms.locator(".hit").first().getByText(NAME).waitFor();
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { level: 1, name: "Motion" }).waitFor();
    assert.match(page.url(), /section=small-animations/);
  });

  test("come after a list that has the typed name", async (t) => {
    const { dialog, terms } = await searchFor(t, "typography");
    await terms.waitFor();
    assert.equal(await dialog.locator("[data-marked] .hit-name").textContent(), "Typography");
    assert.match(await dialog.locator(".hit-group").first().textContent(), /^Lists/);
  });

  test("show more when asked", async (t) => {
    const { terms } = await searchFor(t, DESCRIPTION);
    await terms.getByRole("button", { name: "Show more terms" }).click();
    assert.equal(await terms.locator(".hit").count(), 30);
  });

  test("fit on a phone", async (t) => {
    const { dialog, terms } = await searchFor(t, DESCRIPTION, { width: 375 });
    await terms.waitFor();
    const isTooWide = await dialog.evaluate((element) => element.scrollWidth > element.clientWidth);
    assert.equal(isTooWide, false);
  });

  test("are loaded again after a failure", async (t) => {
    const context = await openContext(t);
    let isBroken = true;
    await context.route("**/terms.json", (route) =>
      isBroken ? route.fulfill({ status: 204 }) : route.continue(),
    );
    const page = await openAddress(context, "");
    const { dialog } = await search(page, DESCRIPTION);
    await dialog.getByText("The terms could not be loaded").waitFor();
    isBroken = false;
    await dialog.getByRole("button", { name: "Close" }).click();
    const { terms } = await search(page, DESCRIPTION);
    await terms.getByText(NAME).first().waitFor();
    assert.equal(await dialog.getByRole("alert").count(), 0);
  });
});
