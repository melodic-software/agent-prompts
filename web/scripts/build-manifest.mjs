import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { splitTableRow } from "../src/domain/markdown.ts";
import { buildCards } from "./build-cards-manifest.mjs";
import { buildGuides } from "./build-guides-manifest.mjs";
import {
  buildVocabData,
  parseRootVocabularyReadme,
  parseVocabFlows,
  parseVocabPresetRow,
  validateVocabFlows,
} from "./build-vocab-manifest.mjs";

export { parseRootVocabularyReadme, parseVocabFlows, parseVocabPresetRow, validateVocabFlows };

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(scriptDir, "..");
const defaultRepoDir = path.resolve(webDir, "..");
const outDir = path.join(webDir, "src", "generated");
const outFile = path.join(outDir, "manifest.json");

function assertLexicalContainment(allowedRoot, candidatePath, label) {
  const resolvedRoot = path.resolve(allowedRoot);
  const resolvedCandidate = path.resolve(candidatePath);
  const rel = path.relative(resolvedRoot, resolvedCandidate);
  if (rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new Error(`Path escapes ${label}: ${candidatePath}`);
  }
  return resolvedCandidate;
}

function assertContainedPath(allowedRootReal, candidatePath, label) {
  assertLexicalContainment(allowedRootReal, candidatePath, label);
  const targetReal = fs.realpathSync(candidatePath);
  const rel = path.relative(allowedRootReal, targetReal);
  if (rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new Error(`Path escapes ${label}: ${candidatePath}`);
  }
  return targetReal;
}

function createRepoContext(targetRepoDir, options = {}) {
  const repoDir = path.resolve(targetRepoDir);
  const repoRealDir = fs.realpathSync(repoDir);
  const includeGitDates = options.includeGitDates ?? true;

  function resolveSafePath(relPath) {
    const candidate = path.resolve(repoRealDir, relPath);
    return assertContainedPath(repoRealDir, candidate, "repository root");
  }

  function runGit(args) {
    try {
      return execFileSync("git", ["-C", repoDir, ...args], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
    } catch {
      return "";
    }
  }

  function gitLastDate(relPath) {
    if (!includeGitDates) return "unknown";
    return runGit(["log", "-1", "--format=%cs", "--", relPath]) || "unknown";
  }

  function readText(relPath) {
    return fs.readFileSync(resolveSafePath(relPath), "utf8");
  }

  function readDocFile(relPath) {
    const safeAbs = resolveSafePath(relPath);
    const content = fs.readFileSync(safeAbs, "utf8");
    return {
      content,
      lines: content.split(/\r?\n/),
      bytes: fs.statSync(safeAbs).size,
      updatedAt: gitLastDate(relPath),
    };
  }

  function listSortedMarkdown(relDir) {
    const safeDir = resolveSafePath(relDir);
    return fs
      .readdirSync(safeDir)
      .filter((f) => f.endsWith(".md"))
      .sort((a, b) => a.localeCompare(b));
  }

  return {
    repoDir,
    repoRealDir,
    resolveSafePath,
    runGit,
    gitLastDate,
    readText,
    readDocFile,
    listSortedMarkdown,
  };
}

function detectRepoSlug(ctx, preferEnvRepo) {
  const fromEnv = process.env.GITHUB_REPOSITORY?.trim();
  const validEnv = fromEnv && /^[^/\s]+\/[^/\s]+$/.test(fromEnv) ? fromEnv : null;
  if (preferEnvRepo && validEnv) {
    return validEnv;
  }
  const remote = ctx.runGit(["remote", "get-url", "origin"]);
  const matched = /github\.com[:/]([^/]+\/[^/.]+?)(?:\.git)?$/.exec(remote);
  if (matched?.[1]) {
    return matched[1];
  }
  return (preferEnvRepo ? validEnv : null) ?? "owner/agent-prompts";
}

function firstLineTitle(lines) {
  return lines[0].replace(/^#\s*/, "").trim();
}

function classifyParam(name, defaultValue, allowed) {
  if (name === "HARNESS_OVERLAY") {
    return { kind: "harness", options: [], presets: [] };
  }

  const pipeSegments = allowed.split("|").map((s) => s.trim());
  const isPipeEnum = pipeSegments.length >= 2 && pipeSegments.every((seg) => /^`[^`]+`$/.test(seg));

  if (isPipeEnum) {
    const opts = pipeSegments.map((seg) => seg.slice(1, -1));
    const hasCustomPlaceholder = opts.some((o) => o.includes("<") || o === "custom");
    if (hasCustomPlaceholder) {
      return {
        kind: "hybrid",
        options: [],
        presets: opts.filter((o) => o !== "custom"),
      };
    }
    return {
      kind: opts.length <= 3 ? "segmented" : "select",
      options: opts,
      presets: [],
    };
  }

  if (name === "VIEWPORTS") {
    return {
      kind: "hybrid",
      options: [],
      presets: ["mobile,desktop", "375,1440", "375,768,1440"],
    };
  }

  if (/^\d+$/.test(defaultValue)) {
    return { kind: "number", options: [], presets: [] };
  }

  if (defaultValue.length > 40 || defaultValue.includes("|")) {
    return { kind: "textarea", options: [], presets: [] };
  }

  return { kind: "text", options: [], presets: [] };
}

function parseSourceField(rawSrc) {
  const linkMatch = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/.exec(rawSrc);
  if (linkMatch?.[1] && linkMatch[2]) {
    return { sourceLabel: linkMatch[1], sourceUrl: linkMatch[2] };
  }
  return { sourceLabel: rawSrc, sourceUrl: "" };
}

function formatAttributionLabel(author, sourceLabel) {
  const shouldQualify =
    Boolean(author && sourceLabel) &&
    !sourceLabel.includes(author) &&
    !sourceLabel.startsWith("Original");
  if (shouldQualify) return `${author} (${sourceLabel})`;
  return sourceLabel || author || "Original";
}

function parseAttribution(readme) {
  let author = "";
  let source = { sourceLabel: "", sourceUrl: "" };
  let inAttr = false;

  for (const rawLine of readme.split(/\r?\n/)) {
    if (rawLine.startsWith("## Attribution")) {
      inAttr = true;
      continue;
    }
    if (inAttr && rawLine.startsWith("## ")) break;
    if (!inAttr) continue;

    const trimmed = rawLine.trim();
    const authorMatch = /^-\s*\*\*Author:\*\*\s*(.+)$/.exec(trimmed);
    if (authorMatch?.[1]) author = authorMatch[1].trim();
    const srcMatch = /^-\s*\*\*Source:\*\*\s*(.+)$/.exec(trimmed);
    if (srcMatch?.[1]) source = parseSourceField(srcMatch[1].trim());
  }

  return {
    sourceLabel: formatAttributionLabel(author, source.sourceLabel),
    sourceUrl: source.sourceUrl,
  };
}

function stripQuotes(value) {
  return value.trim().replace(/^["']|["']$/g, "");
}

function parseMetaEntry(trimmed, meta, references, inRefs) {
  if (trimmed === "references:") return true;
  if (inRefs && trimmed.startsWith("- ")) {
    const val = stripQuotes(trimmed.slice(2));
    if (val) references.push(val);
    return true;
  }
  const kv = /^([a-zA-Z0-9_]+):\s*(.+)$/.exec(trimmed);
  if (kv?.[1] && kv[2]) meta[kv[1]] = stripQuotes(kv[2]);
  return false;
}

function parseSimpleMetaYaml(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const meta = {};
  const references = [];
  let inRefs = false;

  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    inRefs = parseMetaEntry(trimmed, meta, references, inRefs);
  }
  if (references.length > 0) meta.references = references;
  return meta;
}

function readCategoryMap(ctx) {
  const catMap = new Map();
  for (const line of ctx.readText("tasks/README.md").split(/\r?\n/)) {
    if (!line.startsWith("| [")) continue;
    const cols = splitTableRow(line);
    const linkMatch = /^\[([^\]]+)\]/.exec(cols[0] ?? "");
    if (linkMatch?.[1]) {
      catMap.set(linkMatch[1], {
        category: cols[1] ?? "Other",
        slot: cols[2] ?? "Task",
      });
    }
  }
  return catMap;
}

function parseReadmeSummary(readmeLines) {
  for (const ln of readmeLines.slice(1)) {
    const trimmed = ln.trim();
    if (trimmed && !trimmed.startsWith("#")) return trimmed;
  }
  return "";
}

function readTaskHarnesses(ctx, slug) {
  const harnesses = {};
  const relDir = `tasks/${slug}/harnesses`;
  if (!fs.statSync(path.join(ctx.repoDir, relDir), { throwIfNoEntry: false })?.isDirectory()) {
    return harnesses;
  }
  for (const hf of ctx.listSortedMarkdown(relDir)) {
    harnesses[hf.slice(0, -3)] = ctx.readText(`${relDir}/${hf}`);
  }
  return harnesses;
}

function parseParamRow(ln) {
  const cols = splitTableRow(ln);
  if (cols.length < 3) return null;
  const name = cols[0].replaceAll("`", "");
  const defaultValue = cols[1].replace(/^`|`$/g, "");
  const allowed = cols[2];
  return {
    name,
    default: defaultValue,
    allowed,
    ...classifyParam(name, defaultValue, allowed),
  };
}

function parseReadmeParams(readmeLines) {
  const params = [];
  let inParams = false;
  for (const ln of readmeLines) {
    if (ln.startsWith("## Parameters")) {
      inParams = true;
      continue;
    }
    if (inParams && ln.startsWith("## ")) break;
    if (!inParams || !ln.startsWith("| `")) continue;
    const parsed = parseParamRow(ln);
    if (parsed) params.push(parsed);
  }
  return params;
}

function readTaskReferences(taskRealDir, slug, rawRefs) {
  if (!Array.isArray(rawRefs)) return [];
  return rawRefs
    .map((refRel) => {
      const candidate = assertLexicalContainment(
        taskRealDir,
        path.resolve(taskRealDir, refRel),
        `task directory tasks/${slug}`,
      );
      if (!fs.existsSync(candidate)) return null;
      const safeAbs = assertContainedPath(taskRealDir, candidate, `task directory tasks/${slug}`);
      return { path: `tasks/${slug}/${refRel}`, content: fs.readFileSync(safeAbs, "utf8") };
    })
    .filter(Boolean);
}

function readContainedFileIfExists(rootRealDir, fileName, label) {
  const candidate = path.join(rootRealDir, fileName);
  if (!fs.existsSync(candidate)) return null;
  const safeAbs = assertContainedPath(rootRealDir, candidate, label);
  return fs.readFileSync(safeAbs, "utf8");
}

function buildTaskPrompt(ctx, tasksRoot, slug, catMap) {
  const taskLabel = `task directory tasks/${slug}`;
  const taskRealDir = assertContainedPath(ctx.repoRealDir, path.join(tasksRoot, slug), taskLabel);
  const readmePath = assertContainedPath(
    taskRealDir,
    path.join(taskRealDir, "README.md"),
    taskLabel,
  );
  const readme = fs.readFileSync(readmePath, "utf8");
  const readmeLines = readme.split(/\r?\n/);
  const title = firstLineTitle(readmeLines);
  const promptMd = readContainedFileIfExists(taskRealDir, "prompt.md", taskLabel);
  const verbatimMd = readContainedFileIfExists(taskRealDir, "verbatim.md", taskLabel);
  const primaryFile = promptMd === null ? "verbatim.md" : "prompt.md";
  const { sourceLabel, sourceUrl } = parseAttribution(readme);
  const catInfo = catMap.get(slug) ?? { category: "Other", slot: "Task" };
  const metaCandidate = path.join(taskRealDir, "meta.yaml");
  const meta = fs.existsSync(metaCandidate)
    ? parseSimpleMetaYaml(assertContainedPath(taskRealDir, metaCandidate, taskLabel))
    : {};

  return {
    slug,
    kind: "task",
    title,
    summary: parseReadmeSummary(readmeLines),
    category: catInfo.category,
    slot: catInfo.slot,
    status: meta.status === "deprecated" ? "deprecated" : "active",
    supersededBy: meta.supersededBy ?? null,
    deprecationNote: meta.deprecationNote ?? null,
    sourceLabel,
    sourceUrl,
    updatedAt: ctx.gitLastDate(`tasks/${slug}`),
    primaryFile,
    primaryPath: `tasks/${slug}/${primaryFile}`,
    readmeMd: readme,
    promptMd,
    verbatimMd,
    harnesses: readTaskHarnesses(ctx, slug),
    params: parseReadmeParams(readmeLines),
    references: readTaskReferences(taskRealDir, slug, meta.references),
  };
}

const FOCUSED_WORKFLOWS = [
  [
    "requirements-interview",
    "Requirements interview",
    "Interview to clarify intent, goals, and edge cases before designing or coding.",
    "prompts/workflows/requirements-interview.md",
  ],
  [
    "architecture-and-design",
    "Architecture and design",
    "Design interfaces, module boundaries, contracts, and tradeoffs before implementation.",
    "prompts/references/architecture-and-design.md",
  ],
  [
    "debug-and-recover",
    "Debug and recover",
    "Reproduce, isolate root cause with evidence, fix minimally, and add regression coverage.",
    "prompts/workflows/debug-and-recover.md",
  ],
  [
    "review-and-audit",
    "Review and audit",
    "Audit a repository or diff for highest-impact correctness, friction, and reliability issues.",
    "prompts/workflows/review-and-audit.md",
  ],
  [
    "mine-and-curate-prompts",
    "Mine and curate prompts",
    "Extract reusable instructions from recent work without bloating root docs.",
    "prompts/workflows/mine-and-curate-prompts.md",
  ],
];

const WRAPPER_TEMPLATES = [
  ["standalone-universal.md", "Standalone universal starter"],
  ["self-contained.md", "Self-contained operating rules starter"],
  ["remote-fetch.md", "Remote fetch starter"],
  ["remote-fetch-with-adapter.md", "Remote fetch with adapter starter"],
  ["remote-fetch-task.md", "Remote fetch task starter"],
];

function buildWorkflowPrompts(ctx) {
  return FOCUSED_WORKFLOWS.map(([slug, title, summary, workflowRef]) => {
    const starterPath = `starters/${slug}.md`;
    return {
      slug: `workflow-${slug}`,
      kind: "workflow",
      title,
      summary,
      category: "Workflows",
      slot: "Task",
      status: "active",
      supersededBy: null,
      deprecationNote: null,
      sourceLabel: "Built-in workflow",
      sourceUrl: "",
      updatedAt: ctx.gitLastDate(workflowRef),
      primaryFile: `${slug}.md`,
      primaryPath: workflowRef,
      starterPath,
      readmeMd: ctx.readText(starterPath),
      promptMd: ctx.readText(workflowRef),
      verbatimMd: null,
      harnesses: {},
      params: [
        {
          name: "TASK_BRIEF",
          default: "",
          allowed: "Optional focus, scope, or problem statement to append under ## Task",
          kind: "textarea",
          options: [],
          presets: [],
        },
      ],
      references: [],
    };
  });
}

function readAdapters(ctx, adapterFiles) {
  const adapters = {};
  for (const file of adapterFiles) {
    const slug = file.slice(0, -3);
    adapters[slug] = {
      slug,
      path: `adapters/${file}`,
      updatedAt: ctx.gitLastDate(`adapters/${file}`),
      content: ctx.readText(`adapters/${file}`),
    };
  }
  return adapters;
}

function readRuleDoc(ctx, relPath, group, customTitle, bindAction) {
  const { content, lines, bytes, updatedAt } = ctx.readDocFile(relPath);
  return {
    id: relPath,
    title: customTitle ?? firstLineTitle(lines),
    path: relPath,
    group,
    lines: lines.length,
    bytes,
    updatedAt,
    content,
    bindAction: bindAction ?? null,
  };
}

function buildRulesDocs(ctx, adapterFiles) {
  const rulesDocs = [readRuleDoc(ctx, "prompts/ROOT.md", "Core rules")];
  for (const f of ctx.listSortedMarkdown("prompts/references")) {
    rulesDocs.push(readRuleDoc(ctx, `prompts/references/${f}`, "References"));
  }
  for (const f of ctx.listSortedMarkdown("prompts/workflows")) {
    const stem = f.slice(0, -3);
    rulesDocs.push(
      readRuleDoc(ctx, `prompts/workflows/${f}`, "Workflows", null, {
        type: "open-prompt",
        slug: `workflow-${stem}`,
        label: "Compose this workflow",
      }),
    );
  }
  for (const file of adapterFiles) {
    const slug = file.slice(0, -3);
    rulesDocs.push(
      readRuleDoc(ctx, `adapters/${file}`, "Adapters", null, {
        type: "use-adapter",
        slug,
        label: `Use ${slug} adapter`,
      }),
    );
  }
  for (const [name, customTitle] of WRAPPER_TEMPLATES) {
    rulesDocs.push(readRuleDoc(ctx, `starters/${name}`, "Wrapper templates", customTitle));
  }
  return rulesDocs;
}

export function loadManifestFromRepo(targetRepoDir, options = {}) {
  const ctx = createRepoContext(targetRepoDir, options);
  const repoSlug = detectRepoSlug(ctx, Boolean(options.preferEnvRepo));
  const headSha = ctx.runGit(["rev-parse", "--short", "HEAD"]) || "main";
  const catMap = readCategoryMap(ctx);
  const tasksRoot = ctx.resolveSafePath("tasks");
  const taskDirs = fs
    .readdirSync(tasksRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  const prompts = [
    ...taskDirs.map((slug) => buildTaskPrompt(ctx, tasksRoot, slug, catMap)),
    ...buildWorkflowPrompts(ctx),
  ];

  const adapterFiles = ctx
    .listSortedMarkdown("adapters")
    .filter((f) => f !== "README.md" && f !== "_template.md");

  const rulesDocs = buildRulesDocs(ctx, adapterFiles);
  const { vocabDomains, vocabularies, vocabPresets, vocabFlows, vocabularyIndex } = buildVocabData(
    ctx,
    { readRuleDoc, firstLineTitle, parseReadmeSummary },
  );
  const cards = buildCards({
    repoDir: ctx.repoDir,
    listSortedMarkdown: ctx.listSortedMarkdown,
    readDocFile: ctx.readDocFile,
  });
  const guides = buildGuides({
    repoDir: ctx.repoDir,
    listSortedMarkdown: ctx.listSortedMarkdown,
    readDocFile: ctx.readDocFile,
    firstLineTitle,
    parseReadmeSummary,
  });

  return {
    repo: repoSlug,
    headSha,
    standalone: ctx.readText("starters/standalone-universal.md"),
    selfContained: ctx.readText("starters/self-contained.md"),
    remoteTask: ctx.readText("starters/remote-fetch-task.md"),
    adapters: readAdapters(ctx, adapterFiles),
    prompts,
    rulesDocs,
    vocabDomains,
    vocabularies,
    vocabPresets,
    vocabFlows,
    vocabularyIndex,
    cards,
    guides,
  };
}

function buildManifest() {
  const manifest = loadManifestFromRepo(defaultRepoDir, {
    includeGitDates: true,
    preferEnvRepo: true,
  });
  const adapterCount = Object.keys(manifest.adapters).length;

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(
    `manifest: repo=${manifest.repo} head=${manifest.headSha} prompts=${manifest.prompts.length} adapters=${adapterCount} rules=${manifest.rulesDocs.length} cards=${manifest.cards.length} domains=${manifest.vocabDomains.length} vocabs=${manifest.vocabularies.length} presets=${manifest.vocabPresets.length} flows=${manifest.vocabFlows.length} guides=${manifest.guides.length}\n`,
  );
}

const isDirectRun =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  buildManifest();
}
