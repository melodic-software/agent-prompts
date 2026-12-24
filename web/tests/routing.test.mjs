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
const firstFlow = manifest.vocabFlows[0];
const secondFlow = manifest.vocabFlows[1];
const firstDomain = manifest.vocabDomains[0];
const secondDomain = manifest.vocabDomains[1];
const firstPreset = manifest.vocabPresets[0];
const secondPreset = manifest.vocabPresets[1];
const firstGuide = manifest.guides[0];
const firstVocab = manifest.vocabularies[0];
const secondVocab = manifest.vocabularies[1];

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
          sel: [],
        },
        hash: "#/vocabulary/flows",
      },
      {
        route: {
          kind: "vocab-flows",
          flowId: firstFlow.id,
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/flows/${firstFlow.id}?sel=${firstVocab.slug}`,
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
          sel: [firstVocab.slug],
        },
        hash: `#/vocabulary/lists?q=bezier%20curve&scope=Web&domain=${firstDomain.slug}&sel=${firstVocab.slug}`,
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
        sel: [],
      }),
      "#/vocabulary/lists",
    );
  });

  test("falls back invalid routes to nearest valid parent with concise notice", () => {
    const badPrompt = parseHashRoute("#/prompts/no-such-prompt", manifest);
    assert.equal(badPrompt?.route.kind, "prompts-catalog");
    assert.equal(badPrompt?.canonicalized, true);
    assert.match(badPrompt?.notice ?? "", /no-such-prompt/);

    const badRule = parseHashRoute("#/rules/missing.md?section=x", manifest);
    assert.deepEqual(badRule?.route, { kind: "rule", rulePath: "ROOT.md", section: null });
    assert.equal(badRule?.canonicalized, true);
    assert.match(badRule?.notice ?? "", /missing\.md/);

    const badGuide = parseHashRoute("#/guides/unknown-guide", manifest);
    assert.deepEqual(badGuide?.route, { kind: "guide", slug: firstGuide.slug, section: null });
    assert.equal(badGuide?.canonicalized, true);
    assert.match(badGuide?.notice ?? "", /unknown-guide/);

    const badSliceInDomain = parseHashRoute(
      `#/vocabulary/${firstDomain.slug}/missing-slice`,
      manifest,
    );
    assert.deepEqual(badSliceInDomain?.route, {
      kind: "vocab-domains",
      domainSlug: firstDomain.slug,
      sel: [],
    });
    assert.equal(badSliceInDomain?.canonicalized, true);
    assert.match(badSliceInDomain?.notice ?? "", /missing-slice/);

    const badFlow = parseHashRoute("#/vocabulary/flows/no-such-flow", manifest);
    assert.deepEqual(badFlow?.route, { kind: "vocab-flows", flowId: null, sel: [] });
    assert.equal(badFlow?.canonicalized, true);
    assert.match(badFlow?.notice ?? "", /no-such-flow/);

    const badPreset = parseHashRoute("#/vocabulary/presets?preset=no-such-preset", manifest);
    assert.deepEqual(badPreset?.route, {
      kind: "vocab-presets",
      presetId: null,
      domain: "all",
      sel: [],
    });
    assert.equal(badPreset?.canonicalized, true);
    assert.match(badPreset?.notice ?? "", /no-such-preset/);

    const badRoot = parseHashRoute("#/nonexistent/path", manifest);
    assert.deepEqual(badRoot?.route, { kind: "prompts-catalog" });
    assert.equal(badRoot?.canonicalized, true);
    assert.match(badRoot?.notice ?? "", /nonexistent\/path/);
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
    const promptA = { kind: "prompt", slug: firstPrompt.slug, sel: [] };
    const promptASel = { kind: "prompt", slug: firstPrompt.slug, sel: [firstVocab.slug] };
    const promptGeneral = { kind: "prompt", slug: "__general__", sel: [] };
    const promptGeneralAlias = { kind: "prompt", slug: "general", sel: [firstVocab.slug] };
    const ruleRoot = { kind: "rule", rulePath: "ROOT.md", section: null };
    const ruleRootSec = { kind: "rule", rulePath: "ROOT.md", section: "intro" };
    const ruleOther = { kind: "rule", rulePath: "adapters/codex.md", section: null };
    const guideA = { kind: "guide", slug: firstGuide.slug, section: null };
    const guideASec = { kind: "guide", slug: firstGuide.slug, section: "setup" };
    const listsA = { kind: "vocab-lists", q: "a", scope: "all", domain: "all", sel: [] };
    const listsB = {
      kind: "vocab-lists",
      q: "ab",
      scope: "Web",
      domain: firstDomain.slug,
      sel: [firstVocab.slug],
    };
    const presetsA = { kind: "vocab-presets", presetId: null, domain: "all", sel: [] };
    const presetsDom = {
      kind: "vocab-presets",
      presetId: null,
      domain: firstDomain.slug,
      sel: [firstVocab.slug],
    };
    const presetsFocus = {
      kind: "vocab-presets",
      presetId: firstPreset.id,
      domain: firstDomain.slug,
      sel: [firstVocab.slug],
    };
    const presetsOther = {
      kind: "vocab-presets",
      presetId: secondPreset.id,
      domain: firstDomain.slug,
      sel: [firstVocab.slug],
    };
    const flowA = { kind: "vocab-flows", flowId: firstFlow.id, sel: [] };
    const flowASel = { kind: "vocab-flows", flowId: firstFlow.id, sel: [firstVocab.slug] };
    const flowB = { kind: "vocab-flows", flowId: secondFlow.id, sel: [] };
    const domA = { kind: "vocab-domains", domainSlug: firstDomain.slug, sel: [] };
    const domASel = { kind: "vocab-domains", domainSlug: firstDomain.slug, sel: [firstVocab.slug] };
    const domB = { kind: "vocab-domains", domainSlug: secondDomain.slug, sel: [] };
    const sliceA = {
      kind: "vocab-slice",
      domainSlug: firstVocab.domainSlug,
      sliceSlug: firstVocab.slug,
      sel: [],
    };
    const sliceASel = {
      kind: "vocab-slice",
      domainSlug: firstVocab.domainSlug,
      sliceSlug: firstVocab.slug,
      sel: [secondVocab.slug],
    };
    const sliceB = {
      kind: "vocab-slice",
      domainSlug: secondVocab.domainSlug,
      sliceSlug: secondVocab.slug,
      sel: [],
    };

    assert.equal(shouldReplaceHistory(null, catalog), true);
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
