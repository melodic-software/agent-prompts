import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before } from "node:test";

import { chromium } from "playwright-core";
import { build, preview } from "vite";

import { href } from "../src/domain/addresses.ts";

const { PAGE_URL } = process.env;
const BASE_PATH = "/agent-prompts/";

const exists = (file) =>
  fs.access(file).then(
    () => true,
    () => false,
  );

async function servePage(cleanUp, { env = {}, plugins = [] } = {}) {
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "prompt-page-"));
  cleanUp.defer(() => fs.rm(outDir, { recursive: true, force: true }));
  Object.assign(process.env, env, { VITE_BASE_PATH: BASE_PATH });
  const shared = {
    root: path.resolve(import.meta.dirname, ".."),
    logLevel: "error",
    plugins,
    build: { outDir, emptyOutDir: true },
  };
  await build(shared);
  const server = await preview({ ...shared, preview: { host: "127.0.0.1", port: 0 } });
  cleanUp.defer(() => server.close());
  return `http://localhost:${server.httpServer.address().port}${BASE_PATH}`;
}

async function launchBrowser(cleanUp) {
  const hasFullBrowser = await exists(chromium.executablePath());
  const launched = await chromium.launch(hasFullBrowser ? { channel: "chromium" } : {});
  cleanUp.defer(() => launched.close());
  return launched;
}

export const titleOf = (page, name) => page.getByRole("heading", { level: 1, name, exact: true });

export const follow = (page, route) =>
  page.evaluate((address) => {
    location.hash = address;
  }, href(route));

export async function pressCopy(page, name) {
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await page.getByRole("button", { name, exact: true }).click();
  await page.waitForFunction(async () => (await navigator.clipboard.readText()) !== "");
  return page.evaluate(() => navigator.clipboard.readText());
}

export function setupBrowser(changes) {
  const cleanUp = new AsyncDisposableStack();
  let pageUrl;
  let browser;

  before(async () => {
    const givenUrl = changes ? undefined : PAGE_URL;
    pageUrl = givenUrl?.replace(/\/?$/, "/") ?? (await servePage(cleanUp, changes));
    browser = await launchBrowser(cleanUp);
  });
  after(() => cleanUp.disposeAsync());

  async function openContext(t, { width = 1440, ...look } = {}) {
    const { origin } = new URL(pageUrl);
    const context = await browser.newContext({ viewport: { width, height: 900 }, ...look });
    const errors = [];
    t.after(async () => {
      await context.close();
      assert.deepEqual(errors, [], "the console has errors");
    });
    context.setDefaultTimeout(20_000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin });
    await context.route(
      (url) => url.origin !== origin,
      (route) => route.fulfill({ contentType: "text/html", body: "<title>Elsewhere</title>" }),
    );
    context.on("weberror", (error) => errors.push(error.error().message));
    context.on("console", (message) => {
      if (message.type() === "error") errors.push(`${message.page()?.url()}: ${message.text()}`);
    });
    return context;
  }

  async function openAddress(context, address) {
    const page = await context.newPage();
    await page.goto(`${pageUrl}${address}`);
    await page.getByRole("heading", { level: 1 }).waitFor();
    return page;
  }

  return {
    openContext,
    openAddress,
    open: async (t, route, look) => openAddress(await openContext(t, look), href(route)),
  };
}
