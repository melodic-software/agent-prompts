import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabInlineSection,
  buildVocabTermSnippet,
  estimateVocabTokens,
  extractVocabBody,
  extractVocabMetadata,
  filterVocabDocs,
  resolveVocabDocs,
} from "../src/domain/vocabulary.ts";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(testDir, "../src/generated/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

function findVocab(slug) {
  const found = manifest.vocabularies.find((v) => v.slug === slug);
  assert.ok(found, `Expected vocabulary ${slug} in generated manifest`);
  return found;
}

describe("vocabulary domain helpers", () => {
  test("extractVocabBody strips H1, strips ## Contents, and demotes subheadings", () => {
    const raw = [
      "# Sample Domain",
      "",
      "## Contents",
      "",
      "- [Core](#core)",
      "- [Advanced](#advanced)",
      "",
      "## Core",
      "",
      "- First term",
      "- Second term",
      "",
      "### Details",
      "",
      "- Nested detail",
    ].join("\n");

    const body = extractVocabBody(raw);
    assert.doesNotMatch(body, /^# Sample Domain/m);
    assert.doesNotMatch(body, /Contents/);
    assert.match(body, /^#### Core$/m);
    assert.match(body, /^##### Details$/m);
    assert.match(body, /- First term/);
  });

  test("buildVocabInlineSection wraps 1..N vocabs under ## Domain Vocabulary with one shared framing line", () => {
    assert.equal(buildVocabInlineSection([]), "");

    const typography = findVocab("typography");
    const colorDesign = findVocab("color-design");
    const section = buildVocabInlineSection([typography, colorDesign]);

    assert.match(section, /^## Domain Vocabulary\n\n/);
    assert.match(section, /brownfield/i);
    assert.match(section, /greenfield/i);
    assert.match(section, /### Typography\n\n#### Type Anatomy and Classification/);
    assert.match(section, /### Color Design\n\n#### /);
    assert.equal((section.match(/^## Domain Vocabulary$/gm) ?? []).length, 1);
  });

  test("buildVocabTermSnippet returns clean single or multi-doc Markdown", () => {
    const typography = findVocab("typography");
    const layout = findVocab("layout");

    assert.equal(buildVocabTermSnippet([]), "");
    assert.equal(buildVocabTermSnippet([typography]), typography.content.trim());

    const multi = buildVocabTermSnippet([typography, layout]);
    assert.match(multi, /^## Domain Vocabulary\n\n### Typography/);
    assert.match(multi, /### Layout\n\n#### /);
    assert.doesNotMatch(multi, /brownfield/i);
  });

  test("buildVocabDiagnosticPrompt wraps selected vocabularies with diagnostic evaluation framing", () => {
    const typography = findVocab("typography");
    const out = buildVocabDiagnosticPrompt([typography]);

    assert.match(out, /^Evaluate the target project against the domain vocabulary below\./);
    assert.match(out, /Identify up to three highest-impact improvements/);
    assert.match(out, /## Domain Vocabulary/);
    assert.match(out, /### Typography/);
  });

  test("buildVocabCompactUrls emits raw URLs for repo vocabs and inline fallback for local lists", () => {
    const typography = findVocab("typography");
    const localDoc = {
      id: "local-billing",
      slug: "local-billing",
      title: "Billing Domain",
      path: "",
      cluster: "Custom",
      summary: "Ledger terms",
      headings: ["Ledger"],
      termCount: 2,
      lines: 5,
      bytes: 64,
      updatedAt: "2026-12-20",
      content: "# Billing Domain\n\n## Ledger\n\n- Double-entry posting\n- Idempotency key",
      isLocal: true,
    };

    const out = buildVocabCompactUrls(
      [typography, localDoc],
      "https://raw.githubusercontent.com/owner/repo/main/",
    );
    assert.match(
      out,
      /- Vocabulary: https:\/\/raw\.githubusercontent\.com\/owner\/repo\/main\/prompts\/vocabulary\/typography\.md/,
    );
    assert.match(out, /## Domain Vocabulary \(Local\)/);
    assert.match(out, /### Billing Domain\n\n#### Ledger/);
    assert.match(out, /- Double-entry posting/);
  });

  test("filterVocabDocs searches across title, slug, cluster, headings, and bulleted terms", () => {
    const localDoc = {
      id: "local-custom",
      slug: "local-custom",
      title: "Payments Glossary",
      path: "",
      cluster: "Custom",
      summary: "Settlement concepts",
      headings: ["Clearing"],
      termCount: 1,
      lines: 4,
      bytes: 48,
      updatedAt: "2026-12-20",
      content: "# Payments Glossary\n\n## Clearing\n\n- Nostro account reconciliation",
      isLocal: true,
    };
    const allDocs = [...manifest.vocabularies, localDoc];

    const byBulletTerm = filterVocabDocs(allDocs, "x-height kerning", "All", new Set());
    assert.ok(byBulletTerm.some((d) => d.slug === "typography"));

    const byLocalOnly = filterVocabDocs(allDocs, "nostro", "All", new Set(), true);
    assert.deepEqual(
      byLocalOnly.map((d) => d.slug),
      ["local-custom"],
    );

    const bySelected = filterVocabDocs(allDocs, "", "Selected", new Set(["typography", "layout"]));
    assert.deepEqual(
      bySelected.map((d) => d.slug),
      ["typography", "layout"],
    );

    const byCluster = filterVocabDocs(allDocs, "", "AI and Language Theory", new Set());
    assert.equal(byCluster.length, 6);
  });

  test("estimateVocabTokens, resolveVocabDocs, and extractVocabMetadata behave deterministically", () => {
    const typography = findVocab("typography");
    assert.equal(estimateVocabTokens([]), 0);
    assert.equal(
      estimateVocabTokens([typography]),
      Math.ceil(buildVocabInlineSection([typography]).length / 4),
    );

    const resolved = resolveVocabDocs(manifest.vocabularies, [
      "layout",
      "typography",
      "layout",
      "nonexistent",
    ]);
    assert.deepEqual(
      resolved.map((d) => d.slug),
      ["layout", "typography"],
    );

    const meta = extractVocabMetadata("# Custom\n\n## Core\n\n- Alpha\n- Beta\n");
    assert.deepEqual(meta.headings, ["Core"]);
    assert.equal(meta.termCount, 2);
    assert.ok(meta.bytes > 0);
  });
});
