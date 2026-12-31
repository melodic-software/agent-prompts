import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  buildSelectedTermsMarkdown,
  parseVocabSections,
  splitTermGloss,
} from "../src/domain/vocabSections.ts";
import { matchesListFilter } from "../src/domain/vocabulary.ts";
import { findVocab, makeLocalVocab, manifest } from "./support.mjs";

describe("splitTermGloss", () => {
  test("splits trailing parenthetical gloss while preserving plain terms", () => {
    assert.deepEqual(splitTermGloss("X-height"), { lead: "X-height", gloss: "" });
    assert.deepEqual(
      splitTermGloss("Serif sub-classifications (old-style, transitional, Didone, glyphic)"),
      { lead: "Serif sub-classifications", gloss: "(old-style, transitional, Didone, glyphic)" },
    );
    assert.deepEqual(splitTermGloss("Term (nested (inner) gloss)"), {
      lead: "Term",
      gloss: "(nested (inner) gloss)",
    });
    assert.deepEqual(splitTermGloss("Foo (bar) (baz)"), { lead: "Foo (bar)", gloss: "(baz)" });
  });

  test("ignores parens inside backticks, unbalanced parens, and non-gloss parens", () => {
    assert.deepEqual(
      splitTermGloss("Zoom-safe fluid type scaling (anchoring `clamp()` slopes in root units)"),
      { lead: "Zoom-safe fluid type scaling", gloss: "(anchoring `clamp()` slopes in root units)" },
    );
    assert.deepEqual(splitTermGloss("Token rule (accepts literal `(` inside backticks)"), {
      lead: "Token rule",
      gloss: "(accepts literal `(` inside backticks)",
    });
    const unchanged = [
      "Unbalanced open ((missing close)",
      "Unbalanced close ) (gloss)",
      "Unclosed backtick (gloss `foo)",
      "clamp(1rem, 2vw, 3rem)",
      "Empty gloss ()",
      "(Leading parenthetical only)",
    ];
    for (const raw of unchanged) {
      assert.deepEqual(splitTermGloss(raw), { lead: raw, gloss: "" }, raw);
    }
  });
});

describe("parseVocabSections", () => {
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
    assert.deepEqual(
      sections[1]?.items.map((i) => i.lead),
      ["Shared-element transitions", "Stage 10 pacing", "Stage 2 pacing"],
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

  test("keeps the heading of every section that has a chosen term", () => {
    assert.equal(
      buildSelectedTermsMarkdown("Typography", sampleSections, new Set(["anatomy:1", "scale:0"])),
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
  });
});

test("parseVocabSections keeps ids unique when a heading matches a numbered duplicate", () => {
  const idsFor = (titles) =>
    parseVocabSections(titles.map((title) => `## ${title}\n\n- Term`).join("\n\n")).map(
      (section) => section.id,
    );
  assert.deepEqual(idsFor(["Foo", "Foo", "Foo 1"]), ["foo", "foo-1", "foo-1-1"]);
  assert.deepEqual(idsFor(["Foo 1", "Foo", "Foo", "Foo"]), ["foo-1", "foo", "foo-2", "foo-3"]);
});

test("an address with filters shows the lists that fit all of them, own ones too", () => {
  const own = makeLocalVocab({ slug: "local-universal", scope: ["Universal", "Local"] });
  const docs = [...manifest.vocabularies, own];
  const shown = (filter) => docs.filter((doc) => matchesListFilter(doc, filter));
  assert.equal(shown({}).length, docs.length);
  const family = shown({ family: "product-experience" });
  assert.ok(family.length > 0 && family.every((doc) => doc.familySlug === "product-experience"));
  const universal = shown({ universal: true });
  assert.ok(universal.includes(own));
  const both = shown({ family: "product-experience", universal: true });
  assert.ok(both.length > 0 && both.length < universal.length);
  assert.ok(both.every((doc) => family.includes(doc) && universal.includes(doc)));
  const web = shown({ domain: "design", scope: "Web" });
  assert.ok(web.length > 0);
  assert.ok(web.every((doc) => doc.domainSlug === "design" && doc.scope.includes("Web")));
});
