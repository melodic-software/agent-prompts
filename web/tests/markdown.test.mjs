import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildDocsByPath,
  normalizePosixPath,
  renderMarkdownHtml,
  slugifyHeading,
} from "../src/domain/markdown.ts";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(testDir, "../src/generated/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

describe("markdown heading anchors and cross-doc links", () => {
  test("slugifyHeading produces deterministic GitHub-style slugs and deduplicates duplicates", () => {
    assert.equal(slugifyHeading("Usage and Framing"), "usage-and-framing");
    assert.equal(slugifyHeading("1. Give every agent a name"), "1-give-every-agent-a-name");
    assert.equal(slugifyHeading("`DELIVERY_MODE` & **Options**"), "deliverymode--options");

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
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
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
    const docsByPath = buildDocsByPath(manifest);

    const rootDoc = manifest.rulesDocs.find((d) => d.id === "prompts/ROOT.md");
    assert.ok(rootDoc);
    const rootHtml = renderMarkdownHtml(rootDoc.content, {
      docsByPath,
      currentDocPath: rootDoc.path,
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(
      rootHtml,
      /data-open-doc="rules:prompts\/references\/verification-and-quality\.md"/,
    );
    assert.match(rootHtml, /data-open-doc="vocabulary:__index__"/);

    const vocabIndexHtml = renderMarkdownHtml(manifest.vocabularyIndex.content, {
      docsByPath,
      currentDocPath: manifest.vocabularyIndex.path,
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:domain:design"/);
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:domain:games"/);
    assert.match(vocabIndexHtml, /data-open-doc="vocabulary:domain:audio"/);

    const designDomain = manifest.vocabDomains.find((d) => d.slug === "design");
    assert.ok(designDomain);
    const designHtml = renderMarkdownHtml(designDomain.content, {
      docsByPath,
      currentDocPath: designDomain.path,
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(designHtml, /data-open-doc="vocabulary:typography"/);

    const audioDomain = manifest.vocabDomains.find((d) => d.slug === "audio");
    assert.ok(audioDomain);
    const audioHtml = renderMarkdownHtml(audioDomain.content, {
      docsByPath,
      currentDocPath: audioDomain.path,
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(audioHtml, /data-open-doc="vocabulary:audio-dsp"/);

    const guide = manifest.guides[0];
    assert.ok(guide);
    const guideHtml = renderMarkdownHtml(guide.content, {
      docsByPath,
      currentDocPath: guide.path,
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(guideHtml, /data-open-doc="vocabulary:__index__"/);
    assert.match(
      guideHtml,
      /href="https:\/\/github\.com\/owner\/repo\/blob\/main\/tasks\/reframe-problem-vocabulary\/README\.md"/,
    );
  });

  test("preserves optional #anchor hash on cross-doc .md links", () => {
    const docsByPath = buildDocsByPath(manifest);
    const html = renderMarkdownHtml("See [Presets](vocabulary/README.md#presets).", {
      docsByPath,
      currentDocPath: "prompts/ROOT.md",
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(html, /data-open-doc="vocabulary:__index__"/);
    assert.match(html, /data-open-hash="presets"/);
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
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(html, /<pre><code class="language-bash">echo ok<\/code><\/pre>/);
    assert.match(html, /<pre><code class="language-ts">const x = 1;<\/code><\/pre>/);
    assert.match(html, /<pre><code>plain<\/code><\/pre>/);
  });

  test("avoids double-escaping & in links/hashes and protects link tags from emphasis and nested autolinks", () => {
    const docsByPath = buildDocsByPath(manifest);
    const md = [
      "- [Query](https://example.com?a=1&b=2)",
      "- [Local hash](#x&y)",
      "- [Cross doc](vocabulary/README.md#a&b)",
      "- [Fallback doc](missing.md#c&d)",
      "- [**Bold** link](https://example.com/a**b**c/d*e*f)",
      "- Bare starred URL: https://example.com/foo**bar**baz",
      "- [See (https://a.com)](https://b.com)",
    ].join("\n");

    const html = renderMarkdownHtml(md, {
      docsByPath,
      currentDocPath: "prompts/ROOT.md",
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });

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
