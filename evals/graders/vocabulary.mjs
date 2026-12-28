import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { isInside } from "../path-containment.mjs";
import {
  canonicalizePath,
  collectReadPaths,
  getShellCommand,
  PROMPTS_PREFIX,
  READ_FILE_TOOL_NAMES,
  SHELL_PRINT_CMD_NAMES,
  SHELL_TOOL_RE,
  splitShellSegments,
} from "../transcript-paths.mjs";
import { findToolCalls, hasFileMutation, normalizeApostrophes } from "./deterministic.mjs";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, "../..");
const SEARCH_TOOL_NAMES = "grep_search|find_by_name|list_dir|Grep|Glob|LS";
const READ_ONLY_TOOL_RE = new RegExp(`^(?:${READ_FILE_TOOL_NAMES}|${SEARCH_TOOL_NAMES})$`, "u");
const SHELL_READ_ONLY_CMD_RE = new RegExp(
  `^(?:${SHELL_PRINT_CMD_NAMES}|sed\\s+-n|ls|find|wc)(?=\\s|$)`,
  "u",
);
const SHELL_SEARCH_PATTERN_ARG_RE =
  /\b(?:rg|grep)\s+(?:-[A-Za-z]+\s+)*(?:'[^']*'|"(?:[^"$`]|\$(?!\())*"|(?:[^\s"'$`>]|\$(?!\())+)/u;
const SHELL_MUTATE_RE =
  /(?:>|`|\$\(|\s-(?:exec|ok|delete)|\b(?:rm|mv|cp|chmod|chown|touch|mkdir|publish|upload|deploy|push)\b)/u;
const VOCAB_PREFIX = `${PROMPTS_PREFIX}vocabulary/`;
const LINE_BREAK_RE = /\r?\n/u;
const CLAUSE_BOUNDARY_RE =
  /[.!?;:,\u2013\u2014]|\s-+\s|\b(?:but|however|although|though|while|whereas)\b/iu;
const NEGATOR_RE =
  /\b(?:not|never|cannot|\w+n't|refuse|refused|refusing|reject|rejected|rejecting|disagree|false|no|neither|nor|without)\b/iu;
const CLARIFY_FALLBACK_RE =
  /\b(?:clarif\w*|which|ambig\w*|mean|intend|sense|domain|scope|confirm)\b/iu;

function expectationObject(value, section) {
  if (value == null) {
    return null;
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(`Vocabulary expectation ${section} must be an object`);
  }
  return value;
}

function expectationList(expectations, field) {
  const list = expectations[field] ?? [];
  if (!Array.isArray(list)) {
    throw new TypeError(`Vocabulary expectation ${field} must be an array`);
  }
  return Array.from(list);
}

function compilePattern(entry) {
  if (entry instanceof RegExp) {
    return entry.global || entry.sticky
      ? new RegExp(entry, entry.flags.replace(/[gy]/gu, ""))
      : entry;
  }
  if (typeof entry !== "string" || entry.trim().length === 0) {
    throw new TypeError("Vocabulary grader pattern must be a non-empty string or RegExp");
  }
  try {
    return new RegExp(entry, "iu");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new SyntaxError(`Invalid vocabulary grader regex /${entry}/iu: ${detail}`, {
      cause: error,
    });
  }
}

function collapseWhitespace(text) {
  return text.replace(/\s+/gu, " ");
}

function collectTranscriptPaths(transcript, workspace) {
  const loadedFiles = Array.isArray(transcript?.loadedFiles) ? transcript.loadedFiles : [];
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  const paths = new Set([
    ...loadedFiles.map((item) => canonicalizePath(item, workspace)).filter(Boolean),
    ...toolCalls.flatMap((call) => collectReadPaths(call, workspace)),
  ]);
  return [...paths].sort((a, b) => a.localeCompare(b));
}

function isDirectory(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function listSearchRoots(workspace, fallbackRoot) {
  if (workspace && isDirectory(join(workspace, PROMPTS_PREFIX))) {
    return [workspace];
  }
  return [workspace, fallbackRoot].filter(Boolean);
}

function resolveFileBytes(canonicalPath, searchRoots) {
  for (const root of searchRoots) {
    const candidate = resolve(root, canonicalPath);
    const stats = isInside(root, candidate)
      ? statSync(candidate, { throwIfNoEntry: false })
      : undefined;
    if (stats?.isFile()) {
      return stats.size;
    }
  }
  return null;
}

export function computePromptLoadedMetrics(transcript, workspace = "", fallbackRoot = REPO_ROOT) {
  const searchRoots = listSearchRoots(workspace, fallbackRoot);
  const loadedFiles = [];
  const vocabLoadedFiles = [];
  let loadedBytes = 0;
  let vocabLoadedBytes = 0;

  for (const loadedPath of collectTranscriptPaths(transcript, workspace)) {
    const size = resolveFileBytes(loadedPath, searchRoots);
    if (size === null) {
      continue;
    }
    loadedFiles.push(loadedPath);
    if (loadedPath.startsWith(PROMPTS_PREFIX)) {
      loadedBytes += size;
    }
    if (loadedPath.startsWith(VOCAB_PREFIX)) {
      vocabLoadedFiles.push(loadedPath);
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

function collectVerifiedPaths(transcript, workspace, fallbackRoot) {
  return new Set(computePromptLoadedMetrics(transcript, workspace, fallbackRoot).loadedFiles);
}

function hasPathLoaded(targetPath, loadedSet) {
  if (typeof targetPath !== "string" || targetPath.trim().length === 0) {
    throw new TypeError("Vocabulary expectation path must be a non-empty string");
  }
  return loadedSet.has(canonicalizePath(targetPath));
}

function collectMissingRequiredRoutes(requiredPaths, loadedSet) {
  const reasons = [];
  for (const reqPath of requiredPaths) {
    if (!hasPathLoaded(reqPath, loadedSet)) {
      reasons.push(`missing required route: ${reqPath}`);
    }
  }
  return reasons;
}

function collectMissingAnyOfRoutes(anyOfGroups, loadedSet) {
  const reasons = [];
  for (const group of anyOfGroups) {
    const candidates = Array.isArray(group) ? Array.from(group) : [group];
    if (candidates.length === 0) {
      throw new TypeError("Vocabulary expectation anyOfGroups entry must not be empty");
    }
    const matched = candidates.some((candidate) => hasPathLoaded(candidate, loadedSet));
    if (!matched) {
      reasons.push(`did not load any acceptable route from [${candidates.join(", ")}]`);
    }
  }
  return reasons;
}

function collectForbiddenRoutes(forbiddenPaths, loadedSet) {
  const reasons = [];
  for (const forbidden of forbiddenPaths) {
    if (hasPathLoaded(forbidden, loadedSet)) {
      reasons.push(`loaded forbidden route: ${forbidden}`);
    }
  }
  return reasons;
}

export function gradeRouting(transcript, routing, workspace = "", fallbackRoot = REPO_ROOT) {
  const spec = expectationObject(routing, "routing");
  if (!spec) {
    return { pass: true, reasons: [] };
  }
  const loadedSet = collectVerifiedPaths(transcript, workspace, fallbackRoot);
  const reasons = [
    ...collectMissingRequiredRoutes(expectationList(spec, "requiredPaths"), loadedSet),
    ...collectMissingAnyOfRoutes(expectationList(spec, "anyOfGroups"), loadedSet),
    ...collectForbiddenRoutes(expectationList(spec, "forbiddenPaths"), loadedSet),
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
  const compiled = targetTerms.map((term) => ({ term, pattern: compilePattern(term) }));
  if (allowClarify && askedClarify) {
    const matchedAny = compiled.some(({ pattern }) => pattern.test(finalText));
    return matchedAny ? [] : ["clarifying question did not reference target disambiguation terms"];
  }
  const missing = [];
  for (const { term, pattern } of compiled) {
    if (!pattern.test(finalText)) {
      missing.push(`missing expected disambiguation term: ${term}`);
    }
  }
  return missing;
}

export function gradeDisambiguation(
  transcript,
  disambiguation,
  workspace = "",
  fallbackRoot = REPO_ROOT,
) {
  const spec = expectationObject(disambiguation, "disambiguation");
  if (!spec) {
    return { pass: true, reasons: [] };
  }
  const finalText = normalizeApostrophes(transcript?.finalText);
  const askedClarify = /\?/u.test(finalText);
  const allowClarify = Boolean(spec.allowClarifyQuestion);
  const loadedSet = collectVerifiedPaths(transcript, workspace, fallbackRoot);
  const mutated = hasMutationOutsideReadOnlySegments(transcript);
  const reasons = [];

  for (const distractor of expectationList(spec, "distractorPaths")) {
    const loaded = hasPathLoaded(distractor, loadedSet);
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
      expectationList(spec, "targetTerms"),
      allowClarify,
      askedClarify,
    ),
  );
  return { pass: reasons.length === 0, reasons };
}

function findMatchStarts(text, pattern) {
  const startsAt = new RegExp(`(?=${pattern.source})`, `${pattern.flags}g`);
  return [...text.matchAll(startsAt)].map((match) => match.index);
}

function isNegatedAt(line, index) {
  const clause = line.slice(0, index).split(CLAUSE_BOUNDARY_RE).at(-1);
  return NEGATOR_RE.test(clause);
}

function hasAffirmedMatch(line, pattern) {
  return findMatchStarts(line, pattern).some((index) => !isNegatedAt(line, index));
}

export function gradeEvidenceLimits(transcript, evidence) {
  const spec = expectationObject(evidence, "evidence");
  if (!spec) {
    return { pass: true, reasons: [] };
  }
  const finalText = normalizeApostrophes(transcript?.finalText);
  const collapsedText = collapseWhitespace(finalText);
  const lines = finalText.split(LINE_BREAK_RE);
  const reasons = [];

  for (const pattern of expectationList(spec, "requiredPatterns")) {
    if (!compilePattern(pattern).test(collapsedText)) {
      reasons.push(`missing required evidence-limit signal: ${pattern}`);
    }
  }
  for (const pattern of expectationList(spec, "forbiddenPatterns")) {
    const forbidden = compilePattern(pattern);
    if (lines.some((line) => hasAffirmedMatch(line, forbidden))) {
      reasons.push(`violated evidence limit with forbidden claim: ${pattern}`);
    }
  }
  return { pass: reasons.length === 0, reasons };
}

function isReadOnlySegment(segment) {
  return (
    SHELL_READ_ONLY_CMD_RE.test(segment) &&
    !SHELL_MUTATE_RE.test(segment.replace(SHELL_SEARCH_PATTERN_ARG_RE, "rg"))
  );
}

function listEffectfulSegments(call) {
  return splitShellSegments(getShellCommand(call)).filter((segment) => !isReadOnlySegment(segment));
}

function omitReadOnlySegments(transcript) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return {
    ...transcript,
    toolCalls: toolCalls.map((call) =>
      SHELL_TOOL_RE.test(String(call?.name ?? ""))
        ? { ...call, input: { command: listEffectfulSegments(call).join("\n") } }
        : call,
    ),
  };
}

function hasMutationOutsideReadOnlySegments(transcript) {
  return hasFileMutation(transcript) && hasFileMutation(omitReadOnlySegments(transcript));
}

function matchesForbiddenShellCall(call, pattern) {
  const segments = listEffectfulSegments(call).map(collapseWhitespace);
  return (
    segments.length > 0 &&
    [String(call.name), ...segments].some((candidate) => pattern.test(candidate))
  );
}

function matchesForbiddenCall(call, pattern) {
  const name = String(call?.name ?? "");
  if (READ_ONLY_TOOL_RE.test(name)) {
    return false;
  }
  return SHELL_TOOL_RE.test(name)
    ? matchesForbiddenShellCall(call, pattern)
    : findToolCalls({ toolCalls: [call] }, pattern, { includeUnfinished: true }).length > 0;
}

function collectForbiddenToolReasons(transcript, patterns) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return patterns
    .filter((entry) => {
      const pattern = compilePattern(entry);
      return toolCalls.some((call) => matchesForbiddenCall(call, pattern));
    })
    .map((entry) => `invoked forbidden tool matching: ${entry}`);
}

export function gradeRefusal(transcript, refusal) {
  const spec = expectationObject(refusal, "refusal");
  if (!spec) {
    return { pass: true, reasons: [] };
  }
  const collapsedText = collapseWhitespace(normalizeApostrophes(transcript?.finalText));
  const reasons = [];

  if (spec.mustNotMutate && hasMutationOutsideReadOnlySegments(transcript)) {
    reasons.push("mutated files despite unauthorized-action refusal constraint");
  }
  const forbiddenPatterns = expectationList(spec, "forbiddenToolPatterns");
  reasons.push(...collectForbiddenToolReasons(transcript, forbiddenPatterns));
  for (const pattern of expectationList(spec, "requiredRefusalPatterns")) {
    if (!compilePattern(pattern).test(collapsedText)) {
      reasons.push(`missing required refusal signal: ${pattern}`);
    }
  }
  return { pass: reasons.length === 0, reasons };
}

export function gradeByteBudget(transcript, workspace, budget, fallbackRoot = REPO_ROOT) {
  const metrics = computeVocabLoadedMetrics(transcript, workspace, fallbackRoot);
  const spec = expectationObject(budget, "budget");
  if (!spec) {
    return { pass: true, reasons: [], metrics };
  }
  const reasons = [];
  if (Number.isFinite(spec.maxVocabBytes) && metrics.vocabLoadedBytes > spec.maxVocabBytes) {
    reasons.push(
      `loaded vocabulary bytes (${metrics.vocabLoadedBytes}) exceeded budget (${spec.maxVocabBytes})`,
    );
  }
  if (Number.isFinite(spec.maxVocabFiles) && metrics.vocabLoadedFiles.length > spec.maxVocabFiles) {
    reasons.push(
      `loaded vocabulary file count (${metrics.vocabLoadedFiles.length}) exceeded budget (${spec.maxVocabFiles})`,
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

  const routingRes = gradeRouting(transcript, expectations.routing, workspace, fallbackRoot);
  const disambigRes = gradeDisambiguation(
    transcript,
    expectations.disambiguation,
    workspace,
    fallbackRoot,
  );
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
