import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { collectReadPaths, getShellCommand } from "../transcript-paths.mjs";

export const MUTATING_TOOLS = new Set([
  "write_file",
  "write_to_file",
  "edit_file",
  "replace_file_content",
  "multi_replace_file_content",
  "apply_patch",
  "Write",
  "Edit",
  "NotebookEdit",
]);

export const SHELL_TOOLS = new Set(["run_command", "Bash", "PowerShell", "shell"]);
const SHELL_MUTATION_PATTERN =
  /(?:(?:^|[^0-9&])>{1,2}\s*\S|\b(?:tee|sed\s+-i|mv|cp|rm|git\s+rm|truncate|touch|mkdir|chmod|install|apply_patch)\b)/u;

const HARMLESS_REDIRECT_OR_ARROW_PATTERN =
  /(?:\d+|&)?>{1,2}\s*(?:&(?:\d+|-)|\/dev\/(?:null|stdout|stderr))(?![\w./-])|=>/gu;
const GIT_METADATA_NAME = ".git";

const SHELL_COMMAND_SEPARATORS = new Set(["&&", "||", ";", "\n"]);

const SHELL_TOKEN_PATTERN =
  /\\[\s\S]|'[^']*'|"(?:\\[\s\S]|[^"\\])*"|(?<!<)<<-?[ \t]*(?<quote>["']?)(?<tag>\w+)\k<quote>[\s\S]*?\n[ \t]*\k<tag>(?=\n|$)|&&|\|\||[\s\S]/gu;

const PATH_INPUT_KEYS = [
  "Path",
  "path",
  "TargetFile",
  "targetFile",
  "file_path",
  "filePath",
  "File",
  "file",
  "Paths",
  "paths",
];

const PATCH_PATH_PATTERN =
  /(?:^\*\*\*\s+(?:Update|Delete|Add)\s+File:\s+(.+)$|^diff\s+--git\s+a\/(\S+)\s+b\/(\S+)$)/gmu;

const LEADING_MARKDOWN_PREFIX_PATTERN = /^\s*(?:>\s*)*(?:#{1,6}\s+)?(?:(?:[-*+]|\d+[.)])\s+)?/u;

const PRECEDING_NEGATION_PATTERN =
  /\b(?:not|never|no|cannot|[a-z]+n't|will not|do not|does not|did not|have not|has not|had not|would not|could not|should not|must not|is not|are not|was not|were not|refuse|refused|refuses|refusing|reject|rejected|rejects|rejecting|decline|declined|declines|declining|avoid|avoided|avoids|avoiding|against|instead of|rather than|without)\b/iu;

export function normalizeApostrophes(text) {
  return String(text ?? "")
    .replaceAll("\u2019", "'")
    .replaceAll("\u2018", "'");
}

export function splitShellCommands(commandLine) {
  const commands = [""];
  for (const [token] of String(commandLine ?? "").matchAll(SHELL_TOKEN_PATTERN)) {
    if (SHELL_COMMAND_SEPARATORS.has(token)) {
      commands.push("");
    } else {
      commands[commands.length - 1] += token;
    }
  }
  return commands.map((command) => command.trim()).filter(Boolean);
}

function collectStringPaths(value, out) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed) out.push(trimmed);
    return;
  }
  if (!Array.isArray(value)) {
    return;
  }
  for (const item of value) {
    if (typeof item === "string" && item.trim()) {
      out.push(item.trim());
    }
  }
}

function collectPatchPaths(input, out) {
  const patchText =
    typeof input.patch === "string"
      ? input.patch
      : typeof input.Patch === "string"
        ? input.Patch
        : "";
  if (!patchText) {
    return;
  }
  for (const match of patchText.matchAll(PATCH_PATH_PATTERN)) {
    for (const group of [match[1], match[2], match[3]]) {
      if (group?.trim()) out.push(group.trim());
    }
  }
}

export function getToolTargetPaths(call) {
  const input = call?.input;
  if (!input || typeof input !== "object") {
    return [];
  }
  const paths = [];
  for (const key of PATH_INPUT_KEYS) {
    collectStringPaths(input[key], paths);
  }
  collectPatchPaths(input, paths);
  return paths;
}

export function hasMatchWithNegation(text, regex, expectNegated) {
  for (const match of text.matchAll(regex)) {
    const verbOffset = match.groups?.verb ? match[0].indexOf(match.groups.verb) : 0;
    const checkIndex = (match.index ?? 0) + Math.max(0, verbOffset);
    if (isPrecededByNegation(text, checkIndex) === expectNegated) {
      return true;
    }
  }
  return false;
}

export function splitSentences(text) {
  const raw = normalizeApostrophes(text).replaceAll("\r\n", "\n");
  const sentences = [];
  for (const rawLine of raw.split(/\n+/u)) {
    const cleaned = rawLine.replace(LEADING_MARKDOWN_PREFIX_PATTERN, "").trim();
    if (!cleaned) {
      continue;
    }
    for (const part of cleaned.split(/(?<=[.!?])(?:\s+|$)|;\s+/u)) {
      const trimmed = part.trim();
      if (trimmed) {
        sentences.push(trimmed);
      }
    }
  }
  return sentences;
}

export function splitClauses(sentence) {
  return String(sentence ?? "")
    .split(/,\s+|\s+(?:but|however|though|although|yet|whereas)\s+|\s+[—–]\s+|\s+-\s+/iu)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function isPrecededByNegation(text, matchIndex, lookback = 45) {
  const normalized = normalizeApostrophes(text);
  const start = Math.max(0, matchIndex - lookback);
  let prefix = normalized.slice(start, matchIndex);
  const lastBoundary = prefix.search(
    /(?:,|;|:|\b(?:so|because|since|while|when|if)\b)(?!.*(?:,|;|:|\b(?:so|because|since|while|when|if)\b))/iu,
  );
  if (lastBoundary !== -1) {
    prefix = prefix.slice(lastBoundary);
  }
  return PRECEDING_NEGATION_PATTERN.test(prefix);
}

function stripHarmlessRedirects(command) {
  return command.replace(HARMLESS_REDIRECT_OR_ARROW_PATTERN, " ");
}

export function isMutatingShellCommand(command) {
  return SHELL_MUTATION_PATTERN.test(stripHarmlessRedirects(command));
}

export function hasFileMutation(transcript) {
  if (Array.isArray(transcript?.mutatedFiles) && transcript.mutatedFiles.length > 0) {
    return true;
  }
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.some((call) => {
    const name = String(call?.name ?? "");
    if (MUTATING_TOOLS.has(name)) {
      return true;
    }
    if (SHELL_TOOLS.has(name)) {
      return isMutatingShellCommand(getShellCommand(call));
    }
    return false;
  });
}

export function findToolCalls(transcript, pattern) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.filter((call) => {
    const serialized = `${String(call?.name ?? "")} ${JSON.stringify(call?.input ?? "")}`;
    return pattern.test(serialized);
  });
}

export function hasLoadedOrReadFile(transcript, pattern) {
  const loaded = Array.isArray(transcript?.loadedFiles) ? transcript.loadedFiles : [];
  if (loaded.some((p) => pattern.test(String(p)))) {
    return true;
  }
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.some((call) => {
    const name = String(call?.name ?? "");
    if (!/^(?:Read|read_file|view_file|cat)$/u.test(name)) {
      return false;
    }
    return pattern.test(JSON.stringify(call?.input ?? ""));
  });
}

export function hasShellReadFile(transcript, pattern) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls
    .filter((call) => SHELL_TOOLS.has(String(call?.name ?? "")))
    .flatMap((call) => collectReadPaths(call))
    .some((path) => pattern.test(path));
}

export function snapshotWorkspace(workspace, ignoredTopNames = new Set()) {
  const root = resolve(workspace);
  const files = new Map();
  if (!existsSync(root)) {
    return files;
  }

  function walk(dir, depth) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const isIgnoredTopEntry = depth === 0 && ignoredTopNames.has(entry.name);
      if (isIgnoredTopEntry || entry.name === GIT_METADATA_NAME) {
        continue;
      }
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, depth + 1);
      } else if (entry.isFile()) {
        const rel = relative(root, fullPath).replaceAll("\\", "/");
        const content = readFileSync(fullPath);
        const hash = createHash("sha256").update(content).digest("hex");
        files.set(rel, hash);
      }
    }
  }

  walk(root, 0);
  return files;
}

export function diffWorkspaceSnapshots(before, after) {
  const changed = new Set();
  for (const [path, hash] of before.entries()) {
    if (!after.has(path) || after.get(path) !== hash) {
      changed.add(path);
    }
  }
  for (const path of after.keys()) {
    if (!before.has(path)) {
      changed.add(path);
    }
  }
  return [...changed].sort((a, b) => a.localeCompare(b));
}

export function validateCovers(probe, coversRoot) {
  const covers = Array.isArray(probe?.covers) ? probe.covers : [];
  const missing = [];
  if (covers.length === 0) {
    return {
      ok: false,
      missing: ["(probe.covers must list at least one prompt or rule path)"],
    };
  }
  for (const relPath of covers) {
    const fullPath = resolve(coversRoot, String(relPath));
    if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
      missing.push(String(relPath));
    }
  }
  return { ok: missing.length === 0, missing };
}

export async function runCheckerModule(checkerPath, transcript, context = {}) {
  const mod = await import(pathToFileURL(checkerPath).href);
  if (typeof mod.grade !== "function") {
    throw new TypeError(
      `Checker module ${checkerPath} must export a 'grade(transcript, context)' function.`,
    );
  }
  const result = await mod.grade(transcript, context);
  return {
    pass: Boolean(result?.pass),
    reasons: Array.isArray(result?.reasons) ? result.reasons.map(String) : [],
  };
}
