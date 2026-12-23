import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildPaginationWindow,
  filterAndSortPrompts,
  filterRulesDocs,
  paginateItems,
} from "../src/domain/filter.ts";
import { formatInlineCodeHtml, renderMarkdownHtml } from "../src/domain/markdown.ts";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(testDir, "../src/generated/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

describe("markdown rendering", () => {
  test("escapes HTML tags and blocks javascript: URLs", () => {
    const html = renderMarkdownHtml(
      "<script>alert(1)</script> [bad](javascript:alert(1)) [ok](https://example.com)",
      manifest.rulesDocs,
      "https://github.com/owner/repo/blob/main",
    );

    assert.doesNotMatch(html, /<script>/);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(html, /href="javascript:/);
    assert.match(html, /href="https:\/\/example\.com"/);
  });

  test("renders tables inside scrollable wrapper and converts relative .md links to doc buttons", () => {
    const rootDoc = manifest.rulesDocs.find((d) => d.id === "prompts/ROOT.md");
    assert.ok(rootDoc);
    const html = renderMarkdownHtml(
      rootDoc.content,
      manifest.rulesDocs,
      "https://github.com/owner/repo/blob/main",
    );

    assert.match(html, /<div class="md-table-wrap"><table>/);
    assert.match(html, /data-open-doc="rules:prompts\/references\/verification-and-quality\.md"/);
  });

  test("ends a paragraph at a rule, bullet list, or numbered list", () => {
    const html = renderMarkdownHtml("one\n***\ntwo\n- a\n* b\nthree\n1. c\n2. d", [], "");
    assert.equal(
      html,
      "<p>one</p>\n<hr />\n<p>two</p>\n<ul><li>a</li><li>b</li></ul>\n<p>three</p>\n<ol><li>c</li><li>d</li></ol>",
    );
  });

  test("formats inline backticks safely without allowing raw HTML", () => {
    const html = formatInlineCodeHtml("Paste into `## Overrides` <img src=x>");
    assert.match(html, /<code class="inline-code">## Overrides<\/code>/);
    assert.doesNotMatch(html, /<img/);
  });
});

describe("catalog filtering and pagination", () => {
  test("uses all-word matching and hides deprecated items unless toggled", () => {
    const withDeprecated = [
      ...manifest.prompts,
      {
        ...manifest.prompts[0],
        slug: "old-item",
        title: "Old deprecated item",
        status: "deprecated",
      },
    ];

    const activeOnly = filterAndSortPrompts({
      prompts: withDeprecated,
      search: "",
      category: "All",
      sort: "pinned",
      showDeprecated: false,
      pinned: new Set(["ablate-agent-text"]),
    });
    assert.ok(!activeOnly.some((p) => p.slug === "old-item"));

    const multiWord = filterAndSortPrompts({
      prompts: withDeprecated,
      search: "ablate replicates",
      category: "All",
      sort: "az",
      showDeprecated: false,
      pinned: new Set(),
    });
    assert.equal(multiWord.length, 1);
    assert.equal(multiWord[0]?.slug, "ablate-agent-text");
  });

  test("rules search matches every word and an empty search keeps all docs", () => {
    assert.deepEqual(filterRulesDocs(manifest.rulesDocs, "  "), manifest.rulesDocs);
    const hits = filterRulesDocs(manifest.rulesDocs, "ROOT  prompts/");
    assert.ok(hits.some((doc) => doc.id === "prompts/ROOT.md"));
    assert.ok(hits.length < manifest.rulesDocs.length);
    assert.deepEqual(filterRulesDocs(manifest.rulesDocs, "root no-such-word"), []);
  });

  test("auto-hides pager when items fit on one page", () => {
    const small = paginateItems([1, 2, 3], 1, 18);
    assert.equal(small.showPager, false);

    const large = paginateItems(
      Array.from({ length: 25 }, (_, idx) => idx),
      2,
      18,
    );
    assert.equal(large.showPager, true);
    assert.equal(large.totalPages, 2);
    assert.equal(large.pageItems.length, 7);
  });

  test("builds windowed ellipsis pagination cleanly when total pages exceed 7", () => {
    assert.deepEqual(buildPaginationWindow(1, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(buildPaginationWindow(2, 10), [1, 2, 3, 4, 5, "ellipsis", 10]);
    assert.deepEqual(buildPaginationWindow(5, 10), [1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    assert.deepEqual(buildPaginationWindow(9, 10), [1, "ellipsis", 6, 7, 8, 9, 10]);
  });
});
