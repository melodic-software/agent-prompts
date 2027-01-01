import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { href } from "../src/domain/addresses.ts";
import { GENERAL_SLUG } from "../src/domain/sources.ts";
import { setupBrowser } from "./browser.mjs";

const START = { kind: "prompt", slug: GENERAL_SLUG };
const ADDRESS = "https://acme.example/rules.md";
const ORGANIZATION = "Acme (opt-in)";
const ORGANIZATION_RULE = "- Keep every hook under three seconds.";
const OWN = "Acme web team";
const OWN_RULES = ["- Ask before a new package.", "- Ask before every new package."];

const { open, openContext, openAddress } = setupBrowser({
  env: { VITE_OPT_IN_ORG_PROFILE_URL: ADDRESS, VITE_OPT_IN_ORG_PROFILE_NAME: "Acme" },
});

async function openSettings(page) {
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  return page.getByRole("dialog");
}

const rowOf = (dialog, name) =>
  dialog.locator(".profile-row").filter({ has: dialog.page().getByText(name, { exact: true }) });
const waitForUse = (dialog, name) => rowOf(dialog, name).getByText("in use").waitFor();

describe("profiles", { concurrency: true }, () => {
  test("the one of the organization stays in use with a changed setting after a reload", async (t) => {
    const context = await openContext(t);
    await context.route(ADDRESS, (route) =>
      route.fulfill({ contentType: "text/plain", body: ORGANIZATION_RULE }),
    );
    const page = await openAddress(context, href(START));
    const form = page.getByRole("combobox", { name: "Form of the text" });
    const openMore = () =>
      page.getByRole("heading", { name: "More settings for this prompt" }).click();

    const settings = await openSettings(page);
    await rowOf(settings, ORGANIZATION).getByRole("button", { name: "Use", exact: true }).click();
    await waitForUse(settings, ORGANIZATION);
    await page.keyboard.press("Escape");
    await openMore();
    await form.selectOption("inline");

    await page.reload();
    await openMore();
    assert.equal(await form.inputValue(), "inline");
    await page.getByRole("button", { name: "Show text" }).click();
    const shown = page.getByRole("complementary", { name: "Text that Copy takes" }).locator("pre");
    await shown.filter({ hasText: ORGANIZATION_RULE }).waitFor();
    await waitForUse(await openSettings(page), ORGANIZATION);
  });

  test("an own one keeps the field that was changed and saved after a reload", async (t) => {
    const page = await open(t, START);
    const [first, changed] = OWN_RULES;
    const rules = page.getByRole("textbox", { name: "Rules only for this profile" });
    const edit = page.getByRole("button", { name: `Edit ${OWN}`, exact: true });

    const settings = await openSettings(page);
    await settings.getByRole("button", { name: "New profile" }).click();
    await page.getByRole("textbox", { name: "Name" }).fill(OWN);
    await rules.fill(first);
    await page.getByRole("button", { name: "Save and use" }).click();
    await edit.click();
    assert.equal(await rules.inputValue(), first);
    await rules.fill(changed);
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await edit.waitFor();

    await page.reload();
    await waitForUse(await openSettings(page), OWN);
    await edit.click();
    assert.equal(await rules.inputValue(), changed);
    assert.equal(await page.getByText("This is a draft.").count(), 0);
  });
});
