import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";

import { setupPages } from "./page-harness.mjs";

const { open, fakes } = setupPages();
const LETTER = "local-letter";
const blockedIn = (field) =>
  [...field.matchAll(/<option([^>]*)>([^<]*)</g)]
    .filter(([, attributes]) => attributes.includes("disabled"))
    .map(([, , words]) => words);
const fieldOf = (page, name) =>
  new RegExp(`<div class="value"[^>]*><label for="value-${name}".*?</div>`, "s").exec(
    page.html(),
  )?.[0] ?? "";

async function openOwnPrompt(name = "NAME") {
  const params = [{ name, default: "", allowed: "value" }];
  const prompt = { slug: LETTER, title: "Letter", promptMd: `Write to {{${name}}}.`, params };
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
    const blocked = () => blockedIn(field());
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

  test("the output mode offers no draft pull request where the agent asks before a commit", async () => {
    const slug = "ablate-agent-text";
    const page = await open(`#/prompts/${slug}`);
    const field = () => fieldOf(page, "OUTPUT_MODE");
    assert.deepEqual(blockedIn(field()), []);
    await page.change((app) => app.setPermission(slug, "ask-before-commit"));
    assert.deepEqual(blockedIn(field()), ["draft-pr"]);
    assert.match(field(), />Ask before commit is set above\.</);
    await page.change((app) => app.setPermission(slug, "end-to-end"));
    assert.deepEqual(blockedIn(field()), []);
  });

  test("an own prompt shows its output mode when the permission cannot fill it", async () => {
    const page = await openOwnPrompt("OUTPUT_MODE");
    assert.match(page.bar(), /Output mode is missing/);
    assert.match(fieldOf(page, "OUTPUT_MODE"), /data-missing.*needed/s);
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
