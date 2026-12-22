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

function extractSlugsFromCell(cell) {
  const slugs = [];
  const seen = new Set();
  const tokenRe = /\[[^\]]+\]\((?:[a-z0-9-]+\/)?([a-z0-9-]+)\.md\)|`([a-z0-9-]+)`/g;
  for (const match of (cell ?? "").matchAll(tokenRe)) {
    const slug = match[1] ?? match[2];
    if (slug && !seen.has(slug)) {
      seen.add(slug);
      slugs.push(slug);
    }
  }
  return slugs;
}

function extractLinkedSliceRefs(cell) {
  const refs = [];
  const linkRe = /\[[^\]]+\]\(([a-z0-9-]+)\/([a-z0-9-]+)\.md\)/g;
  for (const match of (cell ?? "").matchAll(linkRe)) {
    if (match[1] && match[2]) {
      refs.push({ domainSlug: match[1], slug: match[2] });
    }
  }
  return refs;
}

export function parseVocabPresetRow(line, domainSlug) {
  if (!line.startsWith("|") || line.startsWith("| :---") || line.startsWith("| Preset")) {
    return null;
  }
  const cols = splitMarkdownRow(line);
  const name = (cols[0] ?? "").trim();
  const slugs = extractSlugsFromCell(cols[1] ?? "");
  const summary = (cols[2] ?? "").trim();
  if (!name || slugs.length === 0) return null;
  return { id: slugifyId(name), name, summary, slugs, domainSlug };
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

const LEGACY_FAMILY_BY_DOMAIN = {
  product: "Product Experience",
  ux: "Product Experience",
  design: "Product Experience",
  architecture: "Software Craft",
  engineering: "Software Craft",
  quality: "Software Craft",
  ai: "Software Craft",
  data: "Platform Infrastructure",
  systems: "Platform Infrastructure",
  operations: "Platform Infrastructure",
  security: "Platform Infrastructure",
  graphics: "Creative Media",
  video: "Creative Media",
  audio: "Creative Media",
  games: "Creative Media",
  "game-mechanics": "Creative Media",
};

function parseRootDomainRow(line) {
  if (!line.startsWith("|") || line.startsWith("| :---") || line.startsWith("| Domain")) {
    return null;
  }
  const cols = splitMarkdownRow(line);
  const fiveColLink = /\[([^\]]+)\]\(([a-z0-9-]+)\/README\.md\)/.exec(cols[2] ?? "");
  if (cols.length >= 5 && fiveColLink?.[2]) {
    const slug = fiveColLink[2];
    const family = (cols[1] ?? "").trim() || LEGACY_FAMILY_BY_DOMAIN[slug] || "Software Craft";
    return {
      slug,
      title: (cols[0] ?? slug).trim(),
      family,
      familySlug: slugifyId(family),
      summary: (cols[4] ?? "").trim(),
    };
  }
  const fourColLink = /\[([^\]]+)\]\(([a-z0-9-]+)\/README\.md\)/.exec(cols[1] ?? "");
  if (!fourColLink?.[2]) return null;
  const slug = fourColLink[2];
  const family = LEGACY_FAMILY_BY_DOMAIN[slug] || "Software Craft";
  return {
    slug,
    title: (cols[0] ?? slug).trim(),
    family,
    familySlug: slugifyId(family),
    summary: (cols[3] ?? "").trim(),
  };
}

export function parseRootVocabularyReadme(readmeContent) {
  const domains = parseVocabSectionLines(readmeContent, "Domains")
    .map(parseRootDomainRow)
    .filter(Boolean);
  const rootPresets = parseVocabSectionLines(readmeContent, "Presets")
    .map((line) => parseVocabPresetRow(line, null))
    .filter(Boolean);
  return { domains, rootPresets };
}

function parseFlowModifierLine(line) {
  const match = /^-\s+\*\*Modifier\s+`([^`]+)`\s*\(Stages?\s+([0-9,\s]+)\):?\*\*:?\s*(.+)$/i.exec(
    line,
  );
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const label = match[1].trim();
  const stages = match[2]
    .split(",")
    .map((token) => Number(token.trim()))
    .filter((num) => Number.isInteger(num));
  const slugs = extractSlugsFromCell(match[3]);
  const linkedRefs = extractLinkedSliceRefs(match[3]);
  if (!label || stages.length === 0 || slugs.length === 0) return null;
  return { id: slugifyId(label), label, stages, slugs, linkedRefs };
}

function stripWrappingBold(text) {
  return text
    .trim()
    .replace(/^\*\*(.+)\*\*$/, "$1")
    .trim();
}

function parseFlowStageRow(line) {
  if (!line.startsWith("|") || line.startsWith("| :---") || /^\|\s*Stage\b/i.test(line)) {
    return null;
  }
  const cols = splitMarkdownRow(line);
  if (cols.length < 5) return null;
  const stageCell = stripWrappingBold(cols[0] ?? "");
  const stageMatch = /^(?:Stage\s+)?(\d+)[.:)\s-]+(.+)$/i.exec(stageCell);
  if (!stageMatch?.[1] || !stageMatch[2]) return null;
  const order = Number(stageMatch[1]);
  const name = stripWrappingBold(stageMatch[2]);
  const goal = (cols[1] ?? "").trim();
  const roles = (cols[2] ?? "")
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);
  const slugs = extractSlugsFromCell(cols[3] ?? "");
  const linkedRefs = extractLinkedSliceRefs(cols[3] ?? "");
  const exitGate = (cols[4] ?? "").trim();
  if (!name || slugs.length === 0) return null;
  return {
    order,
    name,
    isPrevis: order === 1,
    goal,
    roles,
    slugs,
    exitGate,
    linkedRefs,
  };
}

function finalizeParsedFlow(draft) {
  if (!draft || draft.stages.length === 0) return null;
  const sortedStages = [...draft.stages].sort((a, b) => a.order - b.order);
  return {
    id: slugifyId(draft.name),
    name: draft.name,
    summary: draft.summaryLines.join(" ").trim(),
    modifiers: draft.modifiers.map(({ id, label, stages, slugs }) => ({
      id,
      label,
      stages,
      slugs,
    })),
    stages: sortedStages.map(({ order, name, isPrevis, goal, roles, slugs, exitGate }) => ({
      order,
      name,
      isPrevis,
      goal,
      roles,
      slugs,
      exitGate,
    })),
    linkedRefs: [
      ...draft.modifiers.flatMap((m) => m.linkedRefs),
      ...sortedStages.flatMap((s) => s.linkedRefs),
    ],
  };
}

function applyFlowBodyLine(current, line) {
  if (line.startsWith("|")) {
    const stage = parseFlowStageRow(line);
    if (stage) current.stages.push(stage);
    return;
  }
  if (line.startsWith("- ")) {
    const mod = parseFlowModifierLine(line);
    if (mod) current.modifiers.push(mod);
    return;
  }
  if (current.stages.length === 0 && current.modifiers.length === 0) {
    current.summaryLines.push(line);
  }
}

export function parseVocabFlows(flowsContent) {
  const flows = [];
  let current = null;

  for (const rawLine of flowsContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      const done = finalizeParsedFlow(current);
      if (done) flows.push(done);
      current = { name: line.slice(3).trim(), summaryLines: [], modifiers: [], stages: [] };
      continue;
    }
    if (!current || !line || line.startsWith("#")) continue;
    applyFlowBodyLine(current, line);
  }

  const last = finalizeParsedFlow(current);
  if (last) flows.push(last);
  return flows;
}

function parseDomainEntryRow(line, context) {
  if (!line.startsWith("|") || line.startsWith("| :---") || line.startsWith("| Title")) {
    return null;
  }
  const cols = splitMarkdownRow(line);
  if (cols.length < 5) return null;
  const linkMatch = /\[([^\]]+)\]\(([^)\s]+\.md)\)/.exec(cols[1] ?? "");
  if (!linkMatch?.[2]) return null;
  const slug = path.basename(linkMatch[2], ".md");
  const scope = (cols[2] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const related = extractSlugsFromCell(cols[3] ?? "");
  return {
    title: (cols[0] ?? slug).trim(),
    slug,
    domainSlug: context.domainSlug,
    domain: context.domainTitle,
    cluster: context.domainTitle,
    subGroup: context.subGroup,
    tierOrder: context.tierOrder,
    scope,
    related,
    summary: (cols[4] ?? "").trim(),
  };
}

function parseDomainReadme(domainMeta, readmeContent) {
  const rawLines = readmeContent.split(/\r?\n/);
  const h1Title = (rawLines[0] ?? "").replace(/^#\s*/, "").trim() || domainMeta.title;
  const summary = parseReadmeSummary(rawLines) || domainMeta.summary;
  const entries = [];
  const subGroups = [];
  let currentSubGroup = null;
  let inPresets = false;

  for (const rawLine of rawLines.slice(1)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      inPresets = line.slice(3).trim() === "Presets";
      continue;
    }
    if (inPresets) continue;
    if (line.startsWith("### ")) {
      currentSubGroup = { name: line.slice(4).trim(), count: 0, tierOrder: subGroups.length };
      subGroups.push(currentSubGroup);
      continue;
    }
    if (!currentSubGroup) continue;
    const entry = parseDomainEntryRow(line, {
      domainSlug: domainMeta.slug,
      domainTitle: h1Title,
      subGroup: currentSubGroup.name,
      tierOrder: currentSubGroup.tierOrder,
    });
    if (entry) {
      entries.push(entry);
      currentSubGroup.count += 1;
    }
  }

  const presets = parseVocabSectionLines(readmeContent, "Presets")
    .map((line) => parseVocabPresetRow(line, domainMeta.slug))
    .filter(Boolean);

  return {
    title: h1Title,
    summary,
    entries,
    subGroups: subGroups.map(({ name, count }) => ({ name, count })),
    presets,
  };
}

function extractVocabStats(content) {
  const headings = [];
  const previewTerms = [];
  let termCount = 0;
  let skippingContents = false;

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    const headingMatch = /^##\s+(.+)$/.exec(trimmed);
    if (headingMatch?.[1]) {
      const headingText = headingMatch[1].trim();
      skippingContents = headingText.toLowerCase() === "contents";
      if (!skippingContents) headings.push(headingText);
      continue;
    }
    if (skippingContents) continue;
    const bulletMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (bulletMatch?.[1]) {
      termCount += 1;
      if (previewTerms.length < 6) {
        previewTerms.push(bulletMatch[1].trim());
      }
    }
  }
  return { headings, termCount, previewTerms };
}

function buildDomainVocabDocs(domainMeta) {
  const readmeRelPath = `prompts/vocabulary/${domainMeta.slug}/README.md`;
  const readmeAbs = path.join(repoDir, readmeRelPath);
  if (!fs.existsSync(readmeAbs)) {
    throw new Error(`Missing domain index: ${readmeRelPath}`);
  }
  const readmeContent = fs.readFileSync(readmeAbs, "utf8");
  const parsed = parseDomainReadme(domainMeta, readmeContent);
  const entryMap = new Map(parsed.entries.map((e) => [e.slug, e]));
  const diskFiles = listSortedMarkdown(`prompts/vocabulary/${domainMeta.slug}`).filter(
    (f) => f !== "README.md",
  );
  const diskSlugSet = new Set(diskFiles.map((f) => f.slice(0, -3)));

  for (const entry of parsed.entries) {
    if (!diskSlugSet.has(entry.slug)) {
      throw new Error(`Domain index ${readmeRelPath} references missing file ${entry.slug}.md`);
    }
  }
  for (const diskSlug of diskSlugSet) {
    if (!entryMap.has(diskSlug)) {
      throw new Error(
        `Vocabulary file prompts/vocabulary/${domainMeta.slug}/${diskSlug}.md is missing from ${readmeRelPath}`,
      );
    }
  }

  const docs = parsed.entries.map((meta) => {
    const relPath = `prompts/vocabulary/${domainMeta.slug}/${meta.slug}.md`;
    const abs = path.join(repoDir, relPath);
    const content = fs.readFileSync(abs, "utf8");
    const lines = content.split(/\r?\n/);
    const { headings, termCount, previewTerms } = extractVocabStats(content);
    return {
      id: meta.slug,
      slug: meta.slug,
      title: meta.title,
      path: relPath,
      domainSlug: meta.domainSlug,
      domain: meta.domain,
      familySlug: domainMeta.familySlug,
      cluster: meta.cluster,
      subGroup: meta.subGroup,
      tierOrder: meta.tierOrder,
      scope: meta.scope,
      related: meta.related,
      previewTerms,
      summary: meta.summary,
      headings,
      termCount,
      lines: lines.length,
      bytes: fs.statSync(abs).size,
      updatedAt: gitLastDate(relPath),
      content,
    };
  });

  const scopes = Array.from(new Set(docs.flatMap((doc) => doc.scope)));
  const domain = {
    slug: domainMeta.slug,
    title: parsed.title,
    family: domainMeta.family,
    familySlug: domainMeta.familySlug,
    summary: parsed.summary,
    path: readmeRelPath,
    subGroups: parsed.subGroups,
    scopes,
    vocabCount: docs.length,
    lines: readmeContent.split(/\r?\n/).length,
    bytes: fs.statSync(readmeAbs).size,
    updatedAt: gitLastDate(readmeRelPath),
    content: readmeContent,
  };

  return { domain, docs, presets: parsed.presets };
}

function collectUniqueVocabSlugs(vocabularies) {
  const globalSlugSet = new Set();
  for (const vocab of vocabularies) {
    if (globalSlugSet.has(vocab.slug)) {
      throw new Error(`Duplicate global vocabulary slug: "${vocab.slug}"`);
    }
    globalSlugSet.add(vocab.slug);
  }
  return globalSlugSet;
}

function validateRelatedSlugs(vocabularies, globalSlugSet) {
  for (const vocab of vocabularies) {
    for (const rel of vocab.related) {
      if (!globalSlugSet.has(rel)) {
        throw new Error(
          `Vocabulary "${vocab.slug}" (${vocab.path}) references unknown related slug "${rel}"`,
        );
      }
    }
  }
}

function validateVocabPresets(vocabPresets, globalSlugSet) {
  const presetIds = new Set();
  for (const preset of vocabPresets) {
    if (presetIds.has(preset.id)) {
      throw new Error(`Duplicate vocabulary preset id: "${preset.id}"`);
    }
    presetIds.add(preset.id);
    for (const slug of preset.slugs) {
      if (!globalSlugSet.has(slug)) {
        throw new Error(`Preset "${preset.name}" references unknown vocabulary slug "${slug}"`);
      }
    }
  }
}

function validateFlowSlugs(flow, slugList, label, globalSlugSet) {
  for (const slug of slugList) {
    if (!globalSlugSet.has(slug)) {
      throw new Error(
        `Flow "${flow.name}" (${label}) references unknown vocabulary slug "${slug}"`,
      );
    }
  }
}

function validateFlowLinkedRefs(flow, bySlug) {
  for (const ref of flow.linkedRefs ?? []) {
    const target = bySlug.get(ref.slug);
    if (!target) {
      throw new Error(`Flow "${flow.name}" links unknown vocabulary slug "${ref.slug}"`);
    }
    if (target.domainSlug !== ref.domainSlug) {
      throw new Error(
        `Flow "${flow.name}" links "${ref.domainSlug}/${ref.slug}.md" but actual domain is "${target.domainSlug}"`,
      );
    }
  }
}

function validateSingleFlow(flow, bySlug, globalSlugSet) {
  for (const stage of flow.stages) {
    validateFlowSlugs(flow, stage.slugs, `Stage ${stage.order}: ${stage.name}`, globalSlugSet);
  }
  for (const mod of flow.modifiers) {
    validateFlowSlugs(flow, mod.slugs, `Modifier ${mod.label}`, globalSlugSet);
  }
  validateFlowLinkedRefs(flow, bySlug);
}

export function validateVocabFlows(vocabFlows, vocabularies) {
  const bySlug = new Map(vocabularies.map((v) => [v.slug, v]));
  const globalSlugSet = new Set(bySlug.keys());
  const flowIds = new Set();

  for (const flow of vocabFlows) {
    if (flowIds.has(flow.id)) {
      throw new Error(`Duplicate vocabulary flow id: "${flow.id}"`);
    }
    flowIds.add(flow.id);
    validateSingleFlow(flow, bySlug, globalSlugSet);
  }
}

function validateVocabReferences(vocabularies, vocabPresets, vocabFlows) {
  const globalSlugSet = collectUniqueVocabSlugs(vocabularies);
  validateRelatedSlugs(vocabularies, globalSlugSet);
  validateVocabPresets(vocabPresets, globalSlugSet);
  validateVocabFlows(vocabFlows, vocabularies);
}

function stripFlowValidationMeta(vocabFlows) {
  return vocabFlows.map(({ id, name, summary, modifiers, stages }) => ({
    id,
    name,
    summary,
    modifiers,
    stages,
  }));
}

function buildVocabData() {
  const indexRelPath = "prompts/vocabulary/README.md";
  const vocabularyIndex = readRuleDoc(indexRelPath, "Vocabulary", null, null);
  const { domains: rootDomains, rootPresets } = parseRootVocabularyReadme(vocabularyIndex.content);

  const vocabDomains = [];
  const vocabularies = [];
  const domainPresets = [];

  for (const domainMeta of rootDomains) {
    const { domain, docs, presets } = buildDomainVocabDocs(domainMeta);
    vocabDomains.push(domain);
    vocabularies.push(...docs);
    domainPresets.push(...presets);
  }

  const flowsAbs = path.join(repoDir, "prompts/vocabulary/flows.md");
  const parsedFlows = fs.existsSync(flowsAbs)
    ? parseVocabFlows(fs.readFileSync(flowsAbs, "utf8"))
    : [];

  const vocabPresets = [...rootPresets, ...domainPresets];
  validateVocabReferences(vocabularies, vocabPresets, parsedFlows);

  return {
    vocabDomains,
    vocabularies,
    vocabPresets,
    vocabFlows: stripFlowValidationMeta(parsedFlows),
    vocabularyIndex,
  };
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
  const { vocabDomains, vocabularies, vocabPresets, vocabFlows, vocabularyIndex } =
    buildVocabData();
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
    vocabDomains,
    vocabularies,
    vocabPresets,
    vocabFlows,
    vocabularyIndex,
    guides,
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(
    `manifest: repo=${repoSlug} head=${headSha} prompts=${prompts.length} adapters=${adapterFiles.length} rules=${rulesDocs.length} domains=${vocabDomains.length} vocabs=${vocabularies.length} presets=${vocabPresets.length} flows=${vocabFlows.length} guides=${guides.length}\n`,
  );
}

const isDirectRun =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  buildManifest();
}
