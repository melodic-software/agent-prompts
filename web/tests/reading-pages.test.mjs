import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { rulePathOf } from "../src/domain/addresses.ts";
import { idsOf, outlineOf, rulesSectionsOf } from "../src/reading/outline.ts";
import { setupPages } from "./page-harness.mjs";
import { manifest } from "./support.mjs";

const { open } = setupPages();
const TEXTS = [
  ...manifest.rulesDocs.map(({ path }) => ({ kind: "rule", rulePath: rulePathOf(path) })),
  ...manifest.guides.map(({ slug }) => ({ kind: "guide", slug })),
];

describe("the pages of Rules and guides", () => {
  test("every text has one title, and the bar takes the text", async () => {
    const page = await open("#/rules");
    for (const route of TEXTS) {
      await page.change(({ go }) => go(route));
      assert.equal(page.html().match(/<h1/g)?.length, 1, JSON.stringify(route));
      assert.match(page.bar(), /Copy (rule|guide)/);
    }
  });

  test("the side list holds every text, under a name for each group", async () => {
    const page = await open("#/rules");
    const list = /<nav class="side-list".*?<\/nav>/s.exec(page.html())[0];
    for (const { title } of [...manifest.rulesDocs, ...manifest.guides]) {
      assert.ok(list.includes(`<span>${title.replaceAll("&", "&amp;")}</span>`), title);
    }
    const names = [...list.matchAll(/<h2>.*?<\/svg>(.*?)<\/h2>/gs)].map(([, name]) => name);
    assert.deepEqual(names, ["Guides", ...new Set(manifest.rulesDocs.map(({ group }) => group))]);
  });

  test("the sections of a text lead to places that are on its page", async () => {
    const page = await open("#/rules");
    for (const [index, { content, title }] of [
      ...manifest.rulesDocs,
      ...manifest.guides,
    ].entries()) {
      await page.change(({ go }) => go(TEXTS[index]));
      const html = page.html();
      for (const id of idsOf(outlineOf(content, title).sections)) {
        assert.ok(html.includes(` id="${id}"`), `${title}: ${id}`);
      }
    }
  });

  test("your rules are kept as they are typed, and the page says how many lines they have", async () => {
    const page = await open("#/rules/own");
    await page.change(({ cards }) => cards.setTemporaryRules("Use tabs.\nNo emojis."));
    assert.match(page.html(), /<textarea[^>]*>Use tabs\.\nNo emojis\.<\/textarea>/);
    assert.match(page.html(), /2 lines/);
  });
});

describe("the outline of a text", () => {
  test("puts smaller headings inside the section before them", () => {
    const { sections } = outlineOf("# T\n\n### a\n\n## b `c`\n\n### d\n\n#### e", "T");
    assert.deepEqual(sections, [
      { id: "a", title: "a", inside: [] },
      { id: "b-c", title: "b c", inside: [{ id: "d", title: "d" }] },
    ]);
  });

  test("keeps smaller headings apart when no section comes before them", () => {
    const { sections } = outlineOf("### a\n\n### b\n\n## c\n\n### d", "T");
    assert.deepEqual(sections, [
      { id: "a", title: "a", inside: [] },
      { id: "b", title: "b", inside: [] },
      { id: "c", title: "c", inside: [{ id: "d", title: "d" }] },
    ]);
  });

  test("leaves out a first heading only when it repeats the title", () => {
    const read = (content) => {
      const { repeatsTitle, headingOffset } = outlineOf(content, "T");
      return [repeatsTitle, headingOffset];
    };
    assert.deepEqual(read("# T\n\ntext"), [true, 0]);
    assert.deepEqual(read("# Other\n\ntext"), [false, 1]);
    assert.deepEqual(read("# T\n\n# Other"), [true, 1]);
    assert.deepEqual(read("text\n\n## Part"), [false, 0]);
    assert.deepEqual(read(""), [false, 0]);
  });

  test("finds the headings of your rules, but no comments in code", () => {
    const text = "# One\ntext\n```sh\n# comment\n```\n## Two\n#hashtag\n#";
    const sections = rulesSectionsOf(text);
    assert.deepEqual(
      sections.map(({ title }) => title),
      ["One", "Two"],
    );
    assert.ok(text.slice(sections[1].start).startsWith("## Two"));
  });

  test("closes a code block only with the signs that opened it", () => {
    const blocks = [
      "```sh\n~~~\n# comment\n```",
      "````md\n```\n# comment\n````",
      "~~~\n```\n# comment\n~~~~",
      "```md\n```sh\n# comment\n```",
      "```one line```",
    ];
    for (const block of blocks) {
      const titles = rulesSectionsOf(`# One\n${block}\n## Two`).map(({ title }) => title);
      assert.deepEqual(titles, ["One", "Two"], block);
    }
  });
});
