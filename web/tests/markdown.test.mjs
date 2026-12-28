import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

import { buildDocsByPath, normalizePosixPath, slugifyHeading } from "../src/domain/markdown.ts";
import { manifest } from "./support.mjs";

const BLOB_BASE = "https://github.com/owner/repo/blob/main";
const docsByPath = buildDocsByPath(manifest);

let server;
let MarkdownView;
let InlineCodeText;

before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    configFile: false,
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  ({ MarkdownView, InlineCodeText } = await server.ssrLoadModule(
    "/src/components/MarkdownContent.tsx",
  ));
});
after(() => server.close());

function renderDoc(content, currentDocPath, headingOffset) {
  return renderToStaticMarkup(
    createElement(MarkdownView, {
      content,
      docsByPath,
      currentDocPath,
      blobBase: BLOB_BASE,
      headingOffset,
    }),
  );
}

describe("markdown heading anchors and cross-doc links", () => {
  test("slugifyHeading produces deterministic GitHub-style slugs and deduplicates duplicates", () => {
    assert.equal(slugifyHeading("Usage and Framing"), "usage-and-framing");
    assert.equal(slugifyHeading("1. Give every agent a name"), "1-give-every-agent-a-name");
    assert.equal(slugifyHeading("`DELIVERY_MODE` & **Options**"), "deliverymode--options");
    assert.equal(slugifyHeading("Keep &amp;lt; as written"), "keep-lt-as-written");
    assert.equal(slugifyHeading("Drop &lt;b&gt;tags&lt;/b&gt; and 1 &lt; 2"), "drop-tags-and-1--2");
    assert.match(renderDoc("## Escape &lt;b&gt; tags"), /<h2 id="escape-ltbgt-tags">/);

    const md = [
      "# Overview",
      "",
      "- [Overview](#overview)",
      "- [Notes](#notes)",
      "- [Second Notes](#notes-1)",
      "",
      "## Notes",
      "",
      "First.",
      "",
      "## Notes",
      "",
      "Second.",
      "",
      "### Notes",
      "",
      "Third.",
    ].join("\n");

    const html = renderDoc(md);

    assert.match(html, /<h1 id="overview">Overview<\/h1>/);
    assert.match(html, /<h2 id="notes">Notes<\/h2>/);
    assert.match(html, /<h2 id="notes-1">Notes<\/h2>/);
    assert.match(html, /<h3 id="notes-2">Notes<\/h3>/);
    assert.match(html, /<a href="#overview" class="md-anchor-link">Overview<\/a>/);
    assert.match(html, /<a href="#notes-1" class="md-anchor-link">Second Notes<\/a>/);
  });

  test("normalizePosixPath resolves same-directory, ./, and ../ relative paths", () => {
    assert.equal(
      normalizePosixPath("prompts/vocabulary/README.md", "typography.md"),
      "prompts/vocabulary/typography.md",
    );
    assert.equal(
      normalizePosixPath("prompts/vocabulary/README.md", "./color-design.md"),
      "prompts/vocabulary/color-design.md",
    );
    assert.equal(
      normalizePosixPath("guides/working-with-ai.md", "../prompts/vocabulary/README.md"),
      "prompts/vocabulary/README.md",
    );
    assert.equal(
      normalizePosixPath("prompts/ROOT.md", "vocabulary/README.md"),
      "prompts/vocabulary/README.md",
    );
  });

  test("resolves subdirectory relative links and cross-tab data-open-doc attributes", () => {
    const rootDoc = manifest.rulesDocs.find((d) => d.id === "prompts/ROOT.md");
    assert.ok(rootDoc);
    const rootHtml = renderDoc(rootDoc.content, rootDoc.path);
    assert.match(
      rootHtml,
      /data-open-doc="rules:prompts\/references\/verification-and-quality\.md"/,
    );

    const vocabIndexHtml = renderDoc(
      manifest.vocabularyIndex.content,
      manifest.vocabularyIndex.path,
    );
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:__flows__"/);
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:domain:design"/);
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:domain:games"/);
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:domain:audio"/);

    const firstFlow = manifest.vocabFlows[0];
    assert.ok(firstFlow);
    const flowIndexHtml = renderDoc(
      `See [${firstFlow.id}.md](${firstFlow.id}.md).`,
      "prompts/vocabulary/flows/README.md",
    );
    assert.match(flowIndexHtml, new RegExp(`data-open-doc="vocabulary:flow:${firstFlow.id}"`));

    const flowFileHtml = renderDoc("Use [typography](../design/typography.md).", firstFlow.path);
    assert.match(flowFileHtml, /data-open-doc="vocabulary:typography"/);

    const designDomain = manifest.vocabDomains.find((d) => d.slug === "design");
    assert.ok(designDomain);
    const designHtml = renderDoc(designDomain.content, designDomain.path);
    assert.match(designHtml, /data-open-doc="vocabulary:typography"/);

    const audioDomain = manifest.vocabDomains.find((d) => d.slug === "audio");
    assert.ok(audioDomain);
    const audioHtml = renderDoc(audioDomain.content, audioDomain.path);
    assert.match(audioHtml, /data-open-doc="vocabulary:audio-dsp"/);

    const guide = manifest.guides[0];
    assert.ok(guide);
    const guideHtml = renderDoc(guide.content, guide.path);
    assert.match(guideHtml, /data-open-doc="vocabulary:__index__"/);
    assert.match(
      guideHtml,
      /href="https:\/\/github\.com\/owner\/repo\/blob\/main\/tasks\/reframe-problem-vocabulary\/README\.md"/,
    );
  });

  test("preserves optional #anchor hash on cross-doc .md links", () => {
    const html = renderDoc("See [**Presets**](vocabulary/README.md#presets).", "prompts/ROOT.md");
    assert.equal(
      html,
      '<div class="md-view"><p>See <button type="button" class="md-rel-link" data-open-doc="vocabulary:__index__" data-open-hash="presets"><strong>Presets</strong></button>.</p></div>',
    );
  });

  test("renders spaced rules and long dash runs that end in text without delay", () => {
    assert.match(renderDoc(" - - - \n\n--"), /<hr\/><p>--<\/p>/);
    assert.match(renderDoc(" - * _ "), /<ul><li><ul><li>_<\/li><\/ul><\/li><\/ul>/);
    const start = performance.now();
    assert.match(renderDoc(`${"- ".repeat(26)}x`), /(<ul><li>){26}x(<\/li><\/ul>){26}/);
    assert.ok(performance.now() - start < 1000);
  });

  test("renders spaced fence info strings without looping and handles bare heading markers", () => {
    const md = [
      "```bash -e",
      "echo ok",
      "```",
      "",
      '```ts title="x"',
      "const x = 1;",
      "```",
      "",
      "```",
      "plain",
      "```",
      "",
      "## ",
    ].join("\n");

    const html = renderDoc(md);
    assert.match(html, /<pre><code class="language-bash">echo ok<\/code><\/pre>/);
    assert.match(html, /<pre><code class="language-ts">const x = 1;<\/code><\/pre>/);
    assert.match(html, /<pre><code>plain<\/code><\/pre>/);
    assert.match(html, /<h2 id="section"><\/h2>/);
  });

  test("avoids double-escaping & in links/hashes and protects link tags from emphasis and nested autolinks", () => {
    const md = [
      "- [Query](https://example.com?a=1&b=2)",
      "- [Local hash](#x&y)",
      "- [Cross doc](vocabulary/README.md#a&b)",
      "- [Fallback doc](missing.md#c&d)",
      "- [**Bold** link](https://example.com/a**b**c/d*e*f)",
      "- Bare starred URL: https://example.com/foo**bar**baz",
      "- [See (https://a.com)](https://b.com)",
    ].join("\n");

    const html = renderDoc(md, "prompts/ROOT.md");

    assert.doesNotMatch(html, /&amp;amp;/);
    assert.match(html, /href="https:\/\/example\.com\?a=1&amp;b=2"/);
    assert.match(html, /href="#x&amp;y"/);
    assert.match(html, /data-open-doc="vocabulary:__index__" data-open-hash="a&amp;b"/);
    assert.match(
      html,
      /href="https:\/\/github\.com\/owner\/repo\/blob\/main\/prompts\/missing\.md#c&amp;d"/,
    );
    assert.match(
      html,
      /<a href="https:\/\/example\.com\/a\*\*b\*\*c\/d\*e\*f" target="_blank" rel="noopener noreferrer"><strong>Bold<\/strong> link<\/a>/,
    );
    assert.match(
      html,
      /<a href="https:\/\/example\.com\/foo\*\*bar\*\*baz" target="_blank" rel="noopener noreferrer">https:\/\/example\.com\/foo\*\*bar\*\*baz<\/a>/,
    );
    assert.match(
      html,
      /<a href="https:\/\/b\.com" target="_blank" rel="noopener noreferrer">See \(https:\/\/a\.com\)<\/a>/,
    );
    assert.doesNotMatch(html, /<a [^>]*>[^<]*<a /);
  });
});

describe("markdown headingOffset rendering", () => {
  test("shifts heading levels by headingOffset clamped to h6 while preserving ids and TOC links", () => {
    const md = [
      "- [Overview](#overview)",
      "- [Deep](#deep)",
      "",
      "# Overview",
      "",
      "## Details",
      "",
      "##### Almost Deep",
      "",
      "###### Deep",
    ].join("\n");

    const defaultHtml = renderDoc(md);
    assert.match(defaultHtml, /<h1 id="overview">Overview<\/h1>/);
    assert.match(defaultHtml, /<h2 id="details">Details<\/h2>/);
    assert.match(defaultHtml, /<h5 id="almost-deep">Almost Deep<\/h5>/);
    assert.match(defaultHtml, /<h6 id="deep">Deep<\/h6>/);

    const shiftedHtml = renderDoc(md, undefined, 1);
    assert.match(shiftedHtml, /<a href="#overview" class="md-anchor-link">Overview<\/a>/);
    assert.match(shiftedHtml, /<a href="#deep" class="md-anchor-link">Deep<\/a>/);
    assert.match(shiftedHtml, /<h2 id="overview">Overview<\/h2>/);
    assert.match(shiftedHtml, /<h3 id="details">Details<\/h3>/);
    assert.match(shiftedHtml, /<h6 id="almost-deep">Almost Deep<\/h6>/);
    assert.match(shiftedHtml, /<h6 id="deep">Deep<\/h6>/);
    assert.doesNotMatch(shiftedHtml, /<h1\b/);
    assert.doesNotMatch(shiftedHtml, /<h7\b/);
  });
});

describe("markdown rendering", () => {
  test("escapes HTML tags and blocks javascript: URLs", () => {
    const html = renderDoc(
      "<script>alert(1)</script> [bad](javascript:alert(1)) [ok](https://example.com)",
    );

    assert.doesNotMatch(html, /<script>/);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(html, /href="javascript:/);
    assert.match(html, /\[bad\]\(javascript:alert\(1\)\)/);
    assert.match(html, /href="https:\/\/example\.com"/);
  });

  test("renders tables inside scrollable wrapper and converts relative .md links to doc buttons", () => {
    const rootDoc = manifest.rulesDocs.find((d) => d.id === "prompts/ROOT.md");
    assert.ok(rootDoc);
    const html = renderDoc(rootDoc.content);

    assert.match(html, /<div class="md-table-wrap"><table>/);
    assert.match(html, /data-open-doc="rules:prompts\/references\/verification-and-quality\.md"/);
  });

  test("ends a paragraph at a rule, bullet list, or numbered list", () => {
    const html = renderDoc("one\n***\ntwo\n- a\n- b\n\nthree\n1. c\n2. d");
    assert.equal(
      html,
      '<div class="md-view"><p>one</p><hr/><p>two</p><ul><li>a</li><li>b</li></ul><p>three</p><ol><li>c</li><li>d</li></ol></div>',
    );
    assert.match(renderDoc("- a\n* b\nthree"), /<ul><li>a<\/li><\/ul><ul><li>b three<\/li><\/ul>/);
  });

  test("formats inline backticks safely without allowing raw HTML", () => {
    const text = "Paste into `## Overrides` <img src=x>";
    const html = renderToStaticMarkup(createElement(InlineCodeText, { text }));
    assert.match(html, /<code class="inline-code">## Overrides<\/code>/);
    assert.doesNotMatch(html, /<img/);
    assert.match(renderDoc(text), /<code>## Overrides<\/code> &lt;img src=x&gt;/);
  });

  test("shows a hint for empty documents", () => {
    assert.equal(
      renderDoc(" \n\t"),
      '<div class="md-view"><p class="field-hint">Empty document.</p></div>',
    );
  });

  test("nests bullet lists inside their parent item", () => {
    const html = renderDoc("- parent\n  - one\n  - two\n- sibling");
    assert.equal(
      html,
      '<div class="md-view"><ul><li>parent<ul><li>one</li><li>two</li></ul></li><li>sibling</li></ul></div>',
    );
  });

  test("continues the ordered list after a nested list and respects its start", () => {
    const html = renderDoc("3. parent\n   1. nested\n4. next");
    assert.equal(
      html,
      '<div class="md-view"><ol start="3"><li>parent<ol><li>nested</li></ol></li><li>next</li></ol></div>',
    );
  });

  test("keeps indented fences inside the list item with literal code", () => {
    const html = renderDoc("1. run\n   ```js\n   if (a < b) {\n     go();\n   }\n   ```\n2. done");
    assert.equal(
      html,
      '<div class="md-view"><ol><li>run<pre><code class="language-js">if (a &lt; b) {\n  go();\n}</code></pre></li><li>done</li></ol></div>',
    );
  });

  test("preserves paragraphs in loose lists", () => {
    const html = renderDoc("- first\n\n  second\n\n- next");
    assert.equal(
      html,
      '<div class="md-view"><ul><li><p>first</p><p>second</p></li><li><p>next</p></li></ul></div>',
    );
  });

  test("resolves relative JSON files to GitHub blob links", () => {
    const html = renderDoc("[Kernel](../kernel.json#sections)", "prompts/cards/example.md");
    assert.equal(
      html,
      `<div class="md-view"><p><a href="${BLOB_BASE}/prompts/kernel.json#sections" target="_blank" rel="noopener noreferrer">Kernel</a></p></div>`,
    );
  });

  test("shows an image as a link with its alternative text", () => {
    assert.match(
      renderDoc("![Architecture **diagram**](https://example.com/arch.png)"),
      /<a href="https:\/\/example.com\/arch.png"[^>]*>Architecture diagram<\/a>/,
    );
  });

  test("leaves unsupported targets as text and linkifies only bare HTTP(S) URLs", () => {
    for (const href of [
      "mailto:a@example.com",
      "ftp://example.com",
      "tel:123",
      "data:text/plain,hi",
      "//example.com",
    ]) {
      const text = `[label](${href})`;
      assert.equal(renderDoc(text), `<div class="md-view"><p>${text}</p></div>`);
    }
    const html = renderDoc("a@example.com www.example.com http://example.com https://example.com");
    assert.match(html, /a@example.com www.example.com <a href="http:\/\/example.com"/);
    assert.match(html, /<a href="https:\/\/example.com"/);
  });
});
