import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { href } from "../src/domain/addresses.ts";
import { GENERAL_SLUG } from "../src/domain/sources.ts";
import { manifest } from "../tests/support.mjs";
import { setupBrowser, titleOf } from "./browser.mjs";

const START = { kind: "prompt", slug: GENERAL_SLUG };

const waitForFocus = (locator) => locator.and(locator.page().locator(":focus")).waitFor();
const getsFocus = (locator) =>
  waitForFocus(locator).then(
    () => true,
    () => false,
  );

const { open } = setupBrowser();

describe("moving through the page", { concurrency: true }, () => {
  const anyTitle = (page) => page.getByRole("heading", { level: 1 });

  test("Back returns to the scroll position of the page that was left", async (t) => {
    const page = await open(t, { kind: "vocab-lists" }, { width: 375 });
    const { domainSlug, slug, title } = manifest.vocabularies.at(-1);
    const link = page
      .getByRole("main")
      .getByRole("link", { name: title, exact: true })
      .and(page.locator(`[href="${href({ kind: "vocab-list", domainSlug, slug })}"]`));
    await link.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const left = await page.evaluate(() => Math.round(scrollY));
    assert.ok(left > 0, "the overview does not scroll");
    await link.click();
    await titleOf(page, title).waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
    await page.goBack();
    await titleOf(page, "Vocabulary").waitFor();
    assert.equal(await page.evaluate(() => Math.round(scrollY)), left);
  });

  test("Enter on a tab opens its page and gives the focus to the title", async (t) => {
    const page = await open(t, START);
    const tabs = await page.getByRole("navigation", { name: "Main" }).getByRole("link").all();
    for (const tab of tabs.toReversed()) {
      await tab.focus();
      await page.keyboard.press("Enter");
      await waitForFocus(anyTitle(page));
      assert.equal(await tab.getAttribute("aria-current"), "page");
    }
  });

  test("the first two stops of Tab skip to the content and to Copy", async (t) => {
    const page = await open(t, START);
    const targets = [
      ["Skip to content", anyTitle(page)],
      ["Skip to Copy", page.getByRole("button", { name: "Copy prompt" })],
    ];
    for (const [index, [name, target]] of targets.entries()) {
      await page.reload();
      await anyTitle(page).waitFor();
      for (let stop = 0; stop <= index; stop += 1) await page.keyboard.press("Tab");
      await waitForFocus(page.getByRole("button", { name }));
      await page.keyboard.press("Enter");
      assert.equal(await getsFocus(target), true, name);
    }
  });

  test("Ctrl K searches, and Enter opens the first hit", async (t) => {
    const page = await open(t, START);
    const { title } = manifest.guides[0];
    await page.keyboard.press("Control+k");
    await waitForFocus(page.getByRole("dialog", { name: "Search" }).getByRole("searchbox"));
    await page.keyboard.type(title);
    await page.keyboard.press("Enter");
    await waitForFocus(titleOf(page, title));
    assert.equal(await page.getByRole("dialog").count(), 0);
  });

  test("Esc closes a window and gives the focus back to its button", async (t) => {
    const page = await open(t, START);
    for (const name of ["Search", "Settings", "New prompt"]) {
      const button = page.getByRole("button", { name, exact: true });
      await button.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("dialog").waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
      assert.equal(await getsFocus(button), true, name);
    }
  });
});
