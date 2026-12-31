import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { PERMISSIONS } from "../src/domain/permission.ts";
import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open } = setupPages();

describe("the page of a prompt", () => {
  test("shows its fields in plain words, with a label for each", async () => {
    const page = await open("#/prompts/audit-unbounded-queries");
    const html = page.html();
    assert.doesNotMatch(html, /<label[^>]*>[A-Z_]+</, "no field is called by its placeholder");
    for (const [, id] of html.matchAll(/<(?:input|select|textarea)[^>]* id="(value-[^"]+)"/g)) {
      assert.ok(html.includes(`for="${id}"`), `${id} has a label`);
    }
  });

  test("a value that is typed stays with its prompt", async () => {
    const page = await open("#/prompts/audit-unbounded-queries");
    await page.change((app) => app.setParam("audit-unbounded-queries", "SCOPE", "src/orders"));
    assert.match(page.html(), /id="value-SCOPE"[^>]*value="src\/orders"/);
    await page.change(({ go }) => go({ kind: "cards" }));
    await page.change(({ go }) => go({ kind: "prompt", slug: "audit-unbounded-queries" }));
    assert.match(page.html(), /id="value-SCOPE"[^>]*value="src\/orders"/);
  });

  test("shows what the agent may do as one row of choices with one pressed", async () => {
    const slug = "audit-unbounded-queries";
    const page = await open(`#/prompts/${slug}`);
    for (const { mode } of PERMISSIONS) {
      await page.change(({ setPermission }) => setPermission(slug, mode));
      const buttons = page.html().match(/<button[^>]*data-value="[^"]+"[^>]*>/g);
      const pressed = buttons.filter((button) => button.includes('aria-pressed="true"'));
      assert.equal(buttons.length, PERMISSIONS.length);
      assert.equal(pressed.length, 1);
      assert.ok(pressed[0].includes(`data-value="${mode}"`), mode);
    }
  });

  test("names the cards and lists that are on by number", async () => {
    const page = await open("#/prompts/audit-unbounded-queries");
    assert.match(page.html(), /<h2>Cards<\/h2><span>none on<\/span>/);
    await page.change(({ cards }) => cards.toggleSelect(manifest.cards[0].slug));
    await page.change(({ lists }) => lists.setOn(["usability", "layout"], true));
    assert.match(page.html(), /<h2>Cards<\/h2><span>1 on<\/span>/);
    assert.match(page.html(), /<h2>Vocabulary lists<\/h2><span>2 on<\/span>/);
  });

  test("offers every other form of the text, and no form that gives the same text", async () => {
    const FORMS = ["Links", "Full text", "Without the operating rules"];
    const offered = (page) => {
      const [, menu = ""] = page.html().split('<div id="copy-as"');
      return FORMS.filter((form) => menu.includes(`<span>${form}<small>`));
    };
    const page = await open("#/prompts/audit-unbounded-queries");
    for (const [at, outputMode] of ["compact", "inline", "task-only"].entries()) {
      await page.change(({ patchSession }) => patchSession({ outputMode }));
      assert.deepEqual(offered(page), FORMS.toSpliced(at, 1), outputMode);
    }
    const general = await open("#/prompts/general");
    assert.deepEqual(offered(general), ["Full text"]);
    await general.change(({ patchSession }) => patchSession({ outputMode: "task-only" }));
    assert.deepEqual(offered(general), ["Links"]);
  });

  test("marks the open prompt in the list", async () => {
    const page = await open("#/prompts/audit-unbounded-queries");
    assert.match(
      page.html(),
      /<a[^>]*href="#\/prompts\/audit-unbounded-queries"[^>]*aria-current="page"|<a[^>]*aria-current="page"[^>]*href="#\/prompts\/audit-unbounded-queries"/,
    );
  });
});
