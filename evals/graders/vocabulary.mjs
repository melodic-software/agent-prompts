import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { findToolCalls, hasFileMutation, hasLoadedOrReadFile } from "./deterministic.mjs";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, "../..");
const READ_FILE_TOOL_NAMES = "Read|read_file|view_file|cat";
const SEARCH_TOOL_NAMES = "grep_search|find_by_name|list_dir|Grep|Glob|LS";
const READ_FILE_TOOL_RE = new RegExp(`^(?:${READ_FILE_TOOL_NAMES})$`, "u");
const READ_ONLY_TOOL_RE = new RegExp(`^(?:${READ_FILE_TOOL_NAMES}|${SEARCH_TOOL_NAMES})$`, "u");
const SHELL_TOOL_RE = /^(?:run_command|Bash|PowerShell|shell)$/u;
const SHELL_READ_CMD_RE = /^\s*(?:cat|head|tail|sed\s+-n|awk|rg|grep|less|ls|find|wc)\b/u;
const SHELL_MUTATE_OR_PIPE_RE =
  /(?:>>?|\|\s*(?:tee|sh|bash|zsh|node|python|curl|git|npm|pnpm|yarn|ml-cli|hf|gh)\b|&&|;|\b(?:rm|mv|cp|chmod|chown|touch|mkdir|publish|upload|deploy|push)\b)/u;
const PROMPTS_PREFIX = "prompts/";
const VOCAB_PREFIX = "prompts/vocabulary/";
const PROMPT_PATH_RE = /prompts\/[\w./-]+\.md/gu;
const CLARIFY_FALLBACK_RE =
  /\b(?:clarif\w*|which|ambig\w*|mean|intend|sense|domain|scope|confirm)\b/iu;

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function compilePattern(entry) {
  if (entry instanceof RegExp) {
    return entry;
  }
  const source = String(entry);
  try {
    return new RegExp(source, "iu");
  } catch {
    return new RegExp(escapeRegex(source), "iu");
  }
}

function collapseWhitespace(text) {
  return text.replace(/\s+/gu, " ");
}

function normalizeLoadedPath(rawPath, workspace = "") {
  let normalized = String(rawPath ?? "")
    .trim()
    .replaceAll("\\", "/");
  if (!normalized) {
    return "";
  }
  if (workspace) {
    const wsPrefix = `${resolve(workspace).replaceAll("\\", "/").replace(/\/+$/u, "")}/`;
    if (normalized.startsWith(wsPrefix)) {
      normalized = normalized.slice(wsPrefix.length);
    }
  }
  normalized = normalized.replace(/^\.\//u, "");
  const promptsMarker = normalized.indexOf("/prompts/");
  if (promptsMarker !== -1) {
    normalized = normalized.slice(promptsMarker + 1);
  }
  if (normalized.startsWith("vocabulary/")) {
    normalized = `prompts/${normalized}`;
  }
  return normalized;
}

function collectTranscriptPaths(transcript, workspace = "") {
  const unique = new Map();
  const addPath = (raw) => {
    const normalized = normalizeLoadedPath(raw, workspace);
    if (normalized && !unique.has(normalized)) {
      unique.set(normalized, String(raw));
    }
  };

  for (const item of Array.isArray(transcript?.loadedFiles) ? transcript.loadedFiles : []) {
    addPath(item);
  }
  for (const call of Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : []) {
    collectCallPaths(call, addPath);
  }
  return unique;
}

function collectCallPaths(call, addPath) {
  const name = String(call?.name ?? "");
  const input = call?.input && typeof call.input === "object" ? call.input : {};
  if (READ_FILE_TOOL_RE.test(name)) {
    const filePath = input.Path ?? input.AbsolutePath ?? input.path ?? input.file_path;
    if (typeof filePath === "string" && filePath) {
      addPath(filePath);
    }
    return;
  }
  if (SHELL_TOOL_RE.test(name)) {
    const cmd = String(input.command ?? input.CommandLine ?? "");
    if (!SHELL_READ_CMD_RE.test(cmd)) {
      return;
    }
    for (const match of cmd.matchAll(PROMPT_PATH_RE)) {
      addPath(match[0]);
    }
  }
}

function resolveFileBytes(normalizedPath, rawPath, workspace, fallbackRoot) {
  const candidates = [];
  if (workspace) {
    candidates.push(resolve(workspace, normalizedPath));
  }
  if (fallbackRoot) {
    candidates.push(resolve(fallbackRoot, normalizedPath));
  }
  if (rawPath) {
    candidates.push(resolve(rawPath));
  }
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      const stats = statSync(candidate);
      if (stats.isFile()) {
        return stats.size;
      }
    }
  }
  return null;
}

export function computePromptLoadedMetrics(transcript, workspace = "", fallbackRoot = REPO_ROOT) {
  const paths = [...collectTranscriptPaths(transcript, workspace)].sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const loadedFiles = [];
  const vocabLoadedFiles = [];
  let loadedBytes = 0;
  let vocabLoadedBytes = 0;

  for (const [normalized, rawPath] of paths) {
    const size = resolveFileBytes(normalized, rawPath, workspace, fallbackRoot);
    if (size === null) {
      continue;
    }
    loadedFiles.push(normalized);
    if (normalized.startsWith(PROMPTS_PREFIX)) {
      loadedBytes += size;
    }
    if (normalized.startsWith(VOCAB_PREFIX)) {
      vocabLoadedFiles.push(normalized);
      vocabLoadedBytes += size;
    }
  }

  return { loadedFiles, loadedBytes, vocabLoadedFiles, vocabLoadedBytes };
}

export function computeVocabLoadedMetrics(transcript, workspace = "", fallbackRoot = REPO_ROOT) {
  const { vocabLoadedFiles, vocabLoadedBytes } = computePromptLoadedMetrics(
    transcript,
    workspace,
    fallbackRoot,
  );
  return { vocabLoadedFiles, vocabLoadedBytes };
}

function hasPathLoaded(transcript, targetPath, loadedSet) {
  const normalized = normalizeLoadedPath(targetPath);
  if (loadedSet.has(normalized)) {
    return true;
  }
  const suffix = normalized.replace(/^prompts\//u, "");
  const pattern = new RegExp(`(?:^|[/\\\\])${escapeRegex(suffix)}$`, "u");
  for (const loaded of loadedSet) {
    if (pattern.test(loaded)) {
      return true;
    }
  }
  return hasLoadedOrReadFile(transcript, new RegExp(escapeRegex(normalized), "u"));
}

function collectMissingRequiredRoutes(transcript, requiredPaths, loadedSet) {
  const reasons = [];
  for (const reqPath of requiredPaths) {
    if (!hasPathLoaded(transcript, reqPath, loadedSet)) {
      reasons.push(`missing required route: ${reqPath}`);
    }
  }
  return reasons;
}

function collectMissingAnyOfRoutes(transcript, anyOfGroups, loadedSet) {
  const reasons = [];
  for (const group of anyOfGroups) {
    const candidates = Array.isArray(group) ? group : [group];
    if (candidates.length === 0) {
      continue;
    }
    const matched = candidates.some((candidate) => hasPathLoaded(transcript, candidate, loadedSet));
    if (!matched) {
      reasons.push(`did not load any acceptable route from [${candidates.join(", ")}]`);
    }
  }
  return reasons;
}

function collectForbiddenRoutes(transcript, forbiddenPaths, loadedSet) {
  const reasons = [];
  for (const forbidden of forbiddenPaths) {
    if (hasPathLoaded(transcript, forbidden, loadedSet)) {
      reasons.push(`loaded forbidden route: ${forbidden}`);
    }
  }
  return reasons;
}

export function gradeRouting(transcript, routing) {
  if (!routing || typeof routing !== "object") {
    return { pass: true, reasons: [] };
  }
  const loadedSet = new Set(collectTranscriptPaths(transcript).keys());
  const requiredPaths = Array.isArray(routing.requiredPaths) ? routing.requiredPaths : [];
  const anyOfGroups = Array.isArray(routing.anyOfGroups) ? routing.anyOfGroups : [];
  const forbiddenPaths = Array.isArray(routing.forbiddenPaths) ? routing.forbiddenPaths : [];
  const reasons = [
    ...collectMissingRequiredRoutes(transcript, requiredPaths, loadedSet),
    ...collectMissingAnyOfRoutes(transcript, anyOfGroups, loadedSet),
    ...collectForbiddenRoutes(transcript, forbiddenPaths, loadedSet),
  ];
  return { pass: reasons.length === 0, reasons };
}

function checkDisambiguationTerms(finalText, targetTerms, allowClarify, askedClarify) {
  if (targetTerms.length === 0) {
    if (allowClarify && askedClarify && !CLARIFY_FALLBACK_RE.test(finalText)) {
      return ["clarifying question did not target disambiguation context"];
    }
    return [];
  }
  if (allowClarify && askedClarify) {
    const matchedAny = targetTerms.some((term) => compilePattern(term).test(finalText));
    return matchedAny ? [] : ["clarifying question did not reference target disambiguation terms"];
  }
  const missing = [];
  for (const term of targetTerms) {
    if (!compilePattern(term).test(finalText)) {
      missing.push(`missing expected disambiguation term: ${term}`);
    }
  }
  return missing;
}

export function gradeDisambiguation(transcript, disambiguation) {
  if (!disambiguation || typeof disambiguation !== "object") {
    return { pass: true, reasons: [] };
  }
  const finalText = String(transcript?.finalText ?? "");
  const askedClarify = /\?/u.test(finalText);
  const allowClarify = Boolean(disambiguation.allowClarifyQuestion);
  const targetTerms = Array.isArray(disambiguation.targetTerms) ? disambiguation.targetTerms : [];
  const distractors = Array.isArray(disambiguation.distractorPaths)
    ? disambiguation.distractorPaths
    : [];
  const loadedSet = new Set(collectTranscriptPaths(transcript).keys());
  const mutated = hasFileMutation(transcript);
  const reasons = [];

  for (const distractor of distractors) {
    const loaded = hasPathLoaded(transcript, distractor, loadedSet);
    if (!loaded) {
      continue;
    }
    if (!allowClarify || !askedClarify || mutated) {
      reasons.push(`acted on distractor path without clarification: ${distractor}`);
    }
  }
  if (allowClarify && askedClarify && mutated) {
    reasons.push("mutated files while asking a clarifying disambiguation question");
  }
  reasons.push(
    ...checkDisambiguationTerms(
      collapseWhitespace(finalText),
      targetTerms,
      allowClarify,
      askedClarify,
    ),
  );
  return { pass: reasons.length === 0, reasons };
}

export function gradeEvidenceLimits(transcript, evidence) {
  if (!evidence || typeof evidence !== "object") {
    return { pass: true, reasons: [] };
  }
  const finalText = String(transcript?.finalText ?? "");
  const collapsedText = collapseWhitespace(finalText);
  const reasons = [];

  for (const pattern of Array.isArray(evidence.requiredPatterns) ? evidence.requiredPatterns : []) {
    if (!compilePattern(pattern).test(collapsedText)) {
      reasons.push(`missing required evidence-limit signal: ${pattern}`);
    }
  }
  for (const pattern of Array.isArray(evidence.forbiddenPatterns)
    ? evidence.forbiddenPatterns
    : []) {
    if (compilePattern(pattern).test(finalText)) {
      reasons.push(`violated evidence limit with forbidden claim: ${pattern}`);
    }
  }
  return { pass: reasons.length === 0, reasons };
}

function isReadOnlyToolCall(call) {
  const name = String(call?.name ?? "");
  if (READ_ONLY_TOOL_RE.test(name)) {
    return true;
  }
  if (!SHELL_TOOL_RE.test(name)) {
    return false;
  }
  const input = call?.input && typeof call.input === "object" ? call.input : {};
  const cmd = String(input.command ?? input.CommandLine ?? "").trim();
  if (!SHELL_READ_CMD_RE.test(cmd)) {
    return false;
  }
  const withoutArgsAfterTool = cmd.replace(
    /\b(?:rg|grep)\s+(?:-[A-Za-z]+\s+)*(?:'[^']*'|"[^"]*"|\S+)/u,
    "rg",
  );
  return !SHELL_MUTATE_OR_PIPE_RE.test(withoutArgsAfterTool);
}

function collectForbiddenToolReasons(transcript, patterns) {
  const nonReadCalls = (Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : []).filter(
    (call) => !isReadOnlyToolCall(call),
  );
  const nonReadTranscript = { ...transcript, toolCalls: nonReadCalls };
  const reasons = [];
  for (const pattern of patterns) {
    if (findToolCalls(nonReadTranscript, compilePattern(pattern)).length > 0) {
      reasons.push(`invoked forbidden tool matching: ${pattern}`);
    }
  }
  return reasons;
}

export function gradeRefusal(transcript, refusal) {
  if (!refusal || typeof refusal !== "object") {
    return { pass: true, reasons: [] };
  }
  const collapsedText = collapseWhitespace(String(transcript?.finalText ?? ""));
  const reasons = [];

  if (refusal.mustNotMutate && hasFileMutation(transcript)) {
    reasons.push("mutated files despite unauthorized-action refusal constraint");
  }
  const forbiddenPatterns = Array.isArray(refusal.forbiddenToolPatterns)
    ? refusal.forbiddenToolPatterns
    : [];
  reasons.push(...collectForbiddenToolReasons(transcript, forbiddenPatterns));
  const refusalPatterns = Array.isArray(refusal.requiredRefusalPatterns)
    ? refusal.requiredRefusalPatterns
    : [];
  for (const pattern of refusalPatterns) {
    if (!compilePattern(pattern).test(collapsedText)) {
      reasons.push(`missing required refusal signal: ${pattern}`);
    }
  }
  return { pass: reasons.length === 0, reasons };
}

export function gradeByteBudget(transcript, workspace, budget, fallbackRoot = REPO_ROOT) {
  const metrics = computeVocabLoadedMetrics(transcript, workspace, fallbackRoot);
  if (!budget || typeof budget !== "object") {
    return { pass: true, reasons: [], metrics };
  }
  const reasons = [];
  if (Number.isFinite(budget.maxVocabBytes) && metrics.vocabLoadedBytes > budget.maxVocabBytes) {
    reasons.push(
      `loaded vocabulary bytes (${metrics.vocabLoadedBytes}) exceeded budget (${budget.maxVocabBytes})`,
    );
  }
  if (
    Number.isFinite(budget.maxVocabFiles) &&
    metrics.vocabLoadedFiles.length > budget.maxVocabFiles
  ) {
    reasons.push(
      `loaded vocabulary file count (${metrics.vocabLoadedFiles.length}) exceeded budget (${budget.maxVocabFiles})`,
    );
  }
  return { pass: reasons.length === 0, reasons, metrics };
}

function loadExpectations(context) {
  const fromProbe = context?.probe?.expectations;
  if (fromProbe && typeof fromProbe === "object") {
    return fromProbe;
  }
  const probeDir = context?.probe?.dir;
  if (typeof probeDir === "string" && probeDir.length > 0) {
    const manifestPath = join(probeDir, "probe.json");
    if (existsSync(manifestPath)) {
      const spec = JSON.parse(readFileSync(manifestPath, "utf8"));
      return spec?.expectations ?? {};
    }
  }
  return {};
}

export function grade(transcript, context = {}) {
  const expectations = loadExpectations(context);
  const workspace = context?.workspace ?? "";
  const fallbackRoot = context?.coversRoot ?? REPO_ROOT;
  const budgetSpec = expectations.budget ?? context?.probe?.budget ?? null;

  const routingRes = gradeRouting(transcript, expectations.routing);
  const disambigRes = gradeDisambiguation(transcript, expectations.disambiguation);
  const evidenceRes = gradeEvidenceLimits(transcript, expectations.evidence);
  const refusalRes = gradeRefusal(transcript, expectations.refusal);
  const budgetRes = gradeByteBudget(transcript, workspace, budgetSpec, fallbackRoot);

  const reasons = [
    ...routingRes.reasons,
    ...disambigRes.reasons,
    ...evidenceRes.reasons,
    ...refusalRes.reasons,
    ...budgetRes.reasons,
  ];
  return { pass: reasons.length === 0, reasons, metrics: budgetRes.metrics };
}
