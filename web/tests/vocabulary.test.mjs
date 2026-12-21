import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildRelatedGraph,
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabInlineSection,
  buildVocabRecommendPrompt,
  buildVocabTermSnippet,
  estimateVocabTokens,
  extractPreviewTerms,
  extractVocabBody,
  extractVocabMetadata,
  filterAndSortVocabDocs,
  filterVocabDocs,
  getAdjacentDomains,
  getRelatedVocabs,
  getSelectionSuggestions,
  getVocabDomainKey,
  parseSlugListInput,
  resolveVocabDocs,
} from "../src/domain/vocabulary.ts";
import { normalizeCustomPreset, normalizeLocalVocab } from "../src/state/storage.ts";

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

  test("extractPreviewTerms extracts leading terms while skipping ## Contents", () => {
    const raw = [
      "# Sample",
      "",
      "## Contents",
      "- [One](#one)",
      "",
      "## One",
      "- Alpha term",
      "* Beta term",
      "- Gamma term",
      "- Delta term",
    ].join("\n");
    assert.deepEqual(extractPreviewTerms(raw, 3), ["Alpha term", "Beta term", "Gamma term"]);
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

  test("buildVocabCompactUrls emits nested raw URLs for repo vocabs and inline fallback for local lists", () => {
    const typography = findVocab("typography");
    const localDoc = {
      id: "local-billing",
      slug: "local-billing",
      title: "Billing Domain",
      path: "",
      domainSlug: "local",
      domain: "Custom",
      cluster: "Custom",
      subGroup: "Local",
      tierOrder: 99,
      scope: ["Local"],
      related: [],
      previewTerms: ["Double-entry posting", "Idempotency key"],
      summary: "Ledger terms",
      headings: ["Ledger"],
      termCount: 2,
      lines: 5,
      bytes: 64,
      updatedAt: "2026-12-20",
      content: "# Billing Domain\n\n## Ledger\n\n- Double-entry posting\n- Idempotency key",
      isLocal: true,
    };

    assert.equal(getVocabDomainKey(typography), "design");
    assert.equal(getVocabDomainKey(localDoc), "local");

    const out = buildVocabCompactUrls(
      [typography, localDoc],
      "https://raw.githubusercontent.com/owner/repo/main/",
    );
    assert.match(
      out,
      /- Vocabulary: https:\/\/raw\.githubusercontent\.com\/owner\/repo\/main\/prompts\/vocabulary\/design\/typography\.md/,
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
      domainSlug: "local",
      domain: "Custom",
      cluster: "Custom",
      subGroup: "Local",
      tierOrder: 99,
      scope: ["Local"],
      related: [],
      previewTerms: ["Nostro account reconciliation"],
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
      ["layout", "typography"],
    );

    const byCluster = filterVocabDocs(allDocs, "", "AI and Agents", new Set());
    assert.equal(byCluster.length, 4);
  });

  test("buildRelatedGraph, getRelatedVocabs, getSelectionSuggestions, and getAdjacentDomains use SSOT links", () => {
    const graph = buildRelatedGraph(manifest.vocabularies);

    assert.ok(graph.get("game-feel")?.has("interactive-audio"));
    assert.ok(graph.get("interactive-audio")?.has("game-feel"));

    const feelRel = getRelatedVocabs("game-feel", manifest.vocabularies, graph);
    assert.ok(feelRel.sameDomain.some((d) => d.domainSlug === "games"));
    assert.ok(feelRel.crossDomain.some((d) => d.domainSlug !== "games"));
    assert.ok(feelRel.sameDomain.every((d) => d.domainSlug === "games"));
    assert.ok(feelRel.crossDomain.every((d) => d.domainSlug !== "games"));

    const suggestions = getSelectionSuggestions(
      new Set(["platformer-mechanics", "pixel-art", "game-feel"]),
      manifest.vocabularies,
      graph,
      5,
    );
    assert.ok(suggestions.length > 0 && suggestions.length <= 5);
    assert.ok(!suggestions.some((d) => d.slug === "platformer-mechanics"));
    assert.ok(suggestions.some((d) => d.slug === "tilemaps" || d.slug === "level-design"));

    const adj = getAdjacentDomains({
      domainSlug: "games",
      domains: manifest.vocabDomains,
      docs: manifest.vocabularies,
      graph,
      limit: 3,
    });
    assert.equal(adj.length, 3);
    assert.ok(adj.every((d) => d.slug !== "games"));
    assert.ok(adj.some((d) => d.slug === "graphics"));
  });

  test("filterAndSortVocabDocs enforces Macro->Micro tier ordering, domain/scope/selected filters, and sort modes", () => {
    const domainOrder = new Map(manifest.vocabDomains.map((d, idx) => [d.slug, idx]));
    const gamesTiered = filterAndSortVocabDocs({
      docs: manifest.vocabularies,
      query: "",
      domainSlug: "games",
      subGroup: "all",
      scope: "all",
      onlySelected: false,
      selectedIds: new Set(),
      sort: "tier",
      domainOrder,
    });
    assert.equal(gamesTiered.length, 33);
    for (let i = 1; i < gamesTiered.length; i++) {
      assert.ok(
        gamesTiered[i].tierOrder >= gamesTiered[i - 1].tierOrder,
        "Macro tiers must always precede Micro tiers",
      );
    }

    const scoped2d = filterAndSortVocabDocs({
      docs: manifest.vocabularies,
      query: "",
      domainSlug: "graphics",
      subGroup: "all",
      scope: "2D",
      onlySelected: false,
      selectedIds: new Set(),
      sort: "title",
      domainOrder,
    });
    assert.ok(scoped2d.length >= 4);
    assert.ok(scoped2d.every((d) => d.scope.includes("2D")));

    const selectedFirst = filterAndSortVocabDocs({
      docs: manifest.vocabularies,
      query: "",
      domainSlug: "all",
      subGroup: "all",
      scope: "all",
      onlySelected: false,
      selectedIds: new Set(["audio-dsp"]),
      sort: "selected",
      domainOrder,
    });
    assert.equal(selectedFirst[0]?.slug, "audio-dsp");
  });

  test("parseSlugListInput parses mixed delimiters, backticks, and paths while reporting unknowns", () => {
    const parsed = parseSlugListInput(
      "`game-design`, prompts/vocabulary/graphics/pixel-art.md\n  tilemaps; game-design, unknown-slice",
      manifest.vocabularies,
    );
    assert.deepEqual(
      parsed.matched.map((d) => d.slug),
      ["game-design", "pixel-art", "tilemaps"],
    );
    assert.deepEqual(parsed.unknown, ["unknown-slice"]);
  });

  test("buildVocabRecommendPrompt targets tasks/select-domain-vocabulary/prompt.md with active domain", () => {
    const autoPrompt = buildVocabRecommendPrompt(
      null,
      "https://raw.githubusercontent.com/owner/repo/main",
    );
    assert.match(autoPrompt, /tasks\/select-domain-vocabulary\/prompt\.md/);
    assert.match(autoPrompt, /DOMAINS: auto/);
    assert.match(autoPrompt, /Import slugs/);

    const scopedPrompt = buildVocabRecommendPrompt(
      "games",
      "https://raw.githubusercontent.com/owner/repo/main",
    );
    assert.match(scopedPrompt, /DOMAINS: games/);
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

  test("parseSlugListInput strips bold markdown markers around slugs", () => {
    const parsed = parseSlugListInput(
      "**layout**, *typography*, `game-feel`",
      manifest.vocabularies,
    );
    assert.deepEqual(
      parsed.matched.map((d) => d.slug),
      ["layout", "typography", "game-feel"],
    );
    assert.deepEqual(parsed.unknown, []);
  });

  test("normalizeLocalVocab and normalizeCustomPreset migrate legacy records safely", () => {
    const legacyDoc = normalizeLocalVocab({
      id: "legacy-craft",
      slug: "legacy-craft",
      title: "Legacy Craft",
      cluster: "My Team",
      content: "# Legacy Craft\n\n## Core\n\n- First hook\n- Second hook\n",
    });
    assert.equal(legacyDoc.domainSlug, "local");
    assert.equal(legacyDoc.domain, "My Team");
    assert.equal(legacyDoc.subGroup, "Local");
    assert.deepEqual(legacyDoc.scope, ["Local"]);
    assert.deepEqual(legacyDoc.related, []);
    assert.deepEqual(legacyDoc.previewTerms, ["First hook", "Second hook"]);
    assert.equal(legacyDoc.termCount, 2);

    const malformedDoc = normalizeLocalVocab({
      slug: "bad-types",
      scope: "not-an-array",
      related: 42,
      previewTerms: null,
      content: "- Safe term\n",
    });
    assert.deepEqual(malformedDoc.scope, ["Local"]);
    assert.deepEqual(malformedDoc.related, []);
    assert.deepEqual(malformedDoc.previewTerms, ["Safe term"]);

    const legacyPreset = normalizeCustomPreset({
      id: "legacy-p",
      name: "Legacy Bundle",
      slugs: ["layout", "", 123, "typography"],
    });
    assert.equal(legacyPreset.domainSlug, null);
    assert.deepEqual(legacyPreset.slugs, ["layout", "typography"]);
    assert.equal(legacyPreset.isCustom, true);
  });
});
