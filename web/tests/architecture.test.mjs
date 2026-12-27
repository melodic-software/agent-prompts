import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import {
  FLOWS_DIRNAME,
  parseVocabFlowIndex,
  RESERVED_VOCAB_DIRS,
} from "../scripts/build-manifest.mjs";
import { ALL_CARD_STAGES } from "../src/domain/cards.ts";
import { LIFECYCLE_STAGE_SPECS } from "../src/domain/lifecycleStages.ts";
import { splitTableRow } from "../src/domain/markdown.ts";
import { CANONICAL_VOCAB_SCOPES } from "../src/domain/vocabGraph.ts";
import { manifest } from "./support.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(testDir, "..");
const repoDir = path.resolve(webDir, "..");
const srcDir = path.join(webDir, "src");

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

function sorted(values) {
  return [...values].sort((a, b) => a.localeCompare(b));
}

function listDirs(dir) {
  return sorted(
    fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name),
  );
}

function listMarkdown(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith(".md") && d.name !== "README.md")
    .map((d) => d.name);
}

function assertLineCap(exts, cap) {
  for (const file of walkFiles(srcDir, exts)) {
    const lineCount = fs.readFileSync(file, "utf8").split("\n").length;
    assert.ok(
      lineCount <= cap,
      `${path.relative(repoDir, file)} has ${lineCount} lines (cap ${cap})`,
    );
  }
}

function parseFlowDirectoryInventory(flowsDir) {
  const indexContent = fs.readFileSync(path.join(flowsDir, "README.md"), "utf8");
  const entries = parseVocabFlowIndex(indexContent);
  const diskFiles = sorted(listMarkdown(flowsDir));
  const names = [];
  const paths = [];
  const modifierCounts = new Map();

  for (const entry of entries) {
    const content = fs.readFileSync(path.join(flowsDir, entry.file), "utf8");
    let heading = "";
    let modifierCount = 0;
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!heading && line.startsWith("# ")) {
        heading = line.slice(2).trim();
      } else if (line.startsWith("- **Modifier")) {
        modifierCount += 1;
      }
    }
    names.push(heading);
    paths.push(entry.path);
    modifierCounts.set(entry.path, modifierCount);
  }

  return { diskFiles, names, paths, modifierCounts };
}

function loadForbiddenLiterals() {
  const repoOwner = typeof manifest.repo === "string" ? manifest.repo.split("/")[0]?.trim() : "";
  const forbidden = [
    ...(repoOwner ? [repoOwner.toLowerCase()] : []),
    "tailwindcss.min.js",
    "unpkg.com",
    "cdn.jsdelivr.net",
  ];
  const denyFile = process.env.CHECK_PROMPTS_DENY_FILE;
  if (!denyFile) return forbidden;
  const extra = fs
    .readFileSync(denyFile, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((term) => term.length > 0 && !term.startsWith("#"))
    .map((term) => term.toLowerCase());
  return [...forbidden, ...extra];
}

describe("web architecture invariants", () => {
  test("keeps web/src free of repository-owner, external CDN, and deny-file literals", () => {
    const forbidden = loadForbiddenLiterals();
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

  test("keeps web/src free of harness-specific slash commands", () => {
    const slashCommandRe = /(?:^|[\s"'`(])\/(clear|compact|reset|model|init)\b/i;
    const files = walkFiles(srcDir, [".ts", ".tsx", ".css"]);
    assert.ok(files.length > 0);
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const match = slashCommandRe.exec(content);
      assert.equal(
        match,
        null,
        `${path.relative(repoDir, file)} must not contain harness slash command "${match?.[0]?.trim()}"`,
      );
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

  test("web/src module graph has zero circular imports", () => {
    const files = walkFiles(srcDir, [".ts", ".tsx"]);
    const fileSet = new Set(files);
    const importRe = /(?:import|export)\s+(?:type\s+)?[\s\S]*?\s+from\s+["'](\.[^"']+)["']/g;
    const adj = new Map();
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      const deps = [];
      for (const [, specifier] of text.matchAll(importRe)) {
        const resolved = path.resolve(path.dirname(file), specifier);
        if (fileSet.has(resolved)) deps.push(resolved);
      }
      adj.set(file, deps);
    }

    const state = new Map();
    const stack = [];
    const cycles = [];

    function visit(node) {
      state.set(node, 1);
      stack.push(node);
      for (const next of adj.get(node) ?? []) {
        const nextState = state.get(next) ?? 0;
        if (nextState === 1) {
          const cycleStart = stack.indexOf(next);
          cycles.push(
            [...stack.slice(cycleStart), next]
              .map((entry) => path.relative(repoDir, entry))
              .join(" -> "),
          );
        } else if (nextState === 0) {
          visit(next);
        }
      }
      stack.pop();
      state.set(node, 2);
    }

    for (const file of files) {
      if ((state.get(file) ?? 0) === 0) visit(file);
    }
    assert.deepEqual(cycles, [], `Circular imports found in web/src:\n${cycles.join("\n")}`);
  });

  test("caps every TypeScript source module under 450 lines and CSS under 700 lines", () => {
    assertLineCap([".ts", ".tsx"], 450);
    assertLineCap([".css"], 700);
  });

  test("rejects catch-all filename suffixes (*Helper, *Util, *Manager, *Data, *Info) in web/src", () => {
    const catchAllSuffix = /(?:helpers?|utils?|managers?|data|info)$/iu;
    const files = walkFiles(srcDir, [".ts", ".tsx", ".js", ".mjs"]);
    assert.ok(files.length > 0);
    const violations = files
      .filter((file) => catchAllSuffix.test(path.basename(file, path.extname(file))))
      .map((file) => path.relative(repoDir, file));
    assert.deepEqual(
      violations,
      [],
      `Avoid catch-all module names (*Helper, *Util, *Manager, *Data, *Info); rename for domain responsibility:\n${violations.join("\n")}`,
    );
  });

  test("bans fixed sleeps (setTimeout/setInterval/sleep/Atomics.wait) in web/tests", () => {
    const sleepPattern = /\b(?:setTimeout|setInterval|sleep|Atomics\.wait)\s*\(/u;
    const allowedZeroFlush = /setTimeout\s*\(\s*resolve\s*,\s*0\s*\)/u;
    const allowedHarnessShim = /\(\.\.\.args\)\s*=>\s*setTimeout\s*\(\.\.\.args\)/u;
    const isDisallowedSleep = (rel, line) =>
      sleepPattern.test(line) &&
      !allowedZeroFlush.test(line) &&
      !(rel === "web/tests/hook-harness.mjs" && allowedHarnessShim.test(line));
    const testFiles = walkFiles(testDir, [".mjs", ".js", ".ts"]);
    assert.ok(testFiles.length >= 1);

    const violations = testFiles.flatMap((file) => {
      const rel = path.relative(repoDir, file);
      return fs
        .readFileSync(file, "utf8")
        .split(/\r?\n/u)
        .flatMap((line, idx) =>
          isDisallowedSleep(rel, line) ? [`${rel}:${idx + 1}: ${line.trim()}`] : [],
        );
    });
    assert.deepEqual(
      violations,
      [],
      `Avoid fixed sleeps in tests; use deterministic hooks, fake timers (t.mock.timers), or event-driven awaits:\n${violations.join("\n")}`,
    );
  });

  test("bans unjustified suppressions and bare TODO/FIXME markers in web/src", () => {
    const files = walkFiles(srcDir, [".ts", ".tsx", ".css"]);
    assert.ok(files.length > 0);
    const lineRules = [
      {
        match: (line) =>
          /\b(?:TODO|FIXME|XXX|HACK)\b/u.test(line) && !/(?:#\d+|https?:\/\/\S+)/u.test(line),
        message: "bare TODO/FIXME/XXX/HACK must link an issue (#123 or URL)",
      },
      {
        match: (line) =>
          /(?:@ts-ignore|@ts-nocheck|\beslint-disable(?:-next-line|-line)?\b)/u.test(line),
        message: "banned suppression; fix the root cause instead",
      },
      {
        match: (line) =>
          /@ts-expect-error\b/u.test(line) &&
          !/@ts-expect-error(?:\s*[-:]\s*|\s+)[a-zA-Z0-9]/u.test(line),
        message: "@ts-expect-error requires an inline justification",
      },
      {
        match: (line) =>
          /\bbiome-ignore\b/u.test(line) && !/\bbiome-ignore\s+\S+\s*:\s*\S+/u.test(line),
        message: "biome-ignore requires '<rule>: <reason>'",
      },
    ];
    const collectFileViolations = (file) => {
      const rel = path.relative(repoDir, file);
      return fs
        .readFileSync(file, "utf8")
        .split(/\r?\n/u)
        .flatMap((line, idx) =>
          lineRules
            .filter((rule) => rule.match(line))
            .map((rule) => `${rel}:${idx + 1}: ${rule.message}`),
        );
    };
    const violations = files.flatMap(collectFileViolations);
    assert.deepEqual(
      violations,
      [],
      `Unjustified suppressions or bare TODO markers in web/src:\n${violations.join("\n")}`,
    );
  });

  test("generated manifest covers every tasks/<slug> directory 1:1", () => {
    const taskDirs = listDirs(path.join(repoDir, "tasks"));
    const manifestTaskSlugs = sorted(
      manifest.prompts.filter((p) => p.kind === "task").map((p) => p.slug),
    );

    assert.deepEqual(manifestTaskSlugs, taskDirs);
  });

  test("generated manifest dates match the last commit that touched each path", () => {
    const task = manifest.prompts.find((p) => p.kind === "task");
    const dated = [
      [`tasks/${task.slug}`, task.updatedAt],
      ...[
        manifest.vocabularyIndex,
        manifest.rulesDocs[0],
        manifest.vocabDomains[0],
        manifest.vocabularies[0],
        manifest.vocabularies.at(-1),
        manifest.guides[0],
      ].map((doc) => [doc.path, doc.updatedAt]),
    ];
    const expected = dated.map(([relPath]) => [
      relPath,
      execFileSync("git", ["-C", repoDir, "log", "-1", "--format=%cs", "--", relPath], {
        encoding: "utf8",
      }).trim(),
    ]);
    assert.deepEqual(dated, expected);
  });

  test("generated manifest covers every adapters/<slug>.md file 1:1", () => {
    const adapterSlugs = sorted(
      listMarkdown(path.join(repoDir, "adapters"))
        .filter((name) => name !== "_template.md")
        .map((name) => name.slice(0, -3)),
    );

    assert.deepEqual(sorted(Object.keys(manifest.adapters)), adapterSlugs);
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

  test("every manifest.rulesDocs bindAction resolves to an existing prompt or adapter", () => {
    const promptSlugs = new Set(manifest.prompts.map((p) => p.slug));
    const adapterSlugs = new Set(Object.keys(manifest.adapters));
    const bound = manifest.rulesDocs.filter((doc) => doc.bindAction !== null);
    assert.ok(bound.length > 0, "Expected manifest.rulesDocs to include bindAction entries");

    for (const doc of bound) {
      const action = doc.bindAction;
      if (action.type === "open-prompt") {
        assert.ok(
          promptSlugs.has(action.slug),
          `RuleDoc "${doc.path}" bindAction open-prompt references missing prompt slug "${action.slug}"`,
        );
      } else if (action.type === "use-adapter") {
        assert.ok(
          adapterSlugs.has(action.slug),
          `RuleDoc "${doc.path}" bindAction use-adapter references missing adapter slug "${action.slug}"`,
        );
      } else {
        assert.fail(`RuleDoc "${doc.path}" has unknown bindAction type "${action.type}"`);
      }
    }

    const cloudOrchestrateDoc = manifest.rulesDocs.find(
      (doc) => doc.path === "prompts/workflows/cloud-orchestrate.md",
    );
    assert.ok(cloudOrchestrateDoc, "Expected cloud-orchestrate.md in manifest.rulesDocs");
  });

  test("closed taxonomies in web domain stay 1:1 with prompts/taxonomy.json", () => {
    assert.deepEqual(ALL_CARD_STAGES, [
      ...taxonomy.cardStages.lifecycle,
      taxonomy.cardStages.anytime,
    ]);
    assert.deepEqual(
      LIFECYCLE_STAGE_SPECS.filter((s) => s.id !== "auto" && s.id !== "custom").map(
        (s) => s.shortLabel,
      ),
      taxonomy.cardStages.lifecycle,
    );
    assert.deepEqual(CANONICAL_VOCAB_SCOPES, taxonomy.vocabScopes);
    const familyLabelBySlug = new Map(taxonomy.vocabFamilies.map((f) => [f.slug, f.label]));
    for (const domain of manifest.vocabDomains) {
      assert.equal(
        domain.family,
        familyLabelBySlug.get(domain.familySlug),
        `Domain ${domain.slug} family label/slug drifted from prompts/taxonomy.json`,
      );
    }
  });

  const CANONICAL_FAMILIES = new Set(taxonomy.vocabFamilies.map((f) => f.slug));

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
    assert.equal(
      flow.path,
      `prompts/vocabulary/${FLOWS_DIRNAME}/${flow.id}.md`,
      `Flow "${flow.name}" must carry its canonical prompts/vocabulary/${FLOWS_DIRNAME}/<slug>.md path`,
    );
    assert.deepEqual(
      flow.stages.map((stage) => stage.order),
      [0, 1, 2, 3, 4, 5],
      `Flow "${flow.name}" must define exact stage orders [0, 1, 2, 3, 4, 5]`,
    );
    assert.equal(
      flow.modifiers.length,
      expectedModifiers,
      `Flow "${flow.name}" modifier count must match ${flow.path}`,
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
    const domainDirs = listDirs(vocabRoot).filter((dir) => !RESERVED_VOCAB_DIRS.has(dir));

    assert.ok(domainDirs.length >= 9, `Expected >= 9 domains, found ${domainDirs.length}`);
    const manifestDomainSlugs = sorted(manifest.vocabDomains.map((d) => d.slug));
    assert.deepEqual(manifestDomainSlugs, domainDirs);
    assert.ok(
      !manifestDomainSlugs.includes(FLOWS_DIRNAME),
      `Reserved "${FLOWS_DIRNAME}" directory must be excluded from manifest.vocabDomains`,
    );

    for (const domain of manifest.vocabDomains) {
      assert.ok(domain.family.length > 0, `Domain ${domain.slug} must have a family`);
      assert.ok(
        CANONICAL_FAMILIES.has(domain.familySlug),
        `Domain ${domain.slug} has unknown familySlug "${domain.familySlug}"`,
      );
    }

    const vocabFiles = sorted(
      domainDirs.flatMap((domSlug) => {
        const domDir = path.join(vocabRoot, domSlug);
        assert.ok(
          fs.existsSync(path.join(domDir, "README.md")),
          `Missing domain sub-index prompts/vocabulary/${domSlug}/README.md`,
        );
        return listMarkdown(domDir).map((name) => `prompts/vocabulary/${domSlug}/${name}`);
      }),
    );

    assert.equal(
      manifest.rulesDocs.filter((doc) => doc.group === "Vocabulary").length,
      0,
      "Vocabulary files must live in manifest.vocabularies, not manifest.rulesDocs",
    );
    assert.equal(manifest.vocabularyIndex?.path, "prompts/vocabulary/README.md");

    const manifestVocabPaths = sorted(manifest.vocabularies.map((doc) => doc.path));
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

    assert.equal(
      fs.existsSync(path.join(vocabRoot, "flows.md")),
      false,
      "Monolithic prompts/vocabulary/flows.md must be removed in favor of prompts/vocabulary/flows/",
    );
    const flowsDir = path.join(vocabRoot, FLOWS_DIRNAME);
    const {
      diskFiles,
      names: docFlowNames,
      paths: docFlowPaths,
      modifierCounts,
    } = parseFlowDirectoryInventory(flowsDir);
    assert.ok(
      diskFiles.length >= 1,
      `Expected at least one flow file under prompts/vocabulary/${FLOWS_DIRNAME}/`,
    );
    assert.deepEqual(
      sorted(docFlowPaths),
      sorted(diskFiles.map((file) => `prompts/vocabulary/${FLOWS_DIRNAME}/${file}`)),
      `prompts/vocabulary/${FLOWS_DIRNAME}/README.md must match prompts/vocabulary/${FLOWS_DIRNAME}/*.md on disk 1:1`,
    );
    assert.deepEqual(
      manifest.vocabFlows.map((flow) => flow.path),
      docFlowPaths,
      `manifest.vocabFlows paths must match prompts/vocabulary/${FLOWS_DIRNAME}/README.md 1:1`,
    );
    assert.deepEqual(
      manifest.vocabFlows.map((flow) => flow.name),
      docFlowNames,
      `manifest.vocabFlows names must match every H1 heading in prompts/vocabulary/${FLOWS_DIRNAME}/*.md 1:1`,
    );
    for (const flow of manifest.vocabFlows) {
      assertFlowInvariants(flow, vocabSlugSet, modifierCounts.get(flow.path) ?? 0);
    }

    const guideFiles = sorted(
      listMarkdown(path.join(repoDir, "guides")).map((name) => `guides/${name}`),
    );
    const manifestGuidePaths = sorted(manifest.guides.map((g) => g.path));

    assert.ok(guideFiles.length >= 1, "Expected at least one operator guide under guides/");
    assert.deepEqual(manifestGuidePaths, guideFiles);
  });

  test("generated manifest covers every prompts/cards/<slug>.md card 1:1 with valid stages and owners", () => {
    const cardsDir = path.join(repoDir, "prompts", "cards");
    const cardFiles = sorted(listMarkdown(cardsDir).map((name) => `prompts/cards/${name}`));
    const manifestCardPaths = sorted(manifest.cards.map((card) => card.path));
    assert.ok(cardFiles.length >= 1, "Expected at least one injectable prompt card");
    assert.deepEqual(manifestCardPaths, cardFiles);

    const rulePaths = new Set(manifest.rulesDocs.map((doc) => doc.path));
    const seenSlugs = new Set();
    for (const card of manifest.cards) {
      assert.ok(!seenSlugs.has(card.slug), `Duplicate card slug "${card.slug}"`);
      seenSlugs.add(card.slug);
      assert.ok(
        ALL_CARD_STAGES.includes(card.stage),
        `Card "${card.slug}" has unknown stage "${card.stage}"`,
      );
      assert.ok(
        card.words > 0 && card.words <= 95,
        `Card "${card.slug}" exceeds 95w cap (${card.words}w)`,
      );
      assert.ok(card.whenToUse.length > 0, `Card "${card.slug}" requires whenToUse`);
      assert.ok(
        rulePaths.has(card.deepOwnerPath),
        `Card "${card.slug}" deepOwnerPath "${card.deepOwnerPath}" not found in manifest.rulesDocs`,
      );
    }
  });

  test("task catalog lists every parameter that a task prompt defines", () => {
    const catalog = fs.readFileSync(path.join(repoDir, "tasks", "README.md"), "utf8");
    const listed = new Map(
      Array.from(catalog.matchAll(/^\| \[([\w-]+)\].*$/gm), ([row, slug]) => [
        slug,
        Array.from(splitTableRow(row)[4].matchAll(/`(\w+)`/g), (match) => match[1]),
      ]),
    );
    const defined = manifest.prompts.filter((prompt) => listed.has(prompt.slug));
    assert.equal(defined.length, listed.size);
    assert.deepEqual(
      defined.map(({ slug, params }) => [slug, params.map((param) => param.name)]),
      defined.map(({ slug }) => [slug, listed.get(slug)]),
    );
  });
});
