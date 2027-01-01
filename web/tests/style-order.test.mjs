import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";

const DIR = new URL("../src/styles/", import.meta.url);
const SHARED = ["tokens.css", "hues.css", "controls.css"];
const PLACES = [
  "#/",
  "#/cards",
  "#/rules",
  "#/rules/own",
  "#/vocabulary",
  "#/vocabulary/ux/usability",
];
const WINDOWS = [
  { kind: "search", query: "unbounded" },
  { kind: "settings" },
  { kind: "edit-prompt" },
  { kind: "assignment", slugs: ["usability"] },
];

const { open } = setupPages();

function readClassRules(sheet) {
  const css = fs.readFileSync(new URL(sheet, DIR), "utf8");
  return [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].flatMap(([, selectors, body]) => {
    const names = Array.from(body.matchAll(/(?:^|;)\s*([\w-]+):/g), ([, name]) => name);
    return selectors
      .split(",")
      .map((selector) => selector.trim())
      .filter((selector) => /^\.[\w-]+$/.test(selector))
      .map((selector) => ({ sheet, className: selector.slice(1), names }));
  });
}

const rules = fs
  .readdirSync(DIR)
  .filter((sheet) => !SHARED.includes(sheet))
  .flatMap(readClassRules);

const overlaps = (a, b) => a === b || a.startsWith(`${b}-`) || b.startsWith(`${a}-`);
const disagree = (one, other) =>
  one.sheet < other.sheet && one.names.some((a) => other.names.some((b) => overlaps(a, b)));

function findDisputes(classNames) {
  const own = rules.filter(({ className }) => classNames.includes(className));
  return own.flatMap((one) =>
    own
      .filter((other) => disagree(one, other))
      .map((other) => `.${one.className} in ${one.sheet}, .${other.className} in ${other.sheet}`),
  );
}

async function collectClassLists() {
  const shown = [];
  for (const place of PLACES) shown.push((await open(place)).html());
  const page = await open("#/vocabulary/ux/usability");
  for (const request of WINDOWS) {
    await page.change(({ openWindow }) => openWindow(request));
    shown.push(page.html());
  }
  const found = shown.flatMap((html) =>
    Array.from(html.matchAll(/ class="([^"]+)"/g), ([, list]) => list),
  );
  return [...new Set(found)].map((list) => list.split(" "));
}

describe("the order in which the style sheets load", () => {
  test("is shared sheets first", () => {
    const main = fs.readFileSync(new URL("../main.tsx", DIR), "utf8");
    const loaded = Array.from(main.matchAll(/"\.\/styles\/([\w-]+\.css)"/g), ([, name]) => name);
    assert.deepEqual(loaded.slice(0, SHARED.length), SHARED);
  });

  test("decides nothing between two other sheets that style one element", async () => {
    const lists = await collectClassLists();
    assert.ok(lists.some((list) => list.includes("search-window")));
    assert.deepEqual([...new Set(lists.flatMap(findDisputes))], []);
  });
});
