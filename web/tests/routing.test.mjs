import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  compareLabels,
  filterAndSortPrompts,
  foldSearchText,
  matchesSearchTerms,
  parseSearchTerms,
} from "../src/domain/filter.ts";
import { renderMarkdownHtml } from "../src/domain/markdown.ts";
import {
  buildShareUrl,
  defaultPagesBaseUrl,
  findRuleDocByRoutePath,
  parseHashRoute,
  ruleDocToRoutePath,
  serializeRoute,
  shouldReplaceHistory,
} from "../src/domain/routing.ts";
import { filterAndSortVocabDocs, filterVocabDocs } from "../src/domain/vocabulary.ts";
import { manifest } from "./support.mjs";

const firstPrompt = manifest.prompts[0];
const firstCard = manifest.cards[0];
const secondCard = manifest.cards[1];
const firstFlow = manifest.vocabFlows[0];
const secondFlow = manifest.vocabFlows[1];
const firstDomain = manifest.vocabDomains[0];
const secondDomain = manifest.vocabDomains[1];
const firstPreset = manifest.vocabPresets[0];
const secondPreset = manifest.vocabPresets[1];
const firstGuide = manifest.guides[0];
const firstVocab = manifest.vocabularies[0];
const secondVocab = manifest.vocabularies[1];

function assertFallback(hash, route, noticePattern) {
  const parsed = parseHashRoute(hash, manifest);
  assert.deepEqual(parsed?.route, route);
  assert.equal(parsed?.canonicalized, true);
  assert.match(parsed?.notice ?? "", noticePattern);
}

describe("routing parse and serialize round-trips", () => {
  test("ignores non-route DOM fragments and normalizes empty hashes to prompts-catalog", () => {
    assert.equal(parseHashRoute("#main-content", manifest), null);
    assert.equal(parseHashRoute("#overview", manifest), null);
    assert.equal(parseHashRoute("prompts", manifest), null);

    for (const raw of ["", "#", "#/", "  #/  "]) {
      assert.deepEqual(parseHashRoute(raw, manifest), {
        route: { kind: "prompts-catalog" },
        notice: null,
        canonicalized: false,
      });
    }
  });

  test("round-trips every route kind with query parameters", () => {
    const cases = [
      {
        route: { kind: "prompts-catalog" },
        hash: "#/prompts",
      },
      {
        route: { kind: "cards", stage: "all", sel: [] },
        hash: "#/cards",
      },
      {
        route: { kind: "cards", stage: "2 Design", sel: [firstCard.slug, secondCard.slug] },
        hash: `#/cards?stage=2%20Design&sel=${firstCard.slug},${secondCard.slug}`,
      },
      {
        route: {
          kind: "prompt",
          slug: "__general__",
          sel: [firstVocab.slug, secondVocab.slug],
        },
        hash: `#/prompts/general?sel=${firstVocab.slug},${secondVocab.slug}`,
      },
      {
        route: {
          kind: "prompt",
          slug: firstPrompt.slug,
          sel: [firstVocab.slug],
        },
        hash: `#/prompts/${firstPrompt.slug}?sel=${firstVocab.slug}`,
      },
      {
        route: {
          kind: "rule",
          rulePath: "ROOT.md",
          section: "core-principles",
        },
        hash: "#/rules/ROOT.md?section=core-principles",
      },
      {
        route: {
          kind: "rule",
          rulePath: "references/code-craft.md",
          section: null,
        },
        hash: "#/rules/references/code-craft.md",
      },
      {
        route: {
          kind: "rule",
          rulePath: "adapters/codex.md",
          section: "usage",
        },
        hash: "#/rules/adapters/codex.md?section=usage",
      },
      {
        route: {
          kind: "vocab-flows",
          flowId: null,
          stage: null,
          sel: [],
        },
        hash: "#/vocabulary/flows",
      },
      {
        route: {
          kind: "vocab-flows",
          flowId: firstFlow.id,
          stage: null,
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/flows/${firstFlow.id}?sel=${firstVocab.slug}`,
      },
      {
        route: {
          kind: "vocab-flows",
          flowId: firstFlow.id,
          stage: 3,
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/flows/${firstFlow.id}?stage=3&sel=${firstVocab.slug}`,
      },
      {
        route: {
          kind: "vocab-domains",
          domainSlug: null,
          sel: [],
        },
        hash: "#/vocabulary/domains",
      },
      {
        route: {
          kind: "vocab-domains",
          domainSlug: firstDomain.slug,
          sel: [firstVocab.slug, secondVocab.slug],
        },
        hash: `#/vocabulary/domains/${firstDomain.slug}?sel=${firstVocab.slug},${secondVocab.slug}`,
      },
      {
        route: {
          kind: "vocab-slice",
          domainSlug: firstVocab.domainSlug,
          sliceSlug: firstVocab.slug,
          sel: [secondVocab.slug],
        },
        hash: `#/vocabulary/${firstVocab.domainSlug}/${firstVocab.slug}?sel=${secondVocab.slug}`,
      },
      {
        route: {
          kind: "vocab-lists",
          q: "bezier curve",
          scope: "Web",
          domain: firstDomain.slug,
          family: "",
          universal: false,
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/lists?q=bezier%20curve&scope=Web&domain=${firstDomain.slug}&sel=${firstVocab.slug}`,
      },
      {
        route: {
          kind: "vocab-lists",
          q: "layout",
          scope: "Web",
          domain: firstDomain.slug,
          family: "product-experience",
          universal: true,
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/lists?q=layout&scope=Web&domain=${firstDomain.slug}&family=product-experience&universal=1&sel=${firstVocab.slug}`,
      },
      {
        route: {
          kind: "vocab-presets",
          presetId: firstPreset.id,
          domain: firstDomain.slug,
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/presets?domain=${firstDomain.slug}&preset=${firstPreset.id}&sel=${firstVocab.slug}`,
      },
      {
        route: {
          kind: "guide",
          slug: firstGuide.slug,
          section: "getting-started",
        },
        hash: `#/guides/${firstGuide.slug}?section=getting-started`,
      },
    ];

    for (const item of cases) {
      assert.equal(serializeRoute(item.route), item.hash);
      assert.deepEqual(parseHashRoute(item.hash, manifest), {
        route: item.route,
        notice: null,
        canonicalized: false,
      });
    }
  });

  test("strips prompts/ prefix for rule routes and accepts both stripped and prefixed paths", () => {
    assert.equal(ruleDocToRoutePath("prompts/ROOT.md"), "ROOT.md");
    assert.equal(
      ruleDocToRoutePath("prompts/references/code-craft.md"),
      "references/code-craft.md",
    );
    assert.equal(ruleDocToRoutePath("adapters/codex.md"), "adapters/codex.md");

    const rootFromStripped = findRuleDocByRoutePath(manifest.rulesDocs, "ROOT.md");
    const rootFromPrefixed = findRuleDocByRoutePath(manifest.rulesDocs, "prompts/ROOT.md");
    assert.equal(rootFromStripped?.path, "prompts/ROOT.md");
    assert.equal(rootFromPrefixed?.path, "prompts/ROOT.md");

    const adapterDoc = findRuleDocByRoutePath(manifest.rulesDocs, "adapters/codex.md");
    assert.equal(adapterDoc?.path, "adapters/codex.md");
    assert.equal(findRuleDocByRoutePath(manifest.rulesDocs, "does-not-exist.md"), null);

    const parsedPrefixed = parseHashRoute("#/rules/prompts/references/code-craft.md", manifest);
    assert.deepEqual(parsedPrefixed, {
      route: { kind: "rule", rulePath: "references/code-craft.md", section: null },
      notice: null,
      canonicalized: true,
    });
    assert.equal(
      serializeRoute({ kind: "rule", rulePath: "prompts/ROOT.md", section: null }),
      "#/rules/ROOT.md",
    );
  });

  test("canonicalizes relocated vocabulary slices silently and validates ?sel= via resolveVocabSlugs", () => {
    const otherDomain = manifest.vocabDomains.find((d) => d.slug !== firstVocab.domainSlug);
    assert.ok(otherDomain);

    const relocated = parseHashRoute(
      `#/vocabulary/${otherDomain.slug}/${firstVocab.slug}?sel=card-deckbuilding,unknown-slug,${firstVocab.slug}`,
      manifest,
    );
    assert.deepEqual(relocated, {
      route: {
        kind: "vocab-slice",
        domainSlug: firstVocab.domainSlug,
        sliceSlug: firstVocab.slug,
        sel: ["card-mechanics", firstVocab.slug],
      },
      notice: null,
      canonicalized: true,
    });
  });

  test("never serializes local prompt, local vocab, or custom preset slugs", () => {
    assert.equal(
      serializeRoute({ kind: "prompt", slug: "local-custom-123", sel: [firstVocab.slug] }),
      "#/prompts",
    );
    assert.equal(
      serializeRoute({
        kind: "prompt",
        slug: firstPrompt.slug,
        sel: ["local-vocab-1", firstVocab.slug, firstVocab.slug],
      }),
      `#/prompts/${firstPrompt.slug}?sel=${firstVocab.slug}`,
    );
    assert.equal(
      serializeRoute({
        kind: "vocab-slice",
        domainSlug: "local",
        sliceSlug: "local-vocab-1",
        sel: ["local-vocab-1"],
      }),
      "#/vocabulary/domains",
    );
    assert.equal(
      serializeRoute({
        kind: "vocab-presets",
        presetId: "custom-mine-1",
        domain: "local",
        sel: [],
      }),
      "#/vocabulary/presets",
    );
    assert.equal(
      serializeRoute({
        kind: "vocab-lists",
        q: "",
        scope: "all",
        domain: "all",
        family: "all",
        universal: false,
        sel: [],
      }),
      "#/vocabulary/lists",
    );
    assert.equal(
      serializeRoute({
        kind: "vocab-flows",
        flowId: null,
        stage: 2,
        sel: [],
      }),
      "#/vocabulary/flows",
    );
  });

  test("validates and canonicalizes ?family=, ?universal=, and ?stage= query params", () => {
    for (let s = 0; s <= 5; s++) {
      const hash = `#/vocabulary/flows/${firstFlow.id}?stage=${s}`;
      assert.deepEqual(parseHashRoute(hash, manifest), {
        route: { kind: "vocab-flows", flowId: firstFlow.id, stage: s, sel: [] },
        notice: null,
        canonicalized: false,
      });
    }

    for (const bad of ["-1", "6", "1.5", "abc", ""]) {
      const parsed = parseHashRoute(`#/vocabulary/flows/${firstFlow.id}?stage=${bad}`, manifest);
      assert.deepEqual(parsed, {
        route: { kind: "vocab-flows", flowId: firstFlow.id, stage: null, sel: [] },
        notice: null,
        canonicalized: true,
      });
    }

    assert.deepEqual(parseHashRoute("#/vocabulary/flows?stage=2", manifest), {
      route: { kind: "vocab-flows", flowId: null, stage: null, sel: [] },
      notice: null,
      canonicalized: true,
    });

    assert.deepEqual(
      parseHashRoute("#/vocabulary/lists?family=SOFTWARE-CRAFT&universal=true", manifest),
      {
        route: {
          kind: "vocab-lists",
          q: "",
          scope: "all",
          domain: "all",
          family: "software-craft",
          universal: true,
          sel: [],
        },
        notice: null,
        canonicalized: true,
      },
    );

    assert.deepEqual(
      parseHashRoute("#/vocabulary/lists?family=unknown-family&universal=0", manifest),
      {
        route: {
          kind: "vocab-lists",
          q: "",
          scope: "all",
          domain: "all",
          family: "",
          universal: false,
          sel: [],
        },
        notice: null,
        canonicalized: true,
      },
    );
  });

  test("falls back invalid routes to nearest valid parent with concise notice", () => {
    assertFallback("#/prompts/no-such-prompt", { kind: "prompts-catalog" }, /no-such-prompt/);
    assertFallback(
      "#/rules/missing.md?section=x",
      { kind: "rule", rulePath: "ROOT.md", section: null },
      /missing\.md/,
    );
    assertFallback(
      "#/guides/unknown-guide",
      { kind: "guide", slug: firstGuide.slug, section: null },
      /unknown-guide/,
    );
    assertFallback(
      `#/vocabulary/${firstDomain.slug}/missing-slice`,
      { kind: "vocab-domains", domainSlug: firstDomain.slug, sel: [] },
      /missing-slice/,
    );
    assertFallback(
      "#/vocabulary/flows/no-such-flow",
      { kind: "vocab-flows", flowId: null, stage: null, sel: [] },
      /no-such-flow/,
    );
    assertFallback(
      "#/vocabulary/presets?preset=no-such-preset",
      { kind: "vocab-presets", presetId: null, domain: "all", sel: [] },
      /no-such-preset/,
    );
    assertFallback("#/nonexistent/path", { kind: "prompts-catalog" }, /nonexistent\/path/);
    assertFallback(
      "#/cards/no-such-card",
      { kind: "cards", stage: "all", sel: [] },
      /no-such-card/,
    );
    const singleCard = parseHashRoute(`#/cards/${firstCard.slug}`, manifest);
    assert.deepEqual(singleCard, {
      route: { kind: "cards", stage: "all", sel: [firstCard.slug] },
      notice: null,
      canonicalized: true,
    });
  });

  test("supports extraPromptSlugs when parsing prompt routes", () => {
    const parsed = parseHashRoute("#/prompts/extra-task", manifest, ["extra-task"]);
    assert.deepEqual(parsed, {
      route: { kind: "prompt", slug: "extra-task", sel: [] },
      notice: null,
      canonicalized: false,
    });
  });
});

describe("history replacement policy and share URL builders", () => {
  test("computes defaultPagesBaseUrl and buildShareUrl without hardcoded repo owners", () => {
    assert.equal(
      defaultPagesBaseUrl("ExampleOrg/agent-prompts"),
      "https://exampleorg.github.io/agent-prompts/",
    );
    assert.equal(defaultPagesBaseUrl("exampleorg"), "https://exampleorg.github.io/");
    assert.equal(defaultPagesBaseUrl(""), "/");

    const route = {
      kind: "prompt",
      slug: firstPrompt.slug,
      sel: [firstVocab.slug],
    };
    assert.equal(
      buildShareUrl("https://example.github.io/agent-prompts/?old=1#old", route),
      `https://example.github.io/agent-prompts/#/prompts/${firstPrompt.slug}?sel=${firstVocab.slug}`,
    );
    assert.equal(
      buildShareUrl("https://example.github.io/agent-prompts/", { kind: "prompts-catalog" }),
      "https://example.github.io/agent-prompts/#/prompts",
    );
  });

  test("shouldReplaceHistory replaces for query/filter/sel updates and pushes for navigation", () => {
    const catalog = { kind: "prompts-catalog" };
    const cardsAll = { kind: "cards", stage: "all", sel: [] };
    const cardsAllSel = { kind: "cards", stage: "all", sel: [firstCard.slug] };
    const cardsDesign = { kind: "cards", stage: "2 Design", sel: [] };
    const promptA = { kind: "prompt", slug: firstPrompt.slug, sel: [] };
    const promptASel = { ...promptA, sel: [firstVocab.slug] };
    const promptGeneral = { kind: "prompt", slug: "__general__", sel: [] };
    const promptGeneralAlias = { kind: "prompt", slug: "general", sel: [firstVocab.slug] };
    const ruleRoot = { kind: "rule", rulePath: "ROOT.md", section: null };
    const ruleRootSec = { ...ruleRoot, section: "intro" };
    const ruleOther = { kind: "rule", rulePath: "adapters/codex.md", section: null };
    const guideA = { kind: "guide", slug: firstGuide.slug, section: null };
    const guideASec = { ...guideA, section: "setup" };
    const listsA = {
      kind: "vocab-lists",
      q: "a",
      scope: "all",
      domain: "all",
      family: "",
      universal: false,
      sel: [],
    };
    const listsB = {
      kind: "vocab-lists",
      q: "ab",
      scope: "Web",
      domain: firstDomain.slug,
      family: "product-experience",
      universal: true,
      sel: [firstVocab.slug],
    };
    const presetsA = { kind: "vocab-presets", presetId: null, domain: "all", sel: [] };
    const presetsDom = { ...presetsA, domain: firstDomain.slug, sel: [firstVocab.slug] };
    const presetsFocus = { ...presetsDom, presetId: firstPreset.id };
    const presetsOther = { ...presetsFocus, presetId: secondPreset.id };
    const flowA = { kind: "vocab-flows", flowId: firstFlow.id, stage: null, sel: [] };
    const flowASel = { ...flowA, sel: [firstVocab.slug] };
    const flowAStage1 = { ...flowA, stage: 1 };
    const flowAStage2 = { ...flowA, stage: 2 };
    const flowAStage1Sel = { ...flowAStage1, sel: [firstVocab.slug] };
    const flowB = { kind: "vocab-flows", flowId: secondFlow.id, stage: null, sel: [] };
    const domA = { kind: "vocab-domains", domainSlug: firstDomain.slug, sel: [] };
    const domASel = { ...domA, sel: [firstVocab.slug] };
    const domB = { kind: "vocab-domains", domainSlug: secondDomain.slug, sel: [] };
    const sliceA = {
      kind: "vocab-slice",
      domainSlug: firstVocab.domainSlug,
      sliceSlug: firstVocab.slug,
      sel: [],
    };
    const sliceASel = { ...sliceA, sel: [secondVocab.slug] };
    const sliceB = {
      kind: "vocab-slice",
      domainSlug: secondVocab.domainSlug,
      sliceSlug: secondVocab.slug,
      sel: [],
    };

    assert.equal(shouldReplaceHistory(null, catalog), true);
    assert.equal(shouldReplaceHistory(catalog, cardsAll), false);
    assert.equal(shouldReplaceHistory(cardsAll, cardsAllSel), true);
    assert.equal(shouldReplaceHistory(cardsAll, cardsDesign), false);
    assert.equal(shouldReplaceHistory(catalog, promptA), false);
    assert.equal(shouldReplaceHistory(promptA, promptASel), true);
    assert.equal(shouldReplaceHistory(promptA, promptGeneral), false);
    assert.equal(shouldReplaceHistory(promptGeneral, promptGeneralAlias), true);
    assert.equal(shouldReplaceHistory(ruleRoot, ruleRootSec), false);
    assert.equal(shouldReplaceHistory(ruleRoot, ruleOther), false);
    assert.equal(shouldReplaceHistory(ruleRootSec, ruleRootSec), true);
    assert.equal(shouldReplaceHistory(guideA, guideASec), false);
    assert.equal(shouldReplaceHistory(listsA, listsB), true);
    assert.equal(shouldReplaceHistory(presetsA, presetsDom), true);
    assert.equal(shouldReplaceHistory(presetsDom, presetsFocus), false);
    assert.equal(shouldReplaceHistory(presetsFocus, presetsOther), false);
    assert.equal(shouldReplaceHistory(flowA, flowASel), true);
    assert.equal(shouldReplaceHistory(flowA, flowAStage1), false);
    assert.equal(shouldReplaceHistory(flowAStage1, flowAStage2), false);
    assert.equal(shouldReplaceHistory(flowAStage1, flowAStage1Sel), true);
    assert.equal(shouldReplaceHistory(flowA, flowB), false);
    assert.equal(shouldReplaceHistory(domA, domASel), true);
    assert.equal(shouldReplaceHistory(domA, domB), false);
    assert.equal(shouldReplaceHistory(sliceA, sliceASel), true);
    assert.equal(shouldReplaceHistory(sliceA, sliceB), false);
  });
});

describe("NFKD diacritic-folding search and collator sorting", () => {
  test("foldSearchText folds diacritics so bezier matches Bézier across prompt and vocab filters", () => {
    assert.equal(foldSearchText("Bézier"), "bezier");
    assert.equal(foldSearchText("Naïve Café"), "naive cafe");
    assert.deepEqual(parseSearchTerms("  Bézier  Curves "), ["bezier", "curves"]);
    assert.equal(matchesSearchTerms(["Cubic Bézier spline"], parseSearchTerms("bezier")), true);
    assert.equal(matchesSearchTerms(["Cubic bezier spline"], parseSearchTerms("Bézier")), true);

    const syntheticPrompt = {
      ...firstPrompt,
      slug: "bezier-test-prompt",
      title: "Cubic Bézier Inspector",
      summary: "Inspects naïve splines",
    };
    const promptHits = filterAndSortPrompts({
      prompts: [syntheticPrompt],
      search: "bezier naive",
      category: "All",
      sort: "az",
      showDeprecated: false,
      pinned: new Set(),
    });
    assert.equal(promptHits.length, 1);
    assert.equal(promptHits[0]?.slug, "bezier-test-prompt");

    const syntheticVocab = {
      ...firstVocab,
      slug: "bezier-vocab-test",
      title: "Bézier Motion Curves",
      content: "# Bézier Motion Curves\n\n- **Cubic Bézier**: easing curve",
    };
    assert.equal(filterVocabDocs([syntheticVocab], "bezier").length, 1);
    const richHits = filterAndSortVocabDocs({
      docs: [syntheticVocab],
      query: "bezier",
      domainSlug: "all",
      subGroup: "all",
      scope: "all",
      onlySelected: false,
      selectedIds: new Set(),
      sort: "title",
    });
    assert.equal(richHits.length, 1);
  });

  test("compareLabels sorts with locale-aware numeric sensitivity", () => {
    const labels = ["Stage 10", "stage 2", "Bézier", "Alpha"];
    assert.deepEqual([...labels].sort(compareLabels), ["Alpha", "Bézier", "stage 2", "Stage 10"]);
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

    const defaultHtml = renderMarkdownHtml(md, {
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
    });
    assert.match(defaultHtml, /<h1 id="overview">Overview<\/h1>/);
    assert.match(defaultHtml, /<h2 id="details">Details<\/h2>/);
    assert.match(defaultHtml, /<h5 id="almost-deep">Almost Deep<\/h5>/);
    assert.match(defaultHtml, /<h6 id="deep">Deep<\/h6>/);

    const shiftedHtml = renderMarkdownHtml(md, {
      githubBaseBlobUrl: "https://github.com/owner/repo/blob/main",
      headingOffset: 1,
    });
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
