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

  test("generated manifest covers every prompts/vocabulary/*.md file 1:1", () => {
    const vocabPaths = fs
      .readdirSync(path.join(repoDir, "prompts", "vocabulary"), { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith(".md"))
      .map((d) => `prompts/vocabulary/${d.name}`)
      .sort((a, b) => a.localeCompare(b));

    const manifestVocabPaths = manifest.rulesDocs
      .filter((doc) => doc.group === "Vocabulary")
      .map((doc) => doc.path)
      .sort((a, b) => a.localeCompare(b));

    assert.ok(vocabPaths.length > 0);
    assert.deepEqual(manifestVocabPaths, vocabPaths);
  });
});
