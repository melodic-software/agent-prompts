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
});
