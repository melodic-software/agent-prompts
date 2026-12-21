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

  test("generated manifest covers every atomic prompts/vocabulary/*.md file, presets, and guides 1:1", () => {
    const vocabFiles = fs
      .readdirSync(path.join(repoDir, "prompts", "vocabulary"), { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith(".md") && d.name !== "README.md")
      .map((d) => `prompts/vocabulary/${d.name}`)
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
    assert.ok(
      vocabFiles.length >= 84,
      `Expected >= 84 atomic vocab files, got ${vocabFiles.length}`,
    );
    assert.deepEqual(manifestVocabPaths, vocabFiles);

    for (const vocab of manifest.vocabularies) {
      assert.doesNotMatch(
        vocab.slug,
        /(^|-)and(-|$)|(^|-)or(-|$)/,
        `Vocabulary slug "${vocab.slug}" must stay single-concern (no compound and/or)`,
      );
      assert.ok(vocab.termCount > 0, `${vocab.slug} must have parsed terms`);
    }

    assert.equal(manifest.vocabPresets.length, 9);
    const vocabSlugSet = new Set(manifest.vocabularies.map((v) => v.slug));
    for (const preset of manifest.vocabPresets) {
      assert.ok(preset.slugs.length > 0, `Preset ${preset.id} must include slugs`);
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
