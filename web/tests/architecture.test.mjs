import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(testDir, "..");
const repoDir = path.resolve(webDir, "..");
const srcDir = path.join(webDir, "src");
const manifest = JSON.parse(
  fs.readFileSync(path.join(srcDir, "generated", "manifest.json"), "utf8"),
);

function walkFiles(dir, exts) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "generated") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function parseFlowDocInventory(flowsMd) {
  const names = [];
  const modifierCounts = new Map();
  let current = null;
  for (const rawLine of flowsMd.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      const heading = line.slice(3).trim();
      current = heading.toLowerCase() === "contents" ? null : heading;
      if (current) {
        names.push(current);
        modifierCounts.set(current, 0);
      }
      continue;
    }
    if (current && line.startsWith("- **Modifier")) {
      modifierCounts.set(current, (modifierCounts.get(current) ?? 0) + 1);
    }
  }
  return { names, modifierCounts };
}

describe("web architecture invariants", () => {
  test("keeps web/src free of org, day-job, stack, and external CDN literals", () => {
    const forbidden = [
      "melodic-software",
      "day job",
      "dayjob",
      "blazor",
      "azure",
      "tailwindcss.min.js",
      "unpkg.com",
      "cdn.jsdelivr.net",
    ];
    const files = walkFiles(srcDir, [".ts", ".tsx", ".css"]);
    assert.ok(files.length > 0);
    for (const file of files) {
      const lower = fs.readFileSync(file, "utf8").toLowerCase();
      for (const literal of forbidden) {
        assert.ok(
          !lower.includes(literal),
          `${path.relative(repoDir, file)} must not contain "${literal}"`,
        );
      }
    }
  });

  test("keeps domain modules pure (no DOM, React, or browser globals)", () => {
    const domainFiles = walkFiles(path.join(srcDir, "domain"), [".ts"]);
    assert.ok(domainFiles.length >= 4);
    for (const file of domainFiles) {
      const text = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(text, /\b(window|document|localStorage|navigator)\.[a-zA-Z_$]/);
      assert.doesNotMatch(text, /from\s+["']react["']/);
    }
  });

  test("caps every TypeScript source module under 450 lines and CSS under 700 lines", () => {
    const tsFiles = walkFiles(srcDir, [".ts", ".tsx"]);
    for (const file of tsFiles) {
      const lineCount = fs.readFileSync(file, "utf8").split("\n").length;
      assert.ok(
        lineCount <= 450,
        `${path.relative(repoDir, file)} has ${lineCount} lines (cap 450)`,
      );
    }
    const cssFiles = walkFiles(srcDir, [".css"]);
    for (const file of cssFiles) {
      const lineCount = fs.readFileSync(file, "utf8").split("\n").length;
      assert.ok(
        lineCount <= 700,
        `${path.relative(repoDir, file)} has ${lineCount} lines (cap 700)`,
      );
    }
  });

  test("generated manifest covers every tasks/<slug> directory 1:1", () => {
    const taskDirs = fs
      .readdirSync(path.join(repoDir, "tasks"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b));
    const manifestTaskSlugs = manifest.prompts
      .filter((p) => p.kind === "task")
      .map((p) => p.slug)
      .sort((a, b) => a.localeCompare(b));

    assert.deepEqual(manifestTaskSlugs, taskDirs);
  });

  test("generated manifest covers every adapters/<slug>.md file 1:1", () => {
    const adapterSlugs = fs
      .readdirSync(path.join(repoDir, "adapters"), { withFileTypes: true })
      .filter(
        (d) =>
          d.isFile() &&
          d.name.endsWith(".md") &&
          d.name !== "README.md" &&
          d.name !== "_template.md",
      )
      .map((d) => d.name.slice(0, -3))
      .sort((a, b) => a.localeCompare(b));

    assert.deepEqual(
      Object.keys(manifest.adapters).sort((a, b) => a.localeCompare(b)),
      adapterSlugs,
    );
    assert.ok(adapterSlugs.includes("codex"));
    assert.ok(adapterSlugs.includes("gemini"));

    const adapterRules = manifest.rulesDocs
      .filter((doc) => doc.group === "Adapters")
      .map((doc) => ({ path: doc.path, bindAction: doc.bindAction }))
      .sort((a, b) => a.path.localeCompare(b.path));

    assert.deepEqual(
      adapterRules,
      adapterSlugs
        .map((slug) => ({
          path: `adapters/${slug}.md`,
          bindAction: {
            type: "use-adapter",
            slug,
            label: `Use ${slug} adapter`,
          },
        }))
        .sort((a, b) => a.path.localeCompare(b.path)),
    );
  });

  const CANONICAL_FAMILIES = new Set([
    "product-experience",
    "software-craft",
    "platform-infrastructure",
    "creative-media",
  ]);

  function assertVocabEntryInvariants(vocab, domainSlugSet, vocabSlugSet) {
    assert.doesNotMatch(
      vocab.slug,
      /(^|-)and(-|$)|(^|-)or(-|$)/,
      `Vocabulary slug "${vocab.slug}" must stay single-concern (no compound and/or)`,
    );
    assert.ok(domainSlugSet.has(vocab.domainSlug), `Unknown domainSlug on ${vocab.slug}`);
    assert.ok(
      CANONICAL_FAMILIES.has(vocab.familySlug),
      `Vocabulary "${vocab.slug}" must carry a canonical familySlug`,
    );
    assert.ok(vocab.subGroup.length > 0, `${vocab.slug} must have a subGroup`);
    assert.ok(vocab.tierOrder >= 0, `${vocab.slug} must have a non-negative tierOrder`);
    assert.ok(vocab.scope.length > 0, `${vocab.slug} must have at least one scope`);
    assert.ok(vocab.previewTerms.length > 0, `${vocab.slug} must have previewTerms`);
    assert.ok(vocab.termCount > 0, `${vocab.slug} must have parsed terms`);
    for (const rel of vocab.related) {
      assert.ok(
        vocabSlugSet.has(rel),
        `Vocabulary "${vocab.slug}" references unknown related slug "${rel}"`,
      );
    }
  }

  function assertFlowInvariants(flow, vocabSlugSet, expectedModifiers) {
    assert.ok(flow.id.length > 0 && flow.name.length > 0);
    assert.deepEqual(
      flow.stages.map((stage) => stage.order),
      [0, 1, 2, 3, 4, 5],
      `Flow "${flow.name}" must define exact stage orders [0, 1, 2, 3, 4, 5]`,
    );
    assert.equal(
      flow.modifiers.length,
      expectedModifiers,
      `Flow "${flow.name}" modifier count must match flows.md`,
    );
    for (const stage of flow.stages) {
      assert.equal(stage.isPrevis, stage.order === 1);
      assert.ok(stage.slugs.length > 0, `Flow "${flow.name}" Stage ${stage.order} needs slugs`);
      for (const slug of stage.slugs) {
        assert.ok(
          vocabSlugSet.has(slug),
          `Flow "${flow.name}" Stage ${stage.order} references unknown slug "${slug}"`,
        );
      }
    }
    for (const mod of flow.modifiers) {
      assert.ok(mod.stages.length > 0, `Flow "${flow.name}" modifier "${mod.label}" needs stages`);
      for (const slug of mod.slugs) {
        assert.ok(
          vocabSlugSet.has(slug),
          `Flow "${flow.name}" modifier "${mod.label}" references unknown slug "${slug}"`,
        );
      }
    }
  }

  test("generated manifest covers every 3-hop prompts/vocabulary/<domain>/<slug>.md file and domain 1:1", () => {
    const vocabRoot = path.join(repoDir, "prompts", "vocabulary");
    const domainDirs = fs
      .readdirSync(vocabRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b));

    assert.ok(domainDirs.length >= 9, `Expected >= 9 domains, found ${domainDirs.length}`);
    const manifestDomainSlugs = manifest.vocabDomains
      .map((d) => d.slug)
      .sort((a, b) => a.localeCompare(b));
    assert.deepEqual(manifestDomainSlugs, domainDirs);

    for (const domain of manifest.vocabDomains) {
      assert.ok(domain.family.length > 0, `Domain ${domain.slug} must have a family`);
      assert.ok(
        CANONICAL_FAMILIES.has(domain.familySlug),
        `Domain ${domain.slug} has unknown familySlug "${domain.familySlug}"`,
      );
    }

    const vocabFiles = domainDirs
      .flatMap((domSlug) => {
        const domDir = path.join(vocabRoot, domSlug);
        assert.ok(
          fs.existsSync(path.join(domDir, "README.md")),
          `Missing domain sub-index prompts/vocabulary/${domSlug}/README.md`,
        );
        return fs
          .readdirSync(domDir, { withFileTypes: true })
          .filter((d) => d.isFile() && d.name.endsWith(".md") && d.name !== "README.md")
          .map((d) => `prompts/vocabulary/${domSlug}/${d.name}`);
      })
      .sort((a, b) => a.localeCompare(b));

    assert.equal(
      manifest.rulesDocs.filter((doc) => doc.group === "Vocabulary").length,
      0,
      "Vocabulary files must live in manifest.vocabularies, not manifest.rulesDocs",
    );
    assert.equal(manifest.vocabularyIndex?.path, "prompts/vocabulary/README.md");

    const manifestVocabPaths = manifest.vocabularies
      .map((doc) => doc.path)
      .sort((a, b) => a.localeCompare(b));
    assert.ok(vocabFiles.length >= 100, `Expected >= 100 vocab slices, found ${vocabFiles.length}`);
    assert.deepEqual(manifestVocabPaths, vocabFiles);

    const domainSlugSet = new Set(domainDirs);
    const vocabSlugSet = new Set(manifest.vocabularies.map((v) => v.slug));
    assert.equal(
      vocabSlugSet.size,
      manifest.vocabularies.length,
      "Global vocab slugs must be unique",
    );

    for (const vocab of manifest.vocabularies) {
      assertVocabEntryInvariants(vocab, domainSlugSet, vocabSlugSet);
    }
  });

  test("generated manifest covers vocabulary presets, guided flows, and guides 1:1", () => {
    const vocabRoot = path.join(repoDir, "prompts", "vocabulary");
    const domainSlugSet = new Set(manifest.vocabDomains.map((d) => d.slug));
    const vocabSlugSet = new Set(manifest.vocabularies.map((v) => v.slug));

    assert.ok(manifest.vocabPresets.length >= 10, "Expected >= 10 vocabulary presets");
    for (const preset of manifest.vocabPresets) {
      assert.ok(preset.slugs.length > 0, `Preset ${preset.id} must include slugs`);
      if (preset.domainSlug !== null) {
        assert.ok(
          domainSlugSet.has(preset.domainSlug),
          `Preset "${preset.name}" references unknown domainSlug "${preset.domainSlug}"`,
        );
      }
      for (const slug of preset.slugs) {
        assert.ok(
          vocabSlugSet.has(slug),
          `Preset "${preset.name}" references unknown vocabulary slug "${slug}"`,
        );
      }
    }

    const flowsMd = fs.readFileSync(path.join(vocabRoot, "flows.md"), "utf8");
    const { names: docFlowNames, modifierCounts } = parseFlowDocInventory(flowsMd);
    assert.ok(
      docFlowNames.length >= 1,
      "Expected at least one flow heading in prompts/vocabulary/flows.md",
    );
    assert.deepEqual(
      manifest.vocabFlows.map((flow) => flow.name),
      docFlowNames,
      "manifest.vocabFlows names must match every ## heading in prompts/vocabulary/flows.md 1:1",
    );
    for (const flow of manifest.vocabFlows) {
      assertFlowInvariants(flow, vocabSlugSet, modifierCounts.get(flow.name) ?? 0);
    }

    const guideFiles = fs
      .readdirSync(path.join(repoDir, "guides"), { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith(".md") && d.name !== "README.md")
      .map((d) => `guides/${d.name}`)
      .sort((a, b) => a.localeCompare(b));
    const manifestGuidePaths = manifest.guides
      .map((g) => g.path)
      .sort((a, b) => a.localeCompare(b));

    assert.ok(guideFiles.length >= 1, "Expected at least one operator guide under guides/");
    assert.deepEqual(manifestGuidePaths, guideFiles);
  });
});
