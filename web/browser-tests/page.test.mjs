import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { href, rulePathOf } from "../src/domain/addresses.ts";
import { createGeneralSessionItem, GENERAL_SLUG } from "../src/domain/sources.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";
import { manifest } from "../tests/support.mjs";
import { follow, setupBrowser, titleOf } from "./browser.mjs";

const WIDTHS = [320, 375, 768, 900, 1180, 1440, 1920];
const THEMES = ["light", "dark"];

const { cards, guides, prompts, rulesDocs, vocabDomains, vocabFlows, vocabPresets, vocabularies } =
  manifest;
const most = (items, measure) => items.toSorted((a, b) => measure(b) - measure(a))[0];
const longestTitle = (items) => most(items, ({ title, name = title }) => name.length);
const longestText = (items) => most(items, ({ content }) => content.length);

const promptPage = ({ slug, title }) => [{ kind: "prompt", slug }, title];
const rulePage = ({ path, title }) => [{ kind: "rule", rulePath: rulePathOf(path) }, title];
const guidePage = ({ slug, title }) => [{ kind: "guide", slug }, title];
const listRoute = ({ domainSlug, slug }) => ({ kind: "vocab-list", domainSlug, slug });
const listPage = (list) => [listRoute(list), list.title];

const longList = longestText(vocabularies);
const widestDomain = most(vocabDomains, ({ vocabCount }) => vocabCount);
const widestPreset = most(vocabPresets, ({ slugs }) => slugs.length);
const longestFlow = longestTitle(vocabFlows);

const PAGES = [
  [{ kind: "prompt", slug: GENERAL_SLUG }, createGeneralSessionItem(manifest).title],
  promptPage(longestTitle(prompts)),
  promptPage(most(prompts, ({ params }) => params.length)),
  [{ kind: "cards" }, "Cards"],
  [{ kind: "cards", card: longestText(cards).slug }, "Cards"],
  [{ kind: "own-rules" }, "Your rules"],
  rulePage(longestTitle(rulesDocs)),
  rulePage(longestText(rulesDocs)),
  guidePage(longestTitle(guides)),
  guidePage(longestText(guides)),
  [{ kind: "vocab-lists" }, "Vocabulary"],
  [{ kind: "vocab-lists", filter: { family: widestDomain.familySlug } }, "Vocabulary"],
  [{ kind: "vocab-domain", domainSlug: widestDomain.slug }, widestDomain.title],
  listPage(longestTitle(vocabularies)),
  [
    { ...listRoute(longList), section: parseVocabSections(longList.content).at(-1).id },
    longList.title,
  ],
  [{ kind: "vocab-presets" }, "Presets"],
  [{ kind: "vocab-preset", presetId: widestPreset.id }, widestPreset.name],
  [{ kind: "vocab-flows" }, "Flows"],
  [{ kind: "vocab-flow", flowId: longestFlow.id }, longestFlow.name],
];

const readLightness = (page) =>
  page.evaluate(() => {
    const paint = document.createElement("canvas").getContext("2d");
    const lightnessOf = (color) => {
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
      const [red, green, blue] = paint.getImageData(0, 0, 1, 1).data;
      return red + green + blue;
    };
    const { color, backgroundColor } = getComputedStyle(document.body);
    return { ink: lightnessOf(color), ground: lightnessOf(backgroundColor) };
  });

const scrollSideways = (page) =>
  page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.scrollTo({ left: 10_000, behavior: "instant" });
    return window.scrollX;
  });

const { open, openContext, openAddress } = setupBrowser();

describe("every kind of page", { concurrency: true }, () => {
  for (const colorScheme of THEMES) {
    test(`opens by its address in the ${colorScheme} theme`, async (t) => {
      const context = await openContext(t, { colorScheme });
      for (const [route, title] of PAGES) {
        const page = await openAddress(context, href(route));
        await titleOf(page, title).waitFor();
        assert.equal(new URL(page.url()).hash, href(route));
        const { ink, ground } = await readLightness(page);
        assert.equal(ink > ground ? "dark" : "light", colorScheme, href(route));
        await page.close();
      }
    });
  }

  for (const width of WIDTHS) {
    test(`does not scroll sideways at ${width} px`, async (t) => {
      const page = await open(t, { kind: "cards" }, { width });
      await page.getByRole("switch", { name: longestTitle(cards).title, exact: true }).click();
      const wide = [];
      for (const [route, title] of PAGES) {
        await follow(page, route);
        await titleOf(page, title).waitFor();
        const excess = await scrollSideways(page);
        if (excess > 0) wide.push(`${href(route)}: ${excess} px`);
      }
      assert.deepEqual(wide, []);
    });
  }
});

describe("settings of the system", { concurrency: true }, () => {
  const firstSwitch = (page) => page.getByRole("switch", { name: cards[0].title, exact: true });

  test("forced colors still tell a switch that is on from one that is off", async (t) => {
    const page = await open(t, { kind: "cards" }, { forcedColors: "active" });
    const readTrack = () =>
      firstSwitch(page).evaluate(
        (element) => getComputedStyle(element, "::before").backgroundColor,
      );
    const off = await readTrack();
    await firstSwitch(page).click();
    await page.waitForFunction(() => document.getAnimations().length === 0);
    assert.notEqual(await readTrack(), off);
  });

  test("reduced motion stops the movement of a switch", async (t) => {
    const countMovements = async (reducedMotion) => {
      const page = await open(t, { kind: "cards" }, { reducedMotion });
      return firstSwitch(page).evaluate((element) => {
        element.click();
        return document.getAnimations().length;
      });
    };
    assert.ok((await countMovements("no-preference")) > 0, "a switch does not move at all");
    assert.equal(await countMovements("reduce"), 0);
  });
});
