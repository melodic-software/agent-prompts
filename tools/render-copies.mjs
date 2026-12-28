#!/usr/bin/env node
// Why: starters, task READMEs and the task catalog repeat ROOT.md and prompt.md, so the repeats are generated.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { runRenderer, syncOutputs } from "./lib/renderer.mjs";

const DEFAULT_RAW_BASE = "https://raw.githubusercontent.com/melodic-software/agent-prompts/main";
const BASE_PLACEHOLDER = "<PROMPTS_BASE_URL>";
const TASK_FOOTER = "\n---\n\n## Task\n\n<your task, goal, or question>\n";
const REQUIRED = "<required>";
const PARAM_LINE = /^- `([A-Z][A-Z0-9_]*)`: `([^`]+)`(?: \((.+)\))?$/;
const TABLE_CELL = /(?<!\\)\|/;
const FETCH_LINE = "Fetch and follow verbatim (complete raw text, no summarization or filtering):";

const readIfExists = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);

function findSection(lines, heading, isEnd) {
  let fenced = false;
  let start = -1;
  for (const [i, line] of lines.entries()) {
    if (line.startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    if (start >= 0 && isEnd(line)) return { start, end: i };
    if (start < 0 && line === heading) start = i;
  }
  return start < 0 ? null : { start, end: lines.length };
}

const isH2 = (line) => line.startsWith("## ");

function replaceSection(text, heading, isEnd, body, path) {
  const lines = text.split("\n");
  const found = findSection(lines, heading, isEnd);
  if (!found) throw new Error(`${path} missing '${heading}' section (Fix: restore the heading)`);
  lines.splice(found.start, found.end - found.start, ...body);
  return lines.join("\n");
}

function readCoreRules(root, rootPath) {
  const lines = root.split("\n");
  const askFirst = findSection(lines, "### Ask First", (line) => line.startsWith("#"));
  if (!askFirst || !lines.slice(askFirst.start, askFirst.end).some((l) => l.startsWith("- "))) {
    throw new Error(`${rootPath} has no Ask First stops (Fix: list them under '### Ask First')`);
  }
  const core = findSection(
    lines,
    "## Core Invariants",
    (line) => line === "## Symptom Triage" || line === "## Read When",
  );
  if (!core) {
    throw new Error(`${rootPath} missing '## Core Invariants' section (Fix: restore the heading)`);
  }
  return lines.slice(core.start, core.end);
}

function parseParams(promptMd, path) {
  const lines = promptMd.split("\n");
  const section = findSection(lines, "## Parameters", isH2);
  if (!section) return [];
  const entries = lines.slice(section.start, section.end).filter((line) => line.startsWith("- "));
  return entries.map((line) => {
    const [, name, defaultValue, detail] = PARAM_LINE.exec(line) ?? [];
    if (!name) {
      throw new Error(
        `malformed parameter in ${path}: ${line} (Fix: write - \`NAME\`: \`default\` (allowed values))`,
      );
    }
    if (!detail) {
      throw new Error(
        `parameter ${name} in ${path} has no allowed values (Fix: add them in (...))`,
      );
    }
    // Invariant: text after " — " instructs the agent, so only the text before it reaches the table.
    const allowed = detail.split(" — ")[0].replace(/^or /, `\`${defaultValue}\` or `);
    return { name, defaultValue, allowed };
  });
}

function renderParams(params) {
  const cell = (text) => text.replaceAll("|", "\\|");
  const rows = params.map(({ name, defaultValue, allowed }) => {
    const label = allowed[0].toUpperCase() + allowed.slice(1);
    return `| \`${name}\` | \`${cell(defaultValue)}\` | ${cell(label)} |`;
  });
  return [
    "## Parameters",
    "",
    "| Parameter | Default | Allowed Values / Format |",
    "| :--- | :--- | :--- |",
    ...rows,
    "",
  ];
}

function renderQuickUse({ slug, promptMd, hasVerbatim, harnesses, params }, rawBase) {
  const taskUrl = `${rawBase}/tasks/${slug}`;
  const original = hasVerbatim ? "; untouched original: [verbatim.md](verbatim.md)" : "";
  const intro = promptMd
    ? `Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**${original}):`
    : "Paste under `## Overrides` in [remote-fetch-task.md](../../starters/remote-fetch-task.md) or [standalone-universal.md](../../starters/standalone-universal.md), or at the start of any session (or open [verbatim.md](verbatim.md) and click **Copy raw file**):";
  const links = [`- Task: ${taskUrl}/${promptMd ? "prompt.md" : "verbatim.md"}`];
  if (promptMd?.includes("`Prompts base`")) links.unshift(`- Prompts base: \`${rawBase}/prompts\``);
  if (harnesses.length > 0) {
    links.push(`- Optional harness overlay: \`${taskUrl}/harnesses/<harness-slug>.md\``);
  }
  const required = params
    .filter((param) => param.defaultValue === REQUIRED)
    .map((param) => `- \`${param.name}\`: \`<${param.allowed.replaceAll("`", "")}>\``);
  const overrides = required.length > 0 ? ["", "## Overrides", "", ...required] : [];
  const block = ["```markdown", FETCH_LINE, "", ...links, ...overrides, "```"];
  return ["## Quick Use", "", intro, "", ...block, ""];
}

function readTask(tasksDir, slug) {
  const dir = join(tasksDir, slug);
  const promptPath = join(dir, "prompt.md");
  const promptMd = readIfExists(promptPath);
  const harnessDir = join(dir, "harnesses");
  const overlays = existsSync(harnessDir) ? readdirSync(harnessDir) : [];
  return {
    slug,
    promptMd,
    promptPath,
    hasVerbatim: existsSync(join(dir, "verbatim.md")),
    harnesses: overlays
      .filter((file) => file.endsWith(".md"))
      .map((file) => file.slice(0, -3))
      .sort(),
    params: promptMd ? parseParams(promptMd, promptPath) : [],
  };
}

function renderCatalogRow(line, header, task) {
  const cells = line.split(TABLE_CELL);
  const code = (names) => names.map((name) => `\`${name}\``).join(", ");
  const files = [task.promptMd && "prompt.md", task.hasVerbatim && "verbatim.md"].filter(Boolean);
  const noParams = task.promptMd ? "None" : "None (verbatim)";
  const generated = {
    Files: code(files),
    "Key Parameters": code(task.params.map((param) => param.name)) || noParams,
    "Harness Overlays": code(task.harnesses) || "None",
  };
  for (const [name, value] of Object.entries(generated)) cells[header.indexOf(name)] = ` ${value} `;
  return cells.join("|");
}

function renderCatalog(catalog, tasks, path) {
  let header = [];
  const lines = catalog.split("\n").map((line) => {
    if (line.startsWith("| Task Slice |")) {
      header = line.split("|").map((name) => name.trim());
      for (const name of ["Files", "Key Parameters", "Harness Overlays"]) {
        if (!header.includes(name)) throw new Error(`${path} has no ${name} column (Fix: add it)`);
      }
    }
    const task = tasks.get(/^\| \[[^\]]+\]\(([^)/]+)\/README\.md\) \|/.exec(line)?.[1]);
    return task && header.length > 0 ? renderCatalogRow(line, header, task) : line;
  });
  return lines.join("\n");
}

function createPlan(rawBases) {
  const errors = [];
  const outputs = [];
  const attempt = (action) => {
    try {
      return action();
    } catch (error) {
      errors.push(error.message);
      return null;
    }
  };
  const add = (path, source, render) => {
    const current = readIfExists(path);
    const base = rawBases.find((url) => current?.includes(`${url}/`)) ?? rawBases[0];
    const text = attempt(() => render(current, base));
    if (text !== null) outputs.push({ path, source, text });
  };
  return { errors, outputs, attempt, add };
}

function planStarters(plan, promptsDir, startersDir) {
  const rootPath = join(promptsDir, "ROOT.md");
  const root = readFileSync(rootPath, "utf8");
  plan.add(
    join(startersDir, "self-contained.md"),
    rootPath,
    (_current, base) => root.replaceAll(BASE_PLACEHOLDER, `${base}/prompts`) + TASK_FOOTER,
  );
  const path = join(startersDir, "standalone-universal.md");
  if (!existsSync(path)) return;
  const isFooter = (line) => line === "---";
  plan.add(path, rootPath, (current) =>
    replaceSection(current, "## Core Invariants", isFooter, readCoreRules(root, rootPath), path),
  );
}

function renderTaskReadme(current, task, base, path) {
  const text = replaceSection(current, "## Quick Use", isH2, renderQuickUse(task, base), path);
  if (task.params.length === 0) return text;
  return replaceSection(text, "## Parameters", isH2, renderParams(task.params), path);
}

function planTasks(plan, tasksDir) {
  const tasks = new Map();
  for (const entry of readdirSync(tasksDir, { withFileTypes: true })) {
    const path = join(tasksDir, entry.name, "README.md");
    if (!entry.isDirectory() || !existsSync(path)) continue;
    const task = plan.attempt(() => readTask(tasksDir, entry.name));
    if (!task) continue;
    tasks.set(entry.name, task);
    const source = task.promptMd ? task.promptPath : "its files";
    plan.add(path, source, (current, base) => renderTaskReadme(current, task, base, path));
  }
  const catalogPath = join(tasksDir, "README.md");
  if (existsSync(catalogPath)) {
    plan.add(catalogPath, "the task folders", (current) =>
      renderCatalog(current, tasks, catalogPath),
    );
  }
}

function run({ promptsDir, startersDir, tasksDir, rawBases, write = false }) {
  const plan = createPlan(rawBases);
  if (startersDir) planStarters(plan, promptsDir, startersDir);
  if (tasksDir) planTasks(plan, tasksDir);
  if (plan.errors.length > 0) return { errors: plan.errors };
  const forkFlag = rawBases[0] === DEFAULT_RAW_BASE ? "" : ` --raw-base-url ${rawBases[0]}`;
  const fix = `node tools/render-copies.mjs --write${forkFlag}`;
  return {
    errors: syncOutputs(plan.outputs, { write, fix }),
    summary: `copies\tfiles=${plan.outputs.length}`,
  };
}

function main() {
  runRenderer({
    options: {
      "prompts-dir": { type: "string", default: "prompts" },
      "starters-dir": { type: "string", default: "starters" },
      "tasks-dir": { type: "string", default: "tasks" },
      "raw-base-url": { type: "string", multiple: true, default: [DEFAULT_RAW_BASE] },
    },
    run: (values) =>
      run({
        promptsDir: values["prompts-dir"],
        startersDir: values["starters-dir"],
        tasksDir: values["tasks-dir"],
        rawBases: values["raw-base-url"],
        write: values.write,
      }),
  });
}

main();
