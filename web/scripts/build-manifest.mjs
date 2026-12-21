import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(scriptDir, "..");
const repoDir = path.resolve(webDir, "..");
const outDir = path.join(webDir, "src", "generated");
const outFile = path.join(outDir, "manifest.json");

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

function detectRepoSlug() {
  const fromEnv = process.env.GITHUB_REPOSITORY?.trim();
  if (fromEnv && /^[^/\s]+\/[^/\s]+$/.test(fromEnv)) {
    return fromEnv;
  }
  const remote = runGit(["remote", "get-url", "origin"]);
  const matched = /github\.com[:/]([^/]+\/[^/.]+?)(?:\.git)?$/.exec(remote);
  return matched?.[1] ?? "owner/agent-prompts";
}

function gitLastDate(relPath) {
  return runGit(["log", "-1", "--format=%cs", "--", relPath]) || "unknown";
}

function splitMarkdownRow(line) {
  let stripped = line.trim();
  if (stripped.startsWith("|")) stripped = stripped.slice(1);
  if (stripped.endsWith("|")) stripped = stripped.slice(0, -1);
  return stripped.split(/(?<!\\)\|/).map((cell) => cell.trim().replaceAll("\\|", "|"));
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

function readText(relPath) {
  return fs.readFileSync(path.join(repoDir, relPath), "utf8");
}

function readCategoryMap() {
  const catMap = new Map();
  for (const line of readText("tasks/README.md").split(/\r?\n/)) {
    if (!line.startsWith("| [")) continue;
    const cols = splitMarkdownRow(line);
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

function readTaskHarnesses(dir) {
  const harnesses = {};
  const harnessesDir = path.join(dir, "harnesses");
  if (!fs.existsSync(harnessesDir) || !fs.statSync(harnessesDir).isDirectory()) return harnesses;
  const hFiles = fs
    .readdirSync(harnessesDir)
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
  for (const hf of hFiles) {
    harnesses[hf.slice(0, -3)] = fs.readFileSync(path.join(harnessesDir, hf), "utf8");
  }
  return harnesses;
}

function parseParamRow(ln) {
  const cols = splitMarkdownRow(ln);
  if (cols.length < 3) return null;
  const name = (cols[0] ?? "").replaceAll("`", "");
  const defaultValue = (cols[1] ?? "").replace(/^`|`$/g, "");
  const allowed = cols[2] ?? "";
  const info = classifyParam(name, defaultValue, allowed);
  return {
    name,
    default: defaultValue,
    allowed,
    kind: info.kind,
    options: info.options,
    presets: info.presets,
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

function readTaskReferences(dir, slug, rawRefs) {
  if (!Array.isArray(rawRefs)) return [];
  return rawRefs
    .map((refRel) => {
      const abs = path.join(dir, refRel);
      if (!fs.existsSync(abs)) return null;
      return { path: `tasks/${slug}/${refRel}`, content: fs.readFileSync(abs, "utf8") };
    })
    .filter(Boolean);
}

function buildTaskPrompt(tasksRoot, slug, catMap) {
  const dir = path.join(tasksRoot, slug);
  const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
  const readmeLines = readme.split(/\r?\n/);
  const title = (readmeLines[0] ?? slug).replace(/^#\s*/, "").trim();
  const promptPath = path.join(dir, "prompt.md");
  const verbatimPath = path.join(dir, "verbatim.md");
  const hasPrompt = fs.existsSync(promptPath);
  const hasVerbatim = fs.existsSync(verbatimPath);
  const primaryFile = hasPrompt ? "prompt.md" : "verbatim.md";
  const { sourceLabel, sourceUrl } = parseAttribution(readme);
  const catInfo = catMap.get(slug) ?? { category: "Other", slot: "Task" };
  const meta = parseSimpleMetaYaml(path.join(dir, "meta.yaml"));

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
    updatedAt: gitLastDate(`tasks/${slug}`),
    primaryFile,
    primaryPath: `tasks/${slug}/${primaryFile}`,
    readmeMd: readme,
    promptMd: hasPrompt ? fs.readFileSync(promptPath, "utf8") : null,
    verbatimMd: hasVerbatim ? fs.readFileSync(verbatimPath, "utf8") : null,
    harnesses: readTaskHarnesses(dir),
    params: parseReadmeParams(readmeLines),
    references: readTaskReferences(dir, slug, meta.references),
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

function buildWorkflowPrompts() {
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
      updatedAt: gitLastDate(workflowRef),
      primaryFile: `${slug}.md`,
      primaryPath: workflowRef,
      starterPath,
      readmeMd: readText(starterPath),
      promptMd: readText(workflowRef),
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

function readAdapters(adapterFiles) {
  const adapters = {};
  for (const file of adapterFiles) {
    const slug = file.slice(0, -3);
    adapters[slug] = {
      slug,
      path: `adapters/${file}`,
      updatedAt: gitLastDate(`adapters/${file}`),
      content: readText(`adapters/${file}`),
    };
  }
  return adapters;
}

function readRuleDoc(relPath, group, customTitle, bindAction) {
  const abs = path.join(repoDir, relPath);
  const content = fs.readFileSync(abs, "utf8");
  const lines = content.split(/\r?\n/);
  const first = (lines[0] ?? path.basename(relPath, ".md")).replace(/^#\s*/, "").trim();
  return {
    id: relPath,
    title: customTitle ?? first,
    path: relPath,
    group,
    lines: lines.length,
    bytes: fs.statSync(abs).size,
    updatedAt: gitLastDate(relPath),
    content,
    bindAction: bindAction ?? null,
  };
}

function listSortedMarkdown(relDir) {
  return fs
    .readdirSync(path.join(repoDir, relDir))
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
}

function buildRulesDocs(adapterFiles) {
  const rulesDocs = [readRuleDoc("prompts/ROOT.md", "Core rules", null, null)];
  for (const f of listSortedMarkdown("prompts/references")) {
    rulesDocs.push(readRuleDoc(`prompts/references/${f}`, "References", null, null));
  }
  for (const f of listSortedMarkdown("prompts/workflows")) {
    const stem = f.slice(0, -3);
    rulesDocs.push(
      readRuleDoc(`prompts/workflows/${f}`, "Workflows", null, {
        type: "open-prompt",
        slug: `workflow-${stem}`,
        label: "Compose this workflow",
      }),
    );
  }
  for (const file of adapterFiles) {
    const slug = file.slice(0, -3);
    rulesDocs.push(
      readRuleDoc(`adapters/${file}`, "Adapters", null, {
        type: "use-adapter",
        slug,
        label: `Use ${slug} adapter`,
      }),
    );
  }
  for (const [name, customTitle] of WRAPPER_TEMPLATES) {
    rulesDocs.push(readRuleDoc(`starters/${name}`, "Wrapper templates", customTitle, null));
  }
  return rulesDocs;
}

function slugifyId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseVocabIndexRow(line, currentCluster) {
  if (!line.startsWith("|") || line.startsWith("| :---") || line.startsWith("| Title")) {
    return null;
  }
  const cols = splitMarkdownRow(line);
  const linkMatch = /\[([^\]]+)\]\(([^)\s]+\.md)\)/.exec(cols[1] ?? "");
  if (!linkMatch?.[2]) return null;
  const slug = path.basename(linkMatch[2], ".md");
  return {
    title: (cols[0] ?? slug).trim(),
    slug,
    cluster: currentCluster || "General",
    summary: (cols[2] ?? "").trim(),
  };
}

function parseVocabPresetRow(line) {
  if (!line.startsWith("|") || line.startsWith("| :---") || line.startsWith("| Preset")) {
    return null;
  }
  const cols = splitMarkdownRow(line);
  const name = (cols[0] ?? "").trim();
  const summary = (cols[1] ?? "").trim();
  const slugs = Array.from((cols[2] ?? "").matchAll(/`([a-z0-9-]+)`/g))
    .map((m) => m[1])
    .filter(Boolean);
  if (!name || slugs.length === 0) return null;
  return { id: slugifyId(name), name, summary, slugs };
}

function parseVocabSectionLines(readmeContent, targetSection) {
  const lines = [];
  let active = false;
  for (const rawLine of readmeContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      active = line.slice(3).trim() === targetSection;
      continue;
    }
    if (active) lines.push(line);
  }
  return lines;
}

function parseVocabularyReadme(readmeContent) {
  const entries = new Map();
  const order = [];
  let currentCluster = "";

  for (const line of parseVocabSectionLines(readmeContent, "Domain Index")) {
    if (line.startsWith("### ")) {
      currentCluster = line.slice(4).trim();
      continue;
    }
    const entry = parseVocabIndexRow(line, currentCluster);
    if (entry) {
      entries.set(entry.slug, entry);
      order.push(entry.slug);
    }
  }

  const presets = parseVocabSectionLines(readmeContent, "Presets")
    .map(parseVocabPresetRow)
    .filter(Boolean);

  return { entries, order, presets };
}

function extractVocabStats(content) {
  const headings = [];
  let termCount = 0;
  for (const line of content.split(/\r?\n/)) {
    const headingMatch = /^##\s+(.+)$/.exec(line.trim());
    if (headingMatch?.[1]) {
      const headingText = headingMatch[1].trim();
      if (headingText.toLowerCase() !== "contents") headings.push(headingText);
    } else if (/^\s*[-*]\s+\S/.test(line)) {
      termCount += 1;
    }
  }
  return { headings, termCount };
}

function buildVocabData() {
  const indexRelPath = "prompts/vocabulary/README.md";
  const vocabularyIndex = readRuleDoc(indexRelPath, "Vocabulary", null, null);
  const { entries, order, presets } = parseVocabularyReadme(vocabularyIndex.content);
  const orderIndex = new Map(order.map((slug, idx) => [slug, idx]));

  const files = listSortedMarkdown("prompts/vocabulary").filter((f) => f !== "README.md");
  const vocabularies = files.map((file) => {
    const slug = file.slice(0, -3);
    const relPath = `prompts/vocabulary/${file}`;
    const abs = path.join(repoDir, relPath);
    const content = fs.readFileSync(abs, "utf8");
    const lines = content.split(/\r?\n/);
    const fallbackTitle = (lines[0] ?? slug).replace(/^#\s*/, "").trim();
    const meta = entries.get(slug);
    const { headings, termCount } = extractVocabStats(content);
    return {
      id: slug,
      slug,
      title: meta?.title || fallbackTitle,
      path: relPath,
      cluster: meta?.cluster || "General",
      summary: meta?.summary || "",
      headings,
      termCount,
      lines: lines.length,
      bytes: fs.statSync(abs).size,
      updatedAt: gitLastDate(relPath),
      content,
    };
  });

  vocabularies.sort((a, b) => {
    const ia = orderIndex.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const ib = orderIndex.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    return ia !== ib ? ia - ib : a.slug.localeCompare(b.slug);
  });

  return { vocabularies, vocabPresets: presets, vocabularyIndex };
}

function buildGuides() {
  const guidesDir = path.join(repoDir, "guides");
  if (!fs.existsSync(guidesDir)) return [];
  const readmePath = path.join(guidesDir, "README.md");
  const metaMap = new Map();
  const order = [];

  if (fs.existsSync(readmePath)) {
    for (const rawLine of fs.readFileSync(readmePath, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line.startsWith("| [")) continue;
      const cols = splitMarkdownRow(line);
      const linkMatch = /\[([^\]]+)\]\(([^)\s]+\.md)\)/.exec(cols[0] ?? "");
      if (!linkMatch?.[2]) continue;
      const slug = path.basename(linkMatch[2], ".md");
      metaMap.set(slug, {
        title: (linkMatch[1] ?? slug).trim(),
        category: (cols[1] ?? "Guide").trim(),
        summary: (cols[2] ?? "").trim(),
      });
      order.push(slug);
    }
  }

  const orderIndex = new Map(order.map((slug, idx) => [slug, idx]));
  const files = listSortedMarkdown("guides").filter((f) => f !== "README.md");
  const guides = files.map((file) => {
    const slug = file.slice(0, -3);
    const relPath = `guides/${file}`;
    const abs = path.join(repoDir, relPath);
    const content = fs.readFileSync(abs, "utf8");
    const lines = content.split(/\r?\n/);
    const fallbackTitle = (lines[0] ?? slug).replace(/^#\s*/, "").trim();
    const meta = metaMap.get(slug);
    return {
      id: slug,
      slug,
      title: meta?.title || fallbackTitle,
      category: meta?.category || "Guide",
      summary: meta?.summary || parseReadmeSummary(lines),
      path: relPath,
      lines: lines.length,
      bytes: fs.statSync(abs).size,
      updatedAt: gitLastDate(relPath),
      content,
    };
  });

  guides.sort((a, b) => {
    const ia = orderIndex.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const ib = orderIndex.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    return ia !== ib ? ia - ib : a.slug.localeCompare(b.slug);
  });

  return guides;
}

function buildManifest() {
  const repoSlug = detectRepoSlug();
  const headSha = runGit(["rev-parse", "--short", "HEAD"]) || "main";
  const catMap = readCategoryMap();
  const tasksRoot = path.join(repoDir, "tasks");
  const taskDirs = fs
    .readdirSync(tasksRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  const prompts = [
    ...taskDirs.map((slug) => buildTaskPrompt(tasksRoot, slug, catMap)),
    ...buildWorkflowPrompts(),
  ];

  const adapterFiles = fs
    .readdirSync(path.join(repoDir, "adapters"))
    .filter((f) => f.endsWith(".md") && f !== "README.md" && f !== "_template.md")
    .sort((a, b) => a.localeCompare(b));

  const rulesDocs = buildRulesDocs(adapterFiles);
  const { vocabularies, vocabPresets, vocabularyIndex } = buildVocabData();
  const guides = buildGuides();
  const manifest = {
    repo: repoSlug,
    headSha,
    standalone: readText("starters/standalone-universal.md"),
    selfContained: readText("starters/self-contained.md"),
    remoteTask: readText("starters/remote-fetch-task.md"),
    adapters: readAdapters(adapterFiles),
    prompts,
    rulesDocs,
    vocabularies,
    vocabPresets,
    vocabularyIndex,
    guides,
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(
    `manifest: repo=${repoSlug} head=${headSha} prompts=${prompts.length} adapters=${adapterFiles.length} rules=${rulesDocs.length} vocabs=${vocabularies.length} presets=${vocabPresets.length} guides=${guides.length}\n`,
  );
}

buildManifest();
