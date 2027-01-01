import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import { act } from "./hook-harness.mjs";
import { setupLiveParts } from "./live-part.mjs";

const { browser, fakes, open, close } = setupLiveParts();
const PAGE = "#/rules/references/code-craft.md";
const SCREEN = 900;
const SECTIONS = ["naming-precision", "interface-craft", "quality-cleanup"];

const addressOf = (id) => `${PAGE}?section=${id}`;

function placeSections(tops) {
  for (const [index, id] of SECTIONS.entries()) {
    const getBoundingClientRect = () => ({ top: tops[index] - fakes.window.scrollY });
    Object.assign(browser.showElement(`#${id}`), { getBoundingClientRect });
  }
}

function setPageHeight(height) {
  fakes.document.documentElement.scrollHeight = height;
}

const scrollTo = (top) =>
  act(() => {
    fakes.window.scrollY = top;
    fakes.window.dispatchEvent(new Event("scroll"));
  });

beforeEach(() => {
  fakes.localStorage.clear();
  fakes.window.innerHeight = SCREEN;
});
afterEach(async () => {
  await close();
  delete fakes.window.innerHeight;
  delete fakes.document.documentElement.scrollHeight;
});

describe("the choice on a narrow screen", () => {
  const openList = () => open("reading/ReadingList.tsx", "ReadingList", { hash: PAGE });

  test("goes to the same section again", async () => {
    const page = await openList();
    placeSections([500, 2000, 4000]);
    setPageHeight(6000);
    const jump = () => page.type("Jump to section", addressOf("interface-craft"));
    await jump();
    const { position } = browser;
    await scrollTo(3000);
    browser.scrolled.length = 0;
    await jump();
    assert.deepEqual(browser.scrolled, ["#interface-craft"]);
    assert.equal(browser.position, position);
  });

  test("opens another text", async () => {
    const page = await openList();
    await page.type("Rules and guides", "#/rules/own");
    assert.equal(page.app.route.kind, "own-rules");
  });
});

describe("the section in view", () => {
  const sections = SECTIONS.map((id) => ({
    id,
    title: id,
    inside: [{ id: `in-${id}`, title: `inside ${id}` }],
  }));
  async function openRail(hash = PAGE) {
    const props = { sections, toHref: addressOf };
    const page = await open("reading/SectionRail.tsx", "SectionRail", { hash, props });
    return () => page.names("a").filter((name) => name.startsWith("inside"));
  }

  test("is the last one whose heading went up to the header", async () => {
    const shown = await openRail();
    placeSections([500, 2000, 4000]);
    setPageHeight(6000);
    await scrollTo(0);
    assert.deepEqual(shown(), []);
    await scrollTo(2500);
    assert.deepEqual(shown(), ["inside interface-craft"]);
  });

  test("is the last one in sight at the end of the page", async () => {
    const shown = await openRail();
    placeSections([500, 2000, 2400]);
    setPageHeight(2600);
    await scrollTo(1699);
    assert.deepEqual(shown(), ["inside quality-cleanup"]);
  });

  test("is the chosen one when the page ends before it can go up", async () => {
    const shown = await openRail();
    placeSections([500, 2000, 2400]);
    setPageHeight(2600);
    await scrollTo(1700);
    await browser.press(addressOf("interface-craft"));
    assert.deepEqual(shown(), ["inside interface-craft"]);
    await browser.press(addressOf("quality-cleanup"));
    assert.deepEqual(shown(), ["inside quality-cleanup"]);
    await browser.press(addressOf("naming-precision"));
    assert.deepEqual(shown(), ["inside quality-cleanup"]);
  });

  test("is none on a page that fits the screen until one is chosen", async () => {
    const shown = await openRail();
    placeSections([200, 400, 600]);
    setPageHeight(SCREEN);
    await scrollTo(0);
    assert.deepEqual(shown(), []);
    await browser.press(addressOf("interface-craft"));
    assert.deepEqual(shown(), ["inside interface-craft"]);
  });
});
