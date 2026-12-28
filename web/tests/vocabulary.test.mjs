import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  parseRootVocabularyReadme,
  parseVocabFlowFile,
  parseVocabFlowIndex,
  parseVocabPresetRow,
  validateVocabFlows,
} from "../scripts/build-manifest.mjs";
import {
  buildFlowStageBrief,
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
  getVocabFamilyKey,
  groupDomainsByFamily,
  LEGACY_VOCAB_SLUG_ALIASES,
  migrateVocabSlugs,
  parseSlugListInput,
  presetMatchesDomain,
  resolveFlowStageSlugs,
  resolveInspectorNavigation,
  resolveVocabDocs,
} from "../src/domain/vocabulary.ts";
import {
  normalizeCustomPreset,
  normalizeLocalVocabs,
  normalizeProfile,
} from "../src/state/storage.ts";
import { findVocab, makeLocalVocab, manifest } from "./support.mjs";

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
    assert.match(section, /### Typography\n\n#### Letterform Anatomy/);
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
    const localDoc = makeLocalVocab({
      id: "local-billing",
      slug: "local-billing",
      title: "Billing Domain",
      previewTerms: ["Double-entry posting", "Idempotency key"],
      summary: "Ledger terms",
      headings: ["Ledger"],
      termCount: 2,
      lines: 5,
      bytes: 64,
      content: "# Billing Domain\n\n## Ledger\n\n- Double-entry posting\n- Idempotency key",
    });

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
    const localDoc = makeLocalVocab({
      id: "local-custom",
      slug: "local-custom",
      title: "Payments Glossary",
      previewTerms: ["Nostro account reconciliation"],
      summary: "Settlement concepts",
      headings: ["Clearing"],
      termCount: 1,
      lines: 4,
      bytes: 48,
      content: "# Payments Glossary\n\n## Clearing\n\n- Nostro account reconciliation",
    });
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

    const aiDomain = manifest.vocabDomains.find((d) => d.slug === "ai");
    assert.ok(aiDomain);
    const byCluster = filterVocabDocs(allDocs, "", aiDomain.title, new Set());
    assert.equal(byCluster.length, aiDomain.vocabCount);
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

  test("getRelatedVocabs lists declared links first, then links from other docs", () => {
    const [a, b, c, d] = manifest.vocabularies
      .slice(0, 4)
      .map((doc) => ({ ...doc, domainSlug: "x", related: [] }));
    const docs = [
      { ...b, related: [a.slug] },
      { ...a, related: [d.slug, "missing", c.slug, d.slug] },
      { ...c, related: [a.slug] },
      d,
    ];
    const { sameDomain } = getRelatedVocabs(a.slug, docs, buildRelatedGraph(docs));
    assert.deepEqual(
      sameDomain.map((doc) => doc.slug),
      [d.slug, c.slug, b.slug],
    );
  });

  test("filterAndSortVocabDocs enforces Macro->Micro tier ordering, domain/scope/selected filters, and sort modes", () => {
    const domainOrder = new Map(manifest.vocabDomains.map((d, idx) => [d.slug, idx]));
    const listVocabs = (options) =>
      filterAndSortVocabDocs({
        docs: manifest.vocabularies,
        query: "",
        domainSlug: "all",
        subGroup: "all",
        scope: "all",
        onlySelected: false,
        selectedIds: new Set(),
        domainOrder,
        ...options,
      });
    const gamesTiered = listVocabs({
      domainSlug: "games",
      sort: "tier",
    });
    const expectedGamesCount = manifest.vocabularies.filter((v) => v.domainSlug === "games").length;
    assert.equal(gamesTiered.length, expectedGamesCount);
    for (let i = 1; i < gamesTiered.length; i++) {
      assert.ok(
        gamesTiered[i].tierOrder >= gamesTiered[i - 1].tierOrder,
        "Macro tiers must always precede Micro tiers",
      );
    }

    const scoped2d = listVocabs({
      domainSlug: "graphics",
      scope: "2D",
      sort: "title",
    });
    assert.ok(scoped2d.length >= 4);
    assert.ok(scoped2d.every((d) => d.scope.includes("2D")));

    const selectedFirst = listVocabs({
      selectedIds: new Set(["audio-dsp"]),
      sort: "selected",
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

  test("normalizeLocalVocabs and normalizeCustomPreset migrate legacy records safely", () => {
    const [legacyDoc] = normalizeLocalVocabs([
      {
        id: "legacy-craft",
        slug: "legacy-craft",
        title: "Legacy Craft",
        cluster: "My Team",
        content: "# Legacy Craft\n\n## Core\n\n- First hook\n- Second hook\n",
      },
    ]);
    assert.equal(legacyDoc.domainSlug, "local");
    assert.equal(legacyDoc.domain, "My Team");
    assert.equal(legacyDoc.subGroup, "Local");
    assert.deepEqual(legacyDoc.scope, ["Local"]);
    assert.deepEqual(legacyDoc.related, []);
    assert.deepEqual(legacyDoc.previewTerms, ["First hook", "Second hook"]);
    assert.equal(legacyDoc.termCount, 2);

    const [malformedDoc] = normalizeLocalVocabs([
      {
        slug: "bad-types",
        scope: "not-an-array",
        related: 42,
        previewTerms: null,
        content: "- Safe term\n",
      },
    ]);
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

  test("migrates legacy card-deckbuilding alias and drops removed slugs in storage and resolvers", () => {
    assert.equal(LEGACY_VOCAB_SLUG_ALIASES["card-deckbuilding"], "card-mechanics");
    const liveSlugs = new Set(manifest.vocabularies.map((v) => v.slug));

    const migrated = migrateVocabSlugs(
      ["card-deckbuilding", "game-genres", "survival-mechanics", "card-mechanics", "layout"],
      liveSlugs,
    );
    assert.deepEqual(migrated, ["card-mechanics", "layout"]);

    const migratedProfile = normalizeProfile({
      defaultVocabs: ["card-deckbuilding", "game-genres", "survival-mechanics", "typography"],
    });
    assert.deepEqual(migratedProfile.defaultVocabs, ["card-mechanics", "typography"]);

    const migratedPreset = normalizeCustomPreset(
      {
        id: "old-game-pack",
        name: "Old Game Pack",
        slugs: ["card-deckbuilding", "game-genres", "survival-mechanics", "unknown-removed"],
      },
      liveSlugs,
    );
    assert.deepEqual(migratedPreset.slugs, ["card-mechanics"]);

    const resolved = resolveVocabDocs(manifest.vocabularies, [
      "card-deckbuilding",
      "game-genres",
      "survival-mechanics",
    ]);
    assert.deepEqual(
      resolved.map((d) => d.slug),
      ["card-mechanics"],
    );

    const imported = parseSlugListInput("card-deckbuilding, layout", manifest.vocabularies);
    assert.deepEqual(
      imported.matched.map((d) => d.slug),
      ["card-mechanics", "layout"],
    );
  });

  test("parses 5-column root Domains, mixed Preset links, and modular flow index/files", () => {
    const sampleRoot = [
      "# Domain Vocabulary",
      "",
      "## Domains",
      "",
      "| Domain | Family | Index | Slices | Covers |",
      "| :--- | :--- | :--- | :--- | :--- |",
      "| Visual Design | Product Experience | [design/README.md](design/README.md) | 10 | Typography and color |",
      "| Game Mechanics | Creative Media | [game-mechanics/README.md](game-mechanics/README.md) | 15 | Genre mechanics |",
      "",
      "## Presets",
      "",
      "| Preset | Vocabularies | When to Use |",
      "| :--- | :--- | :--- |",
      "| Mixed Links | [typography](design/typography.md), `card-mechanics` | Mixed link and backtick formats |",
    ].join("\n");

    const parsedRoot = parseRootVocabularyReadme(sampleRoot);
    assert.equal(parsedRoot.domains.length, 2);
    assert.equal(parsedRoot.domains[0]?.family, "Product Experience");
    assert.equal(parsedRoot.domains[0]?.familySlug, "product-experience");
    assert.equal(parsedRoot.domains[1]?.family, "Creative Media");
    assert.equal(parsedRoot.domains[1]?.familySlug, "creative-media");
    assert.deepEqual(parsedRoot.rootPresets[0]?.slugs, ["typography", "card-mechanics"]);

    assert.throws(
      () =>
        parseRootVocabularyReadme(
          [
            "## Domains",
            "| Domain | Index | Slices | Covers |",
            "| :--- | :--- | :--- | :--- |",
            "| Visual Design | [design/README.md](design/README.md) | 10 | Typography |",
          ].join("\n"),
        ),
      /5 columns/,
    );
    assert.throws(
      () =>
        parseRootVocabularyReadme(
          [
            "## Domains",
            "| Domain | Family | Index | Slices | Covers |",
            "| :--- | :--- | :--- | :--- | :--- |",
            "| Visual Design |  | [design/README.md](design/README.md) | 10 | Typography |",
          ].join("\n"),
        ),
      /non-empty Family/,
    );

    const linkPreset = parseVocabPresetRow(
      "| Quick Pack | [layout](design/layout.md), [game-feel](games/game-feel.md) | Sample |",
      "games",
    );
    assert.deepEqual(linkPreset?.slugs, ["layout", "game-feel"]);

    const sampleFlowIndex = [
      "# Guided Flows",
      "",
      "| Archetype | File | When to Use |",
      "| :--- | :--- | :--- |",
      "| Sample Build | [sample-build.md](sample-build.md) | Sample end-to-end build |",
      "| Second Flow | [second-flow.md](second-flow.md) | Another flow |",
    ].join("\n");

    const indexEntries = parseVocabFlowIndex(sampleFlowIndex);
    assert.deepEqual(indexEntries, [
      {
        id: "sample-build",
        name: "Sample Build",
        file: "sample-build.md",
        path: "prompts/vocabulary/flows/sample-build.md",
      },
      {
        id: "second-flow",
        name: "Second Flow",
        file: "second-flow.md",
        path: "prompts/vocabulary/flows/second-flow.md",
      },
    ]);

    assert.throws(
      () =>
        parseVocabFlowIndex(
          [
            "| Archetype | File | When to Use |",
            "| :--- | :--- | :--- |",
            "| Bad Row | sample-build.md | Missing markdown link |",
          ].join("\n"),
        ),
      /Invalid flows index row/,
    );

    assert.throws(
      () =>
        parseVocabFlowIndex(
          [
            "| Archetype | File | When to Use |",
            "| :--- | :--- | :--- |",
            "| Dup One | [sample-build.md](sample-build.md) | First |",
            "| Dup Two | [sample-build.md](sample-build.md) | Second |",
          ].join("\n"),
        ),
      /Duplicate flow entry/,
    );

    const sampleFlowFile = [
      "# Sample Build",
      "",
      "End-to-end sample flow.",
      "",
      "- **Modifier `Extra Visuals` (Stages 1, 2):** [typography](../design/typography.md), `layout`",
      "",
      "| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |",
      "| :--- | :--- | :--- | :--- | :--- |",
      "| 0. Framing | Frame scope | PM, Architect | [product-discovery](../product/product-discovery.md) | Scope locked |",
      "| 1. Pre-Vis Gate | Cheap spike | Designer | [color-design](../design/color-design.md), [layout](../design/layout.md) | Kill or commit |",
    ].join("\n");

    const flow = parseVocabFlowFile(sampleFlowFile, {
      id: "sample-build",
      path: "prompts/vocabulary/flows/sample-build.md",
    });
    assert.equal(flow.id, "sample-build");
    assert.equal(flow.path, "prompts/vocabulary/flows/sample-build.md");
    assert.equal(flow.name, "Sample Build");
    assert.equal(flow.summary, "End-to-end sample flow.");
    assert.equal(flow.modifiers.length, 1);
    assert.deepEqual(flow.modifiers[0]?.stages, [1, 2]);
    assert.deepEqual(flow.modifiers[0]?.slugs, ["typography", "layout"]);
    assert.equal(flow.stages.length, 2);
    assert.equal(flow.stages[0]?.isPrevis, false);
    assert.equal(flow.stages[1]?.isPrevis, true);
    assert.deepEqual(flow.stages[0]?.roles, ["PM", "Architect"]);

    assert.throws(
      () =>
        parseVocabFlowFile("No heading here", {
          id: "sample-build",
          path: "prompts/vocabulary/flows/sample-build.md",
        }),
      /missing an H1/,
    );

    assert.throws(
      () =>
        parseVocabFlowFile(sampleFlowFile, {
          id: "wrong-slug",
          path: "prompts/vocabulary/flows/wrong-slug.md",
        }),
      /does not match slug/,
    );

    validateVocabFlows([flow], manifest.vocabularies);

    const badFolderFlow = parseVocabFlowFile(
      [
        "# Bad Flow",
        "",
        "| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |",
        "| :--- | :--- | :--- | :--- | :--- |",
        "| 0. Framing | Bad folder | PM | [typography](../games/typography.md) | None |",
      ].join("\n"),
      { id: "bad-flow", path: "prompts/vocabulary/flows/bad-flow.md" },
    );
    assert.throws(
      () => validateVocabFlows([badFolderFlow], manifest.vocabularies),
      /actual domain/,
    );

    const missingParentPrefixFlow = parseVocabFlowFile(
      [
        "# Missing Prefix",
        "",
        "| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |",
        "| :--- | :--- | :--- | :--- | :--- |",
        "| 0. Framing | Missing ../ | PM | [typography](design/typography.md) | None |",
      ].join("\n"),
      { id: "missing-prefix", path: "prompts/vocabulary/flows/missing-prefix.md" },
    );
    assert.throws(
      () => validateVocabFlows([missingParentPrefixFlow], manifest.vocabularies),
      /without required "\.\.\/" prefix/,
    );

    const stage1Slugs = resolveFlowStageSlugs(flow, flow.stages[1], new Set(["extra-visuals"]));
    assert.deepEqual(stage1Slugs, ["color-design", "layout", "typography"]);

    const brief = buildFlowStageBrief({
      flowName: flow.name,
      stage: flow.stages[1],
      docs: resolveVocabDocs(manifest.vocabularies, stage1Slugs),
      copyMode: "urls",
      rawBase: "https://raw.githubusercontent.com/owner/repo/main",
    });
    assert.match(brief, /## Sample Build — Stage 1: Pre-Vis Gate/);
    assert.match(brief, /\*\*Exit Gate:\*\* Kill or commit/);
    assert.match(brief, /prompts\/vocabulary\/design\/typography\.md/);
  });

  test("groups domains by macro family, matches presets across domains, and walks filtered inspector context", () => {
    const groups = groupDomainsByFamily(manifest.vocabDomains);
    assert.equal(groups.length, 4);
    assert.deepEqual(
      groups.map((g) => g.familySlug),
      ["product-experience", "software-craft", "platform-infrastructure", "creative-media"],
    );
    const totalFromGroups = groups.reduce((sum, g) => sum + g.totalSlices, 0);
    assert.equal(totalFromGroups, manifest.vocabularies.length);

    const vocabBySlug = new Map(manifest.vocabularies.map((v) => [v.slug, v]));
    const domainBySlug = new Map(manifest.vocabDomains.map((d) => [d.slug, d]));
    const typography = findVocab("typography");
    const gameFeel = findVocab("game-feel");
    const layout = findVocab("layout");
    assert.equal(getVocabFamilyKey(typography), "product-experience");
    assert.equal(getVocabFamilyKey(gameFeel), "creative-media");

    const crossPreset = {
      id: "cross-sample",
      name: "Cross Sample",
      summary: "Spans design and games",
      slugs: ["typography", "game-feel"],
      domainSlug: null,
    };
    assert.equal(presetMatchesDomain(crossPreset, "design", vocabBySlug), true);
    assert.equal(presetMatchesDomain(crossPreset, "games", vocabBySlug), true);
    assert.equal(presetMatchesDomain(crossPreset, "security", vocabBySlug), false);

    const nav = resolveInspectorNavigation({
      doc: layout,
      domain: domainBySlug.get("design") ?? null,
      allVocabs: manifest.vocabularies,
      vocabBySlug,
      inspectContext: {
        sourceLabel: "Web Application · Stage 3",
        slugs: ["typography", "layout", "game-feel"],
      },
    });
    assert.equal(nav.index, 1);
    assert.equal(nav.prevDoc?.slug, "typography");
    assert.equal(nav.nextDoc?.slug, "game-feel");
    assert.equal(nav.sourceLabel, "Web Application · Stage 3");
    assert.equal(nav.backLabel, "Web Application · Stage 3");

    const graph = buildRelatedGraph(manifest.vocabularies);
    const relWithMap = getRelatedVocabs("game-feel", manifest.vocabularies, graph, vocabBySlug);
    assert.ok(relWithMap.sameDomain.length > 0 || relWithMap.crossDomain.length > 0);
  });

  test("resolveInspectorNavigation preserves backLabel for out-of-context slices and derives null-context return view", () => {
    const vocabBySlug = new Map(manifest.vocabularies.map((v) => [v.slug, v]));
    const domainBySlug = new Map(manifest.vocabDomains.map((d) => [d.slug, d]));
    const audioDsp = findVocab("audio-dsp");
    const audioDomain = domainBySlug.get("audio") ?? null;
    const designDomain = domainBySlug.get("design") ?? null;
    const audioDocs = manifest.vocabularies.filter((v) => v.domainSlug === "audio");
    const audioIdx = audioDocs.findIndex((v) => v.slug === "audio-dsp");

    const navigate = (options) =>
      resolveInspectorNavigation({
        doc: audioDsp,
        domain: audioDomain,
        allVocabs: manifest.vocabularies,
        vocabBySlug,
        inspectContext: null,
        activeDomain: null,
        ...options,
      });

    const outOfContext = navigate({
      inspectContext: {
        sourceLabel: "Web Application · Stage 3",
        slugs: ["typography", "layout", "game-feel"],
      },
      vocabMode: "flows",
    });
    assert.equal(outOfContext.backLabel, "Web Application · Stage 3");
    assert.equal(outOfContext.sourceLabel, audioDomain?.title);
    assert.equal(outOfContext.docs.length, audioDocs.length);
    assert.equal(outOfContext.index, audioIdx);
    assert.equal(outOfContext.prevDoc?.slug ?? null, audioDocs[audioIdx - 1]?.slug ?? null);
    assert.equal(outOfContext.nextDoc?.slug ?? null, audioDocs[audioIdx + 1]?.slug ?? null);

    const fromFlows = navigate({
      vocabMode: "flows",
    });
    assert.equal(fromFlows.backLabel, "Guided Flows");
    assert.equal(fromFlows.sourceLabel, audioDomain?.title);

    const fromAll = navigate({
      vocabMode: "all",
    });
    assert.equal(fromAll.backLabel, "All Lists");

    const fromPresets = navigate({
      vocabMode: "presets",
    });
    assert.equal(fromPresets.backLabel, "Presets");

    const fromActiveDomain = navigate({
      vocabMode: "domains",
      activeDomain: designDomain,
    });
    assert.equal(fromActiveDomain.backLabel, designDomain?.title);
    assert.equal(fromActiveDomain.sourceLabel, audioDomain?.title);

    const fromDomainsLanding = navigate({
      vocabMode: "domains",
    });
    assert.equal(fromDomainsLanding.backLabel, "All Domains");
  });
});
