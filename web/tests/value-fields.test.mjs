import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";

const { open, fakes } = setupPages();
const LETTER = "local-letter";
const fieldOf = (page, name) =>
  new RegExp(`<div class="value"[^>]*><label for="value-${name}".*?</div>`, "s").exec(
    page.html(),
  )?.[0] ?? "";

async function openOwnPrompt() {
  const params = [{ name: "NAME", default: "", allowed: "value" }];
  const prompt = { slug: LETTER, title: "Letter", promptMd: "Write to {{NAME}}.", params };
  fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify({ localPrompts: [prompt] }));
  return open(`#/prompts/${LETTER}`);
}

describe("the fields of a prompt", () => {
  afterEach(() => fakes.localStorage.clear());

  for (const [slug, name, typed] of [
    ["sharpen-prompt", "DRAFT_PROMPT", "<task>x</task>"],
    ["distill-artifact", "TARGET", "<ul>\n<li>one</li>\n</ul>"],
  ]) {
    test(`${name} shows typed text that stands in angle brackets`, async () => {
      const page = await open(`#/prompts/${slug}`);
      assert.match(fieldOf(page, name), /data-missing.*needed/s);
      assert.match(page.bar(), /is missing/);
      await page.change((app) => app.setParam(slug, name, typed));
      const shown = typed.replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      assert.ok(fieldOf(page, name).includes(`>${shown}</textarea>`), fieldOf(page, name));
      assert.doesNotMatch(fieldOf(page, name), /data-missing|needed/);
      assert.doesNotMatch(page.bar(), /is missing/);
    });
  }

  test("a field for own words keeps line breaks, a field with a preset is one line", async () => {
    assert.match(
      fieldOf(await open("#/prompts/sharpen-prompt"), "DRAFT_PROMPT"),
      /<textarea[^>]*placeholder="paste draft task prompt"/,
    );
    assert.match(fieldOf(await openOwnPrompt(), "NAME"), /<textarea/);
    assert.match(
      fieldOf(await open("#/prompts/audit-unbounded-queries"), "SCOPE"),
      /<input[^>]*type="text"/,
    );
  });

  test("the output mode offers only what a chosen read only allows, and says so", async () => {
    const slug = "rethink-project";
    const page = await open(`#/prompts/${slug}`);
    const field = () => fieldOf(page, "OUTPUT_MODE");
    const blocked = () =>
      [...field().matchAll(/<option([^>]*)>([^<]*)</g)]
        .filter(([, attributes]) => attributes.includes("disabled"))
        .map(([, , words]) => words);
    assert.deepEqual(blocked(), []);
    await page.change((app) => app.setParam(slug, "OUTPUT_MODE", "diagnose-only"));
    assert.deepEqual(blocked(), []);
    await page.change((app) => app.setPermission(slug, "read-only"));
    assert.deepEqual(blocked(), ["diagnose-then-apply", "apply"]);
    assert.match(field(), /aria-describedby="value-OUTPUT_MODE-hint"/);
    assert.match(field(), /<small id="value-OUTPUT_MODE-hint">Read only is set above\.</);
    await page.change((app) => app.setPermission(slug, "ask-before-merge"));
    assert.deepEqual(blocked(), []);
  });

  test("an empty field of an own prompt is marked where the bar says that it is missing", async () => {
    const page = await openOwnPrompt();
    assert.match(page.bar(), /Name is missing/);
    assert.match(fieldOf(page, "NAME"), /data-missing.*needed/s);
    await page.change((app) => app.setParam(LETTER, "NAME", "Ada"));
    assert.doesNotMatch(page.bar(), /is missing/);
    assert.doesNotMatch(fieldOf(page, "NAME"), /data-missing|needed/);
  });
});
