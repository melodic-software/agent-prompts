import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  buildDocsByPath,
  normalizePosixPath,
  renderMarkdownHtml,
  slugifyHeading,
} from "../src/domain/markdown.ts";
import { manifest } from "./support.mjs";

const BLOB_BASE = "https://github.com/owner/repo/blob/main";
const docsByPath = buildDocsByPath(manifest);

function renderDoc(content, currentDocPath) {
  return renderMarkdownHtml(content, {
    docsByPath,
    currentDocPath,
    githubBaseBlobUrl: BLOB_BASE,
  });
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

    const html = renderMarkdownHtml(md, {
      githubBaseBlobUrl: BLOB_BASE,
    });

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
    const html = renderDoc("See [Presets](vocabulary/README.md#presets).", "prompts/ROOT.md");
    assert.match(html, /data-open-doc="vocabulary:__index__"/);
    assert.match(html, /data-open-hash="presets"/);
  });

  test("renders spaced rules and long dash runs that end in text without delay", () => {
    assert.equal(renderDoc(" - * _ \n\n--"), "<hr />\n<p>--</p>");
    const start = performance.now();
    assert.match(renderDoc(`${"- ".repeat(26)}x`), /^<ul><li>(- )+x<\/li><\/ul>$/);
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

    const html = renderMarkdownHtml(md, {
      githubBaseBlobUrl: BLOB_BASE,
    });
    assert.match(html, /<pre><code class="language-bash">echo ok<\/code><\/pre>/);
    assert.match(html, /<pre><code class="language-ts">const x = 1;<\/code><\/pre>/);
    assert.match(html, /<pre><code>plain<\/code><\/pre>/);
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
