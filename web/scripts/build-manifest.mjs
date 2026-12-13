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

function parseAttribution(readme) {
  let author = "";
  let sourceLabel = "";
  let sourceUrl = "";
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
    if (authorMatch?.[1]) {
      author = authorMatch[1].trim();
    }
    const srcMatch = /^-\s*\*\*Source:\*\*\s*(.+)$/.exec(trimmed);
    if (srcMatch?.[1]) {
      const rawSrc = srcMatch[1].trim();
      const linkMatch = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/.exec(rawSrc);
      if (linkMatch?.[1] && linkMatch[2]) {
        sourceLabel = linkMatch[1];
        sourceUrl = linkMatch[2];
      } else {
        sourceLabel = rawSrc;
      }
    }
  }

  let label = sourceLabel || author || "Original";
  if (
    author &&
    sourceLabel &&
    !sourceLabel.includes(author) &&
    !sourceLabel.startsWith("Original")
  ) {
    label = `${author} (${sourceLabel})`;
  }
  return { sourceLabel: label, sourceUrl };
}

function parseSimpleMetaYaml(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const text = fs.readFileSync(filePath, "utf8");
  const meta = {};
  const references = [];
  let inRefs = false;

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (trimmed === "references:") {
      inRefs = true;
      continue;
    }
    if (inRefs && trimmed.startsWith("- ")) {
      const val = trimmed
        .slice(2)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (val) references.push(val);
      continue;
    }
    inRefs = false;
    const kv = /^([a-zA-Z0-9_]+):\s*(.+)$/.exec(trimmed);
    if (kv?.[1] && kv[2]) {
      meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  if (references.length > 0) meta.references = references;
  return meta;
}

function readText(relPath) {
  return fs.readFileSync(path.join(repoDir, relPath), "utf8");
}

function buildManifest() {
  const repoSlug = detectRepoSlug();
  const headSha = runGit(["rev-parse", "--short", "HEAD"]) || "main";
  const standalone = readText("starters/standalone-universal.md");
  const selfContained = readText("starters/self-contained.md");
  const remoteTask = readText("starters/remote-fetch-task.md");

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

  const prompts = [];
  const tasksRoot = path.join(repoDir, "tasks");
  const taskDirs = fs
    .readdirSync(tasksRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  for (const slug of taskDirs) {
    const dir = path.join(tasksRoot, slug);
    const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
    const readmeLines = readme.split(/\r?\n/);
    const title = (readmeLines[0] ?? slug).replace(/^#\s*/, "").trim();
    let summary = "";
    for (const ln of readmeLines.slice(1)) {
      const trimmed = ln.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        summary = trimmed;
        break;
      }
    }

    const promptPath = path.join(dir, "prompt.md");
    const verbatimPath = path.join(dir, "verbatim.md");
    const hasPrompt = fs.existsSync(promptPath);
    const hasVerbatim = fs.existsSync(verbatimPath);
    const promptMd = hasPrompt ? fs.readFileSync(promptPath, "utf8") : null;
    const verbatimMd = hasVerbatim ? fs.readFileSync(verbatimPath, "utf8") : null;
    const primaryFile = hasPrompt ? "prompt.md" : "verbatim.md";
    const primaryPath = `tasks/${slug}/${primaryFile}`;

    const harnesses = {};
    const harnessesDir = path.join(dir, "harnesses");
    if (fs.existsSync(harnessesDir) && fs.statSync(harnessesDir).isDirectory()) {
      const hFiles = fs
        .readdirSync(harnessesDir)
        .filter((f) => f.endsWith(".md"))
        .sort((a, b) => a.localeCompare(b));
      for (const hf of hFiles) {
        const hSlug = hf.slice(0, -3);
        harnesses[hSlug] = fs.readFileSync(path.join(harnessesDir, hf), "utf8");
      }
    }

    const params = [];
    let inParams = false;
    for (const ln of readmeLines) {
      if (ln.startsWith("## Parameters")) {
        inParams = true;
        continue;
      }
      if (inParams && ln.startsWith("## ")) break;
      if (inParams && ln.startsWith("| `")) {
        const cols = splitMarkdownRow(ln);
        if (cols.length >= 3) {
          const name = (cols[0] ?? "").replaceAll("`", "");
          const defaultValue = (cols[1] ?? "").replace(/^`|`$/g, "");
          const allowed = cols[2] ?? "";
          const info = classifyParam(name, defaultValue, allowed);
          params.push({
            name,
            default: defaultValue,
            allowed,
            kind: info.kind,
            options: info.options,
            presets: info.presets,
          });
        }
      }
    }

    const { sourceLabel, sourceUrl } = parseAttribution(readme);
    const catInfo = catMap.get(slug) ?? { category: "Other", slot: "Task" };
    const meta = parseSimpleMetaYaml(path.join(dir, "meta.yaml"));
    const references = Array.isArray(meta.references)
      ? meta.references
          .map((refRel) => {
            const abs = path.join(dir, refRel);
            if (!fs.existsSync(abs)) return null;
            return { path: `tasks/${slug}/${refRel}`, content: fs.readFileSync(abs, "utf8") };
          })
          .filter(Boolean)
      : [];

    prompts.push({
      slug,
      kind: "task",
      title,
      summary,
      category: catInfo.category,
      slot: catInfo.slot,
      status: meta.status === "deprecated" ? "deprecated" : "active",
      supersededBy: meta.supersededBy ?? null,
      deprecationNote: meta.deprecationNote ?? null,
      sourceLabel,
      sourceUrl,
      updatedAt: gitLastDate(`tasks/${slug}`),
      primaryFile,
      primaryPath,
      readmeMd: readme,
      promptMd,
      verbatimMd,
      harnesses,
      params,
      references,
    });
  }

  const focusedWorkflows = [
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

  for (const [slug, title, summary, workflowRef] of focusedWorkflows) {
    const starterPath = `starters/${slug}.md`;
    prompts.push({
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
    });
  }

  const adapters = {};
  const adaptersDir = path.join(repoDir, "adapters");
  const adapterFiles = fs
    .readdirSync(adaptersDir)
    .filter((f) => f.endsWith(".md") && f !== "README.md" && f !== "_template.md")
    .sort((a, b) => a.localeCompare(b));

  for (const file of adapterFiles) {
    const slug = file.slice(0, -3);
    adapters[slug] = {
      slug,
      path: `adapters/${file}`,
      updatedAt: gitLastDate(`adapters/${file}`),
      content: readText(`adapters/${file}`),
    };
  }

  const rulesDocs = [];
  function addRule(relPath, group, customTitle, bindAction) {
    const abs = path.join(repoDir, relPath);
    const content = fs.readFileSync(abs, "utf8");
    const lines = content.split(/\r?\n/);
    const first = (lines[0] ?? path.basename(relPath, ".md")).replace(/^#\s*/, "").trim();
    const title = customTitle ?? first;
    rulesDocs.push({
      id: relPath,
      title,
      path: relPath,
      group,
      lines: lines.length,
      bytes: fs.statSync(abs).size,
      updatedAt: gitLastDate(relPath),
      content,
      bindAction: bindAction ?? null,
    });
  }

  addRule("prompts/ROOT.md", "Core rules", null, null);

  const refFiles = fs
    .readdirSync(path.join(repoDir, "prompts/references"))
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
  for (const f of refFiles) {
    addRule(`prompts/references/${f}`, "References", null, null);
  }

  const wfFiles = fs
    .readdirSync(path.join(repoDir, "prompts/workflows"))
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
  for (const f of wfFiles) {
    const stem = f.slice(0, -3);
    addRule(`prompts/workflows/${f}`, "Workflows", null, {
      type: "open-prompt",
      slug: `workflow-${stem}`,
      label: "Compose this workflow",
    });
  }

  for (const file of adapterFiles) {
    const slug = file.slice(0, -3);
    addRule(`adapters/${file}`, "Adapters", null, {
      type: "use-adapter",
      slug,
      label: `Use ${slug} adapter`,
    });
  }

  const wrapperTemplates = [
    ["standalone-universal.md", "Standalone universal starter"],
    ["self-contained.md", "Self-contained operating rules starter"],
    ["remote-fetch.md", "Remote fetch starter"],
    ["remote-fetch-with-adapter.md", "Remote fetch with adapter starter"],
    ["remote-fetch-task.md", "Remote fetch task starter"],
  ];
  for (const [name, customTitle] of wrapperTemplates) {
    addRule(`starters/${name}`, "Wrapper templates", customTitle, null);
  }

  const manifest = {
    repo: repoSlug,
    headSha,
    standalone,
    selfContained,
    remoteTask,
    adapters,
    prompts,
    rulesDocs,
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(
    `manifest: repo=${repoSlug} head=${headSha} prompts=${prompts.length} adapters=${adapterFiles.length} rules=${rulesDocs.length}\n`,
  );
}

buildManifest();
