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

  test("generated manifest covers every 3-hop prompts/vocabulary/<domain>/<slug>.md file, domains, presets, and guides 1:1", () => {
    const vocabRoot = path.join(repoDir, "prompts", "vocabulary");
    const domainDirs = fs
      .readdirSync(vocabRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b));

    assert.equal(domainDirs.length, 9);
    const manifestDomainSlugs = manifest.vocabDomains
      .map((d) => d.slug)
      .sort((a, b) => a.localeCompare(b));
    assert.deepEqual(manifestDomainSlugs, domainDirs);

    const vocabFiles = [];
    for (const domSlug of domainDirs) {
      const domDir = path.join(vocabRoot, domSlug);
      assert.ok(
        fs.existsSync(path.join(domDir, "README.md")),
        `Missing domain sub-index prompts/vocabulary/${domSlug}/README.md`,
      );
      const files = fs
        .readdirSync(domDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith(".md") && d.name !== "README.md")
        .map((d) => `prompts/vocabulary/${domSlug}/${d.name}`);
      vocabFiles.push(...files);
    }
    vocabFiles.sort((a, b) => a.localeCompare(b));

    assert.equal(
      manifest.rulesDocs.filter((doc) => doc.group === "Vocabulary").length,
      0,
      "Vocabulary files must live in manifest.vocabularies, not manifest.rulesDocs",
    );
    assert.equal(manifest.vocabularyIndex?.path, "prompts/vocabulary/README.md");

    const manifestVocabPaths = manifest.vocabularies
      .map((doc) => doc.path)
      .sort((a, b) => a.localeCompare(b));
    assert.equal(vocabFiles.length, 119);
    assert.deepEqual(manifestVocabPaths, vocabFiles);

    const domainSlugSet = new Set(domainDirs);
    const vocabSlugSet = new Set(manifest.vocabularies.map((v) => v.slug));
    assert.equal(
      vocabSlugSet.size,
      manifest.vocabularies.length,
      "Global vocab slugs must be unique",
    );

    for (const vocab of manifest.vocabularies) {
      assert.doesNotMatch(
        vocab.slug,
        /(^|-)and(-|$)|(^|-)or(-|$)/,
        `Vocabulary slug "${vocab.slug}" must stay single-concern (no compound and/or)`,
      );
      assert.ok(domainSlugSet.has(vocab.domainSlug), `Unknown domainSlug on ${vocab.slug}`);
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

    assert.equal(manifest.vocabPresets.length, 19);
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
