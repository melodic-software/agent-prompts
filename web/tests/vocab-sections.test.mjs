import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { filterAndSortVocabDocs } from "../src/domain/vocabGraph.ts";
import {
  buildOrchestrateBacklogPrompt,
  buildSelectedTermsMarkdown,
  parseVocabSections,
  sortVocabSections,
  splitTermGloss,
} from "../src/domain/vocabSections.ts";
import { findVocab, manifest } from "./support.mjs";

function makeLocalVocab(fields) {
  return {
    id: "local-sample",
    slug: "local-sample",
    title: "Local Sample",
    path: "",
    domainSlug: "local",
    domain: "Custom",
    familySlug: "local",
    cluster: "Custom",
    subGroup: "Local",
    tierOrder: 99,
    scope: ["Local"],
    related: [],
    previewTerms: ["Custom term"],
    summary: "Local summary",
    headings: ["Core"],
    termCount: 1,
    lines: 5,
    bytes: 48,
    updatedAt: "2026-12-20",
    content: "# Local Sample\n\n## Core\n\n- Custom term (local gloss)",
    isLocal: true,
    ...fields,
  };
}

describe("splitTermGloss", () => {
  test("splits trailing parenthetical gloss while preserving plain terms", () => {
    assert.deepEqual(splitTermGloss("X-height"), { lead: "X-height", gloss: "" });
    assert.deepEqual(
      splitTermGloss("Serif sub-classifications (old-style, transitional, Didone, glyphic)"),
      {
        lead: "Serif sub-classifications",
        gloss: "(old-style, transitional, Didone, glyphic)",
      },
    );
    assert.deepEqual(splitTermGloss("Term (nested (inner) gloss)"), {
      lead: "Term",
      gloss: "(nested (inner) gloss)",
    });
    assert.deepEqual(splitTermGloss("Foo (bar) (baz)"), {
      lead: "Foo (bar)",
      gloss: "(baz)",
    });
  });

  test("ignores parens inside backticks, unbalanced parens, and non-gloss parens", () => {
    assert.deepEqual(
      splitTermGloss("Zoom-safe fluid type scaling (anchoring `clamp()` slopes in root units)"),
      {
        lead: "Zoom-safe fluid type scaling",
        gloss: "(anchoring `clamp()` slopes in root units)",
      },
    );
    assert.deepEqual(splitTermGloss("Token rule (accepts literal `(` inside backticks)"), {
      lead: "Token rule",
      gloss: "(accepts literal `(` inside backticks)",
    });
    assert.deepEqual(splitTermGloss("Unbalanced open ((missing close)"), {
      lead: "Unbalanced open ((missing close)",
      gloss: "",
    });
    assert.deepEqual(splitTermGloss("Unbalanced close ) (gloss)"), {
      lead: "Unbalanced close ) (gloss)",
      gloss: "",
    });
    assert.deepEqual(splitTermGloss("Unclosed backtick (gloss `foo)"), {
      lead: "Unclosed backtick (gloss `foo)",
      gloss: "",
    });
    assert.deepEqual(splitTermGloss("clamp(1rem, 2vw, 3rem)"), {
      lead: "clamp(1rem, 2vw, 3rem)",
      gloss: "",
    });
    assert.deepEqual(splitTermGloss("Empty gloss ()"), {
      lead: "Empty gloss ()",
      gloss: "",
    });
    assert.deepEqual(splitTermGloss("(Leading parenthetical only)"), {
      lead: "(Leading parenthetical only)",
      gloss: "",
    });
  });
});

describe("parseVocabSections and sortVocabSections", () => {
  test("parses H2 sections and bullets while ignoring H1 and ## Contents TOC blocks", () => {
    const md = [
      "# Motion Craft",
      "",
      "## Contents",
      "",
      "- [Dynamics](#dynamics)",
      "- [Choreography](#choreography)",
      "",
      "## Dynamics",
      "",
      "- Spring physics (stiffness and damping)",
      "- Velocity continuity",
      "",
      "## Choreography",
      "",
      "- Shared-element transitions (spatial morph)",
      "- Stage 10 pacing",
      "- Stage 2 pacing",
      "",
      "## Empty Section",
      "",
      "## Dynamics",
      "",
      "- Duplicate heading term",
    ].join("\r\n");

    const sections = parseVocabSections(md);
    assert.deepEqual(
      sections.map((s) => s.id),
      ["dynamics", "choreography", "dynamics-1"],
    );
    assert.deepEqual(
      sections[0]?.items.map((i) => ({ id: i.id, lead: i.lead, gloss: i.gloss })),
      [
        { id: "dynamics:0", lead: "Spring physics", gloss: "(stiffness and damping)" },
        { id: "dynamics:1", lead: "Velocity continuity", gloss: "" },
      ],
    );
    assert.equal(sections[2]?.items[0]?.id, "dynamics-1:0");

    const conceptual = sortVocabSections(sections, "conceptual");
    assert.deepEqual(
      conceptual.map((s) => s.id),
      ["dynamics", "choreography", "dynamics-1"],
    );
    assert.deepEqual(
      conceptual[1]?.items.map((i) => i.lead),
      ["Shared-element transitions", "Stage 10 pacing", "Stage 2 pacing"],
    );

    const alpha = sortVocabSections(sections, "alpha");
    assert.deepEqual(
      alpha.map((s) => s.title),
      ["Choreography", "Dynamics", "Dynamics"],
    );
    assert.deepEqual(
      alpha[0]?.items.map((i) => ({ id: i.id, lead: i.lead })),
      [
        { id: "choreography:0", lead: "Shared-element transitions" },
        { id: "choreography:2", lead: "Stage 2 pacing" },
        { id: "choreography:1", lead: "Stage 10 pacing" },
      ],
    );
  });

  test("parses every manifest vocabulary file with matching total term count", () => {
    const typography = findVocab("typography");
    const typoSections = parseVocabSections(typography.content);
    assert.ok(typoSections.length >= 4);
    assert.equal(typoSections[0]?.id, "letterform-anatomy");

    for (const doc of manifest.vocabularies) {
      const parsed = parseVocabSections(doc.content);
      const count = parsed.reduce((sum, s) => sum + s.items.length, 0);
      assert.equal(count, doc.termCount, `Mismatch for ${doc.slug}`);
    }
  });

  test("returns empty array when markdown has mixed prose, extra structures, nested bullets, or no H2 sections", () => {
    const base = "# Title\r\n\r\n## Contents\r\n\r\n1. [A](#a)\r\n\r\n## A\r\n\r\n- One\r\n* Two";
    assert.equal(parseVocabSections(base).length, 1);
    assert.deepEqual(parseVocabSections("# Flat List\n\n- Orphan bullet"), []);
    const extras = [
      "Explanatory paragraph.",
      "| a | b |\n| - | - |",
      "```ts\nconst x = 1;\n```",
      "  continuation line",
      "  - nested bullet",
      "1. numbered",
      "### Subheading",
    ];
    for (const extra of extras) {
      assert.deepEqual(parseVocabSections(`${base}\n${extra}`), [], extra);
    }
  });
});

describe("buildSelectedTermsMarkdown", () => {
  const sampleSections = parseVocabSections(
    [
      "# Typography",
      "",
      "## Anatomy",
      "",
      "- X-height",
      "- Ink traps (corner notches)",
      "",
      "## Scale",
      "",
      "- Measure (45–75 characters)",
      "- Kerning",
    ].join("\n"),
  );

  test("returns empty string when selection is empty or unmatched", () => {
    assert.equal(buildSelectedTermsMarkdown("Typography", sampleSections, new Set()), "");
    assert.equal(
      buildSelectedTermsMarkdown("Typography", sampleSections, new Set(["missing:0"])),
      "",
    );
  });

  test("formats bullets, checklists, termsOnly, and partial section selections", () => {
    const picked = new Set(["anatomy:1", "scale:0"]);

    assert.equal(
      buildSelectedTermsMarkdown("Typography", sampleSections, picked),
      [
        "# Typography",
        "",
        "## Anatomy",
        "",
        "- Ink traps (corner notches)",
        "",
        "## Scale",
        "",
        "- Measure (45–75 characters)",
      ].join("\n"),
    );

    assert.equal(
      buildSelectedTermsMarkdown("Typography", sampleSections, picked, { asChecklist: true }),
      [
        "# Typography",
        "",
        "## Anatomy",
        "",
        "- [ ] Ink traps (corner notches)",
        "",
        "## Scale",
        "",
        "- [ ] Measure (45–75 characters)",
      ].join("\n"),
    );

    assert.equal(
      buildSelectedTermsMarkdown("Typography", sampleSections, picked, { termsOnly: true }),
      ["# Typography", "", "## Anatomy", "", "- Ink traps", "", "## Scale", "", "- Measure"].join(
        "\n",
      ),
    );

    const singleSection = new Set(["scale:1"]);
    assert.equal(
      buildSelectedTermsMarkdown("Typography", sampleSections, singleSection, {
        asChecklist: true,
        termsOnly: true,
      }),
      ["# Typography", "", "## Scale", "", "- [ ] Kerning"].join("\n"),
    );
  });
});

describe("buildOrchestrateBacklogPrompt", () => {
  const rawBase = "https://raw.githubusercontent.com/example-org/example-repo/main/";
  const typography = findVocab("typography");
  const layout = findVocab("layout");
  const localDoc = makeLocalVocab({
    id: "local-brand",
    slug: "local-brand",
    title: "Brand Glossary",
    content: "# Brand Glossary\n\n## Voice\n\n- Crisp cadence (short clauses)",
  });

  test("emits task prompt URL, repo slice URLs, and embedded local docs when no subset is selected", () => {
    const prompt = buildOrchestrateBacklogPrompt({
      docs: [typography, layout, localDoc],
      rawBase,
      trackerMode: "issue-tracker",
      executionMode: "audit-and-plan",
      posture: "align-brownfield",
    });

    assert.match(
      prompt,
      /https:\/\/raw\.githubusercontent\.com\/example-org\/example-repo\/main\/tasks\/execute-vocabulary-backlog\/prompt\.md/,
    );
    assert.match(
      prompt,
      /https:\/\/raw\.githubusercontent\.com\/example-org\/example-repo\/main\/prompts\/vocabulary\/design\/typography\.md/,
    );
    assert.match(
      prompt,
      /https:\/\/raw\.githubusercontent\.com\/example-org\/example-repo\/main\/prompts\/vocabulary\/design\/layout\.md/,
    );
    assert.doesNotMatch(prompt, /local-brand\.md/);
    assert.match(prompt, /## Domain Vocabulary \(Local\)/);
    assert.match(prompt, /### Brand Glossary/);
    assert.doesNotMatch(prompt, /## Selected Section & Term Scope/);
    assert.match(prompt, /Phase 1 — Read-Only Specialist Fan-Out \(zero edits\)/);
    assert.match(prompt, /Phase 2 — Synthesize into Disjoint Work Units \(zero edits\)/);
    assert.match(prompt, /Phase 3 durable backlog/);
    assert.match(prompt, /TRACKER_MODE: `issue-tracker`/);
    assert.match(prompt, /EXECUTION_MODE: `audit-and-plan`/);
    assert.match(prompt, /DESIGN_SYSTEM_POSTURE: `align-brownfield`/);
  });

  test("omits full local fallback and enforces strict scope constraint when selectedMarkdown is provided", () => {
    const prompt = buildOrchestrateBacklogPrompt({
      docs: [typography, localDoc],
      rawBase,
      trackerMode: "chat-checklist",
      executionMode: "audit-and-plan",
      posture: "align-brownfield",
      selectedMarkdown: "# Typography\n\n## Anatomy\n\n- Ink traps (corner notches)",
    });

    assert.doesNotMatch(prompt, /## Domain Vocabulary \(Local\)/);
    assert.doesNotMatch(prompt, /### Brand Glossary/);
    assert.match(prompt, /## Selected Section & Term Scope/);
    assert.match(prompt, /- Ink traps \(corner notches\)/);
    assert.match(prompt, /Audit and remediate ONLY the sections and terms listed under/);
  });

  test("supports every tracker, execution, and posture mode", () => {
    const trackerModes = ["issue-tracker", "local-json", "chat-checklist"];
    const executionModes = ["audit-and-plan", "end-to-end-waves"];
    const postures = ["align-brownfield", "challenge-greenfield"];

    for (const trackerMode of trackerModes) {
      for (const executionMode of executionModes) {
        for (const posture of postures) {
          const out = buildOrchestrateBacklogPrompt({
            docs: [typography],
            rawBase: "https://raw.githubusercontent.com/example-org/example-repo/main",
            trackerMode,
            executionMode,
            posture,
          });
          assert.match(out, new RegExp(`TRACKER_MODE: \`${trackerMode}\``));
          assert.match(out, new RegExp(`EXECUTION_MODE: \`${executionMode}\``));
          assert.match(out, new RegExp(`DESIGN_SYSTEM_POSTURE: \`${posture}\``));
          assert.doesNotMatch(out, /## Selected Section & Term Scope/);
        }
      }
    }

    const jsonPrompt = buildOrchestrateBacklogPrompt({
      docs: [typography],
      rawBase,
      trackerMode: "local-json",
      executionMode: "end-to-end-waves",
      posture: "challenge-greenfield",
    });
    assert.match(jsonPrompt, /backlog\.json/);
    assert.match(jsonPrompt, /execute Phase 3 in waves/i);
    assert.match(jsonPrompt, /greenfield/i);
  });
});

describe("filterAndSortVocabDocs familyFilter and universalOnly", () => {
  const domainOrder = new Map(manifest.vocabDomains.map((d, idx) => [d.slug, idx]));
  const domainFamilyBySlug = new Map(manifest.vocabDomains.map((d) => [d.slug, d.familySlug]));
  const localDoc = makeLocalVocab({
    id: "local-universal",
    slug: "local-universal",
    scope: ["Universal", "Local"],
  });
  const allDocs = [...manifest.vocabularies, localDoc];

  const runFilter = (overrides) =>
    filterAndSortVocabDocs({
      docs: allDocs,
      query: "",
      domainSlug: "all",
      subGroup: "all",
      scope: "all",
      onlySelected: false,
      selectedIds: new Set(),
      sort: "tier",
      domainOrder,
      ...overrides,
    });

  test("filters by familyFilter with or without domainFamilyBySlug", () => {
    const productByDoc = runFilter({ familyFilter: "product-experience" });
    const productByMap = runFilter({ familyFilter: "product-experience", domainFamilyBySlug });

    assert.ok(productByDoc.length > 0);
    assert.deepEqual(
      productByDoc.map((d) => d.slug),
      productByMap.map((d) => d.slug),
    );
    assert.ok(productByDoc.every((d) => d.familySlug === "product-experience"));

    const overriddenMap = new Map([...domainFamilyBySlug, ["design", "creative-media"]]);
    const overridden = runFilter({
      familyFilter: "creative-media",
      domainFamilyBySlug: overriddenMap,
    });
    assert.ok(overridden.some((d) => d.domainSlug === "design"));

    const localOnly = runFilter({ familyFilter: "local" });
    assert.deepEqual(
      localOnly.map((d) => d.slug),
      ["local-universal"],
    );
  });

  test("filters by universalOnly alone and combined with familyFilter", () => {
    const universal = runFilter({ universalOnly: true });
    assert.ok(universal.length > 0);
    assert.ok(universal.every((d) => d.scope.includes("Universal")));

    const productUniversal = runFilter({
      familyFilter: "product-experience",
      universalOnly: true,
      domainFamilyBySlug,
    });
    assert.ok(productUniversal.length > 0);
    assert.ok(productUniversal.length < universal.length);
    assert.ok(
      productUniversal.every(
        (d) => d.familySlug === "product-experience" && d.scope.includes("Universal"),
      ),
    );
  });
});
