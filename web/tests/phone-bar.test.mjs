import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { setupPages } from "./page-harness.mjs";
import { makeLocalVocab } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const SLUG = "audit-unbounded-queries";
const PAGE = `#/prompts/${SLUG}`;
const OWN = makeLocalVocab({ content: "Only sentences, and no terms." });

const { open, fakes } = setupPages();

const buttonsIn = (html) =>
  [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map(([, attributes, content]) => ({
    attributes,
    name:
      /aria-label="([^"]+)"/.exec(attributes)?.[1] ??
      content
        .replaceAll(/<svg.*?<\/svg>/gs, "")
        .replaceAll(/<[^>]*>/g, " ")
        .trim(),
  }));

describe("the bar on a phone", () => {
  let atDesk;
  beforeEach(() => {
    atDesk = fakes.window.matchMedia;
    fakes.window.matchMedia = (query) => ({ ...atDesk(query), matches: query.includes("<") });
  });
  afterEach(() => {
    fakes.window.matchMedia = atDesk;
    fakes.localStorage.clear();
  });

  test("nothing in the sheet of the parts can open the sheet again", async (t) => {
    catchCopies(t, fakes);
    const page = await open(PAGE);
    await page.change(({ copies }) => copies.copy({ from: "prompt-page", slug: SLUG }));
    await page.change((app) => app.setParam(SLUG, "SCOPE", "src/orders"));
    const [, sheet = ""] = page.html().split('<div id="all-parts"');
    const closing = buttonsIn(sheet).filter(({ attributes }) =>
      /popovertarget="all-parts"/i.test(attributes),
    );
    const names = closing.map(({ name }) => name);
    for (const name of ["Show text", "Copy again", "Earlier copies"]) {
      assert.ok(names.includes(name), `${name} in ${names}`);
    }
    for (const { name, attributes } of closing) {
      assert.match(attributes, /popovertargetaction="hide"/i, name);
    }
  });

  test("the button that opens the sheet has a name on every kind of page", async () => {
    const own = `#/vocabulary/local/${OWN.slug}`;
    const names = {};
    for (const hash of [own, "#/vocabulary/ux/usability", PAGE, "#/rules"]) {
      fakes.localStorage.setItem(STATE_KEY, JSON.stringify({ localVocabs: [OWN] }));
      const page = await open(hash);
      const opener = buttonsIn(page.html()).find(({ attributes }) =>
        attributes.includes("parts-short"),
      );
      assert.ok(opener?.name, hash);
      names[hash] = opener.name;
    }
    assert.equal(names[own], "More");
  });
});
