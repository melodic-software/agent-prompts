import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";

import { chromium } from "playwright-core";
import { build, preview } from "vite";

import { parseHashRoute } from "../src/domain/routing.ts";
import { manifest } from "../tests/support.mjs";

const { PAGE_URL, BROWSER_ADAPTER, SCREENSHOT_DIR } = process.env;

const webDir = path.resolve(import.meta.dirname, "..");
const BASE_PATH = "/agent-prompts/";
const ORG_PROFILE = { name: "Test organization", url: "https://profiles.example/overrides.md" };
const LOOKS = [375, 1440].flatMap((width) =>
  ["light", "dark"].map((colorScheme) => ({ width, colorScheme })),
);
const PARTS = [0, 1];
const TABS = ["#/prompts", "#/cards", "#/rules", "#/vocabulary/domains", "#/guides"];

const cleanUp = new AsyncDisposableStack();
let pageUrl = PAGE_URL?.replace(/\/?$/, "/");
let browser;
let catalog;

async function servePage() {
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "prompt-page-"));
  cleanUp.defer(() => fs.rm(outDir, { recursive: true, force: true }));
  Object.assign(process.env, {
    VITE_BASE_PATH: BASE_PATH,
    VITE_OPT_IN_ORG_PROFILE_NAME: ORG_PROFILE.name,
    VITE_OPT_IN_ORG_PROFILE_URL: ORG_PROFILE.url,
  });
  const shared = { root: webDir, logLevel: "error", build: { outDir, emptyOutDir: true } };
  await build(shared);
  const server = await preview({ ...shared, preview: { host: "127.0.0.1", port: 0 } });
  cleanUp.defer(() => server.close());
  return `http://localhost:${server.httpServer.address().port}${BASE_PATH}`;
}

async function openBrowser() {
  if (BROWSER_ADAPTER) return (await import(path.resolve(BROWSER_ADAPTER))).open(cleanUp);
  const launched = await chromium.launch({ channel: "chromium" });
  cleanUp.defer(() => launched.close());
  return launched;
}

before(async () => {
  pageUrl ??= await servePage();
  browser = await openBrowser();
  const response = await fetch(new URL("catalog.json", pageUrl));
  assert.equal(response.status, 200, "catalog.json is not published beside the page");
  catalog = await response.json();
});

after(() => cleanUp.disposeAsync());

async function openPage(
  t,
  { width = 1440, colorScheme = "light", saved = {}, hash = "", routes = {} } = {},
) {
  const context = await browser.newContext({ colorScheme, viewport: { width, height: 900 } });
  t.after(() => context.close());
  await context.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
    navigator.clipboard.writeText = async (text) => {
      window.copiedText = text;
    };
  }, saved);
  for (const [url, answer] of Object.entries(routes)) await context.route(url, answer);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(`${pageUrl}${hash}`);
  await page.locator("main").first().waitFor();
  return { page, errors };
}

const goTo = (page, hash) =>
  page.evaluate(async (next) => {
    location.hash = next;
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve))),
    );
  }, hash);

const readView = (page) =>
  page.evaluate(() => {
    const views = [...document.querySelectorAll(".md-view")];
    const readTexts = (view) => {
      const texts = [];
      const walker = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const { data, parentElement, previousSibling } = walker.currentNode;
        const startsBlock = !previousSibling && parentElement.matches("p, li, td");
        if (!parentElement.closest("code, pre")) texts.push({ data, startsBlock });
      }
      return texts;
    };
    const leadsWithinPage = (href) =>
      /^#[^/]/.test(href) && document.getElementById(href.slice(1)) !== null;
    return {
      documents: views.length,
      excess: document.documentElement.scrollWidth - window.innerWidth,
      texts: views.flatMap(readTexts),
      links: views
        .flatMap((view) => [...view.querySelectorAll("a")])
        .map((link) => link.getAttribute("href") ?? "")
        .filter((href) => !leadsWithinPage(href)),
    };
  });

const LEFTOVER =
  /\*\*\S|^\s*#{1,6} \S|^\s*(```|~~~)|\[[^\]\n]+\]\((https?:|\.{0,2}\/|#)[^)\s]*\)|^\s*\|.*\|\s*$/m;
const LIST_MARKER = /^\s*([-*+]|\d+\.) \S/;

const findRawMarkdown = (texts) =>
  texts
    .filter(
      ({ data, startsBlock }) => LEFTOVER.test(data) || (startsBlock && LIST_MARKER.test(data)),
    )
    .map(({ data }) => `raw Markdown: ${data.slice(0, 80)}`);

function findDeadLinks(links) {
  return links.filter((href) => {
    if (/^(https?|mailto):/.test(href)) return false;
    return !href.startsWith("#/") || parseHashRoute(href, manifest).notice !== null;
  });
}

async function checkView(page, name, faults) {
  const { documents, excess, texts, links } = await readView(page);
  const seen = [
    ...(excess > 1 ? [`page is ${excess}px wider than the window`] : []),
    ...findRawMarkdown(texts),
    ...findDeadLinks(links).map((href) => `dead link: "${href}"`),
  ];
  faults.push(...seen.map((fault) => `${name}: ${fault}`));
  return documents;
}

async function checkSourceFiles(page, name, faults) {
  await page.getByRole("tab", { name: /^Source files/ }).click();
  const files = page.getByRole("tabpanel").locator(".chip-row .chip");
  if ((await files.count()) === 0) faults.push(`${name}: lists no source files`);
  for (let index = 0; index < (await files.count()); index += 1) {
    await files.nth(index).click();
    await checkView(page, `${name} source ${index}`, faults);
  }
  await page.getByRole("tab", { name: "Assembled prompt" }).click();
}

async function checkItem(page, item, faults) {
  const { hash } = new URL(item.pageUrl);
  await goTo(page, hash);
  if (new URL(page.url()).hash !== hash) faults.push(`${item.id}: did not keep its link`);
  const text = await page.locator("main").first().innerText();
  if (!text.includes(item.title)) faults.push(`${item.id}: does not show "${item.title}"`);
  const documents = await checkView(page, item.id, faults);
  if (documents === 0 && /^#\/(prompts|rules|guides)\//.test(hash)) {
    faults.push(`${item.id}: shows no rendered document`);
  }
  if (hash.startsWith("#/prompts/")) await checkSourceFiles(page, item.id, faults);
}

describe("every tab and document", { concurrency: true }, () => {
  for (const look of LOOKS) {
    const name = `${look.width}-${look.colorScheme}`;
    test(`tabs render at ${name}`, async (t) => {
      const { page, errors } = await openPage(t, look);
      const faults = [];
      for (const tab of TABS) {
        await goTo(page, tab);
        await checkView(page, tab, faults);
        if (!SCREENSHOT_DIR) continue;
        const picture = `${tab.slice(2).replaceAll("/", "-")}-${name}.png`;
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, picture) });
      }
      assert.deepEqual(faults, []);
      assert.deepEqual(errors, []);
    });
    for (const part of PARTS) {
      test(`documents render at ${name}, part ${part + 1} of ${PARTS.length}`, async (t) => {
        const { page, errors } = await openPage(t, look);
        const faults = [];
        for (const item of catalog.items.filter((_, index) => index % PARTS.length === part)) {
          await checkItem(page, item, faults);
        }
        assert.deepEqual(faults, []);
        assert.deepEqual(errors, []);
      });
    }
  }
});

describe("using the page", { concurrency: true }, () => {
  const readCopied = (page) => page.evaluate(() => window.copiedText);

  test("copies a prompt with the value that was typed", async (t) => {
    const { page, errors } = await openPage(t, { hash: "#/prompts/ablate-agent-text" });
    await page.getByLabel("SCOPE", { exact: true }).fill("only/this/folder");
    await page.getByTestId("copy-prompt-btn").click();
    await page.getByTestId("copy-prompt-btn").and(page.locator(".btn-copied")).waitFor();
    const copied = await readCopied(page);
    assert.match(copied, /only\/this\/folder/);
    assert.equal(copied.trim(), await assembledText(page));
    assert.deepEqual(errors, []);
  });

  async function assembledText(page) {
    await page.getByTestId("render-mode").getByRole("button", { name: /raw/i }).click();
    return (await page.getByTestId("prompt-preview").locator("pre").textContent()).trim();
  }

  test("switches cards and temporary rules on by keyboard on a phone", async (t) => {
    const { page, errors } = await openPage(t, { width: 375, hash: "#/prompts/ablate-agent-text" });
    const panel = page.getByTestId("card-switches");
    const fits = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    const copied = () => page.evaluate(() => window.copiedText);
    const shoot = (name) =>
      SCREENSHOT_DIR && page.screenshot({ path: path.join(SCREENSHOT_DIR, `${name}.png`) });

    await panel.getByRole("button", { name: /^Cards/ }).focus();
    await page.keyboard.press("Enter");
    await page.getByTestId("switch-card-socratic-teaching").focus();
    await page.keyboard.press("Space");
    await panel.getByTestId("temporary-rules").focus();
    await page.keyboard.type("Use the staging database only.");
    assert.ok(await fits(), "the prompt page scrolls sideways");
    await page.getByTestId("temporary-rules").scrollIntoViewIfNeeded();
    await shoot("prompt-card-switches-375");

    await page.keyboard.press("Control+Shift+C");
    await page.waitForFunction(() => window.copiedText);
    assert.match(await copied(), /Teach me while we work/);
    assert.ok((await copied()).endsWith("## Temporary rules\n\nUse the staging database only."));

    await page.reload();
    await page.locator("main").first().waitFor();
    await goTo(page, "#/cards");
    assert.equal(
      await page.getByTestId("temporary-rules").inputValue(),
      "Use the staging database only.",
    );
    await page.getByTestId("select-card-rules-check").focus();
    await page.keyboard.press("Enter");
    await page.getByTestId("copy-combined-cards").focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => window.copiedText?.includes("Rules check"));
    assert.ok((await copied()).endsWith("Use the staging database only."));
    await page.getByTestId("copy-cards-link").click();
    await page.waitForFunction(() => window.copiedText?.includes("#/cards"));
    assert.doesNotMatch(await copied(), /staging/);
    assert.ok(await fits(), "the cards page scrolls sideways");
    await shoot("cards-temporary-rules-375");
    assert.deepEqual(errors, []);
  });

  test("copies a card on a phone", async (t) => {
    const { page, errors } = await openPage(t, { width: 375, hash: "#/cards" });
    const card = manifest.cards[0];
    await page.getByTestId(`copy-card-${card.slug}`).click();
    await page.getByTestId(`copy-card-${card.slug}`).and(page.locator(".btn-copied")).waitFor();
    assert.equal((await readCopied(page)).trim(), card.content.trim());
    assert.deepEqual(errors, []);
  });

  test("loads a profile that was saved before the page was removed", async (t) => {
    const profile = {
      id: "custom-old",
      name: "My old profile",
      deliveryMode: "ask-before-merge",
      contextLoading: "progressive",
      codingStyleOn: true,
      body: "Always answer in haiku.",
    };
    const { page, errors } = await openPage(t, {
      hash: "#/prompts/general",
      saved: {
        agent_prompts_state_v1: JSON.stringify({
          activeProfileId: profile.id,
          customProfiles: [profile],
        }),
        agent_prompts_prefs_v1: JSON.stringify({ themeMode: "dark" }),
      },
    });
    assert.match(await page.getByTestId("profile-trigger").innerText(), /My old profile/);
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.match(await assembledText(page), /Always answer in haiku\./);
    assert.deepEqual(errors, []);
  });

  test("shows a message above an open dialog", async (t) => {
    const { page, errors } = await openPage(t, { hash: "#/prompts/general" });
    await page.getByTestId("profile-trigger").click();
    await page.getByRole("button", { name: "Edit defaults…" }).click();
    const dialog = page.locator("dialog[open]");
    await dialog.waitFor();
    const fileInput = dialog.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: "broken.json",
      mimeType: "application/json",
      buffer: Buffer.from("not JSON"),
    });
    await dialog.locator("button", { hasText: "Import JSON" }).click();
    await page.locator(".toast.show").waitFor();
    await page.getByRole("button", { name: "Dismiss notification" }).click({ timeout: 5000 });
    await page.locator(".toast.show").waitFor({ state: "detached" });
    assert.equal(await dialog.count(), 1, "dismissing the message closed the dialog");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(await page.locator(".toast").count(), 1);
    assert.deepEqual(errors, []);
  });

  test("shows the next message after the page with the open dialog is left", async (t) => {
    const { slug } = manifest.vocabularies[0];
    const { page, errors } = await openPage(t, { hash: `#/vocabulary/domains?sel=${slug}` });
    await page.getByTestId("tray-orchestrate-btn").click();
    const dialog = page.getByTestId("vocab-orchestrate-dialog");
    await dialog.getByRole("button", { name: /copy/i }).first().click();
    await dialog.locator(".toast.show").waitFor();
    await goTo(page, "#/cards");
    await dialog.waitFor({ state: "detached" });
    await page.getByTestId(`copy-card-${manifest.cards[0].slug}`).click();
    await page.locator(".toast.show").waitFor({ timeout: 5000 });
    assert.deepEqual(errors, []);
  });

  test("reports saved data that cannot be read and leaves it in place", async (t) => {
    const { page, errors } = await openPage(t, {
      hash: `#/prompts/${manifest.prompts.at(-1).slug}?sel=unknown-list`,
      saved: { agent_prompts_state_v1: "{broken" },
    });
    await page.getByTestId("profile-trigger").click();
    await page
      .getByText(/could not be read/)
      .last()
      .waitFor();
    await page.keyboard.press("Escape");
    const read = (key) => page.evaluate((name) => localStorage.getItem(name), key);
    assert.equal(await read("agent_prompts_state_v1"), "{broken");
    assert.equal(await read("agent_prompts_state_v1_unreadable"), "{broken");
    assert.deepEqual(errors, []);
  });

  test("adds the organization's profile only after it is turned on", {
    skip: PAGE_URL ? "the published page names its own organization" : false,
  }, async (t) => {
    let requests = 0;
    const answer = (route) => {
      requests += 1;
      return route.fulfill({
        body: "Rule of the organization.",
        headers: { "access-control-allow-origin": "*", "content-type": "text/plain" },
      });
    };
    const { page, errors } = await openPage(t, {
      hash: "#/prompts/general",
      routes: { [ORG_PROFILE.url]: answer },
    });
    assert.doesNotMatch(await assembledText(page), /Rule of the organization|profiles\.example/);
    assert.equal(requests, 0);
    await page.getByTestId("profile-trigger").click();
    await page.getByRole("switch", { name: ORG_PROFILE.name }).click();
    await page
      .getByTestId("prompt-preview")
      .getByText(/Rule of the organization|profiles\.example/)
      .waitFor();
    assert.ok(requests > 0);
    assert.deepEqual(errors, []);
  });
});
