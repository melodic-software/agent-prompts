import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";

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

  test("marks the open prompt in the list", async () => {
    const page = await open("#/prompts/audit-unbounded-queries");
    assert.match(
      page.html(),
      /<a[^>]*href="#\/prompts\/audit-unbounded-queries"[^>]*aria-current="page"|<a[^>]*aria-current="page"[^>]*href="#\/prompts\/audit-unbounded-queries"/,
    );
  });
});
