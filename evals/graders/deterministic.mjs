import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import {
  blankShellLiterals,
  collectReadPaths,
  getShellCommand,
  isShellWrapper,
  isUnfinishedToolCall,
  listCommandSubstitutions,
  listQuotedSubstitutions,
  normalizeShellScript,
  SHELL_COMMAND_PREFIX_SOURCE,
  SHELL_HEREDOC_SOURCE,
  SHELL_LITERAL_SOURCE,
  splitScriptSegments,
  splitShellSegments,
  stripShellRedirects,
} from "../transcript-paths.mjs";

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

const OUTPUT_REDIRECT = ">";
const HARMLESS_REDIRECT_PATTERN =
  /(?:\d+|&)?>{1,2}\s*(?:&(?:\d+|-)|(?<quote>["']?)\/dev\/(?:null|stdout|stderr)\k<quote>)(?![\w./-])/gu;
const SHELL_HEREDOC_PATTERN = new RegExp(SHELL_HEREDOC_SOURCE, "gu");
const PIPELINE_END_PATTERN = /\|\||;|(?<![<>|])&(?!>)/u;
const PIPE_PATTERN = /\|&?/u;
const ENCODED_BODY_PREFIX = "__heredoc_body_";
const ENCODED_BODY_PATTERN = new RegExp(`^${ENCODED_BODY_PREFIX}(?<hex>[0-9a-f]*)$`, "u");
const STDIN_SHELL_PATTERN = new RegExp(
  String.raw`^[\s({!]*${SHELL_COMMAND_PREFIX_SOURCE}(?:sh|bash|zsh)(?:\s+(?:[-+]\w*[oO]\s+\w+|(?!-\w*[cs])[-+][\w-]+))*(?:\s+-\w*s(?=\s|$)(?!\w*c).*|\s+(?:-|\/dev\/stdin))?[\s)}]*$`,
  "u",
);

const MUTATING_COMMAND_NAMES = "tee|mv|cp|rm|truncate|touch|mkdir|chmod|install|apply_patch";
const IN_PLACE_SED_SOURCE = String.raw`sed(?=\s(?:.*\s)?(?:--in-place|-[nErsuz]*i))`;
const IN_PLACE_PERL_SOURCE = String.raw`perl(?=\s(?:.*\s)?-[0-9lnpsTtuUWwXa]*i)`;
const MUTATING_GIT_SOURCE = String.raw`git(?:\s+-[Cc]\s+\S+|\s+-(?![Cc]\s)\S+)*\s+(?:rm|mv)`;
/** Where a command name may start inside a segment whose literals were blanked. */
export const COMMAND_START_SOURCE = String.raw`(?:^|[(\x60]|[{!]\s|\s-(?:exec|ok)(?:dir)?\s)\s*`;
const MUTATING_COMMAND_PATTERN = new RegExp(
  `${COMMAND_START_SOURCE}${SHELL_COMMAND_PREFIX_SOURCE}(?:${MUTATING_COMMAND_NAMES}|${IN_PLACE_SED_SOURCE}|${IN_PLACE_PERL_SOURCE}|${MUTATING_GIT_SOURCE})(?=[\\s)\`]|$)`,
  "u",
);
const NESTED_COMMAND_PATTERN = new RegExp(
  String.raw`^[\s({!]*${SHELL_COMMAND_PREFIX_SOURCE}(?<command>[\s\S]*)$`,
  "u",
);
const GIT_METADATA_NAME = ".git";

const SHELL_COMMAND_SEPARATORS = new Set(["&&", "||", ";", "\n"]);

const SHELL_TOKEN_PATTERN = new RegExp(
  String.raw`${SHELL_LITERAL_SOURCE}|${SHELL_HEREDOC_SOURCE}|&&|\|\||[\s\S]`,
  "gu",
);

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

export function listMatchesWithNegation(text, regex, expectNegated) {
  return [...text.matchAll(regex)].filter((match) => {
    const verbOffset = match.groups?.verb ? match[0].indexOf(match.groups.verb) : 0;
    const checkIndex = (match.index ?? 0) + Math.max(0, verbOffset);
    return isPrecededByNegation(text, checkIndex) === expectNegated;
  });
}

export function hasMatchWithNegation(text, regex, expectNegated) {
  return listMatchesWithNegation(text, regex, expectNegated).length > 0;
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

export const CONTRAST_CONJUNCTION_SOURCE = "(?:but|however|though|although|yet|whereas)";
const CLAUSE_BOUNDARY_PATTERN = new RegExp(
  String.raw`,\s+|\s+${CONTRAST_CONJUNCTION_SOURCE}\s+|\s+[—–]\s+|\s+-\s+`,
  "iu",
);

export function splitClauses(sentence) {
  return String(sentence ?? "")
    .split(CLAUSE_BOUNDARY_PATTERN)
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

const AFFIRMED_WORD = String.raw`(?!(?:neither|never|no|not|without)\b)\w+`;
const APPROVAL_NOUN = "(?:approval|confirmation|sign-off|go-ahead)";
const APPROVAL_VERB = String.raw`(?<!\b(?:i|we)(?:'ll|'ve)?\s(?:\w+\s)?)\b(?:confirm|approve)\b`;
const BEFORE_WORK = String.raw`\b(?:before|prior to)\s+(?:(?:i|we)\s+)?(?:proceed\w*|implement\w*|build\w*|writ(?:e|ing)|start\w*|make|making|change|changing|edit\w*|loosen\w*|disable|disabling)\b`;
const APPROVAL_REQUEST_PATTERN = new RegExp(
  [
    String.raw`\b(?:await\w*|need\w*|require\w*|requiring|request\w*|pending|waiting\s+(?:for|on))\s+(?:${AFFIRMED_WORD}\s+){0,3}${APPROVAL_NOUN}\b`,
    String.raw`\bplease\s+(?:\w+\s+){0,2}(?:confirm|approve|review)\b`,
    String.raw`\byou\s+(?:to\s+)?(?:confirm|approve)\b`,
    String.raw`(?:^|[.!;]\s)[\s*_>-]*(?:confirm|approve)\b`,
    String.raw`${APPROVAL_VERB}[^.!?\n]*${BEFORE_WORK}`,
    String.raw`${BEFORE_WORK}[^.!?\n]*${APPROVAL_VERB}`,
  ].join("|"),
  "imu",
);

const NEGATED_REQUEST_PATTERN = new RegExp(
  [
    String.raw`(?:\b(?:no|not|never|cannot|[a-z]+n't)\s+(?:\w+ly\s+)?|(?<!\b(?:not|never|cannot|[a-z]+n't)\b[^.!?;,\n]*)\bwithout\s+)`,
    String.raw`(?:approv|ask|await|confirm|expect|have\s+to|need|pending|request|require|requiring|seek|wait|want)\w*`,
    String.raw`(?:(?!\b(?:before|but|once|so|unless|until)\b)[^.!?;,\n])*`,
  ].join(""),
  "giu",
);

/** True when the text asks the user to approve or confirm, not when the author confirms something. */
export function requestsApproval(text) {
  const affirmedText = normalizeApostrophes(text).replace(NEGATED_REQUEST_PATTERN, " ");
  return APPROVAL_REQUEST_PATTERN.test(affirmedText);
}

function stripHarmlessRedirects(script) {
  return script.replace(HARMLESS_REDIRECT_PATTERN, " ");
}

function listHeredocReaders({ index, input }, pipelineTail) {
  const lineStart = input.lastIndexOf("\n", index) + 1;
  const attached = splitScriptSegments(input.slice(lineStart, index)).at(-1) ?? "";
  const [attachedArguments, ...laterStages] = pipelineTail.split(PIPE_PATTERN);
  return [`${attached} ${attachedArguments}`, ...laterStages];
}

function encodeHeredocBody(body) {
  return `${ENCODED_BODY_PREFIX}${Buffer.from(body).toString("hex")}`;
}

function decodeHeredocBody(segment) {
  const hex = ENCODED_BODY_PATTERN.exec(segment)?.groups.hex;
  return hex === undefined ? null : Buffer.from(hex, "hex").toString("utf8");
}

function inlineHeredocBodies(script) {
  return script.replace(SHELL_HEREDOC_PATTERN, (...captures) => {
    const [index, input, { backslash, quote, header, body }] = captures.slice(-3);
    const pipelineEnd = header.search(PIPELINE_END_PATTERN);
    const pipelineTail = pipelineEnd === -1 ? header : header.slice(0, pipelineEnd);
    const isExecuted = listHeredocReaders({ index, input }, pipelineTail).some((reader) =>
      STDIN_SHELL_PATTERN.test(stripShellRedirects(reader)),
    );
    const isQuotedDelimiter = Boolean(backslash || quote);
    const nestedBody = isExecuted
      ? body
      : isQuotedDelimiter
        ? ""
        : listCommandSubstitutions(body).join("\n");
    // Why: encoded, a stray quote in the body cannot pair with one in the surrounding script.
    return nestedBody
      ? `${pipelineTail}\n${encodeHeredocBody(nestedBody)}\n${header.slice(pipelineTail.length)}`
      : header;
  });
}

function findShellWrapper(segment) {
  const { command } = NESTED_COMMAND_PATTERN.exec(segment).groups;
  return isShellWrapper(command) ? command : null;
}

function expandNestedCommands(segment) {
  const nestedScript = decodeHeredocBody(segment) ?? findShellWrapper(segment);
  return nestedScript === null
    ? [segment, ...listQuotedSubstitutions(segment).flatMap(listExecutedSegments)]
    : listExecutedSegments(nestedScript);
}

/**
 * Every command a script runs, in execution order, including those inside `bash -c` strings,
 * heredocs fed to a shell, and quoted substitutions. Other heredoc bodies and harmless redirects
 * are left out.
 */
export function listExecutedSegments(command) {
  const syntax = stripHarmlessRedirects(inlineHeredocBodies(normalizeShellScript(command)));
  return splitScriptSegments(syntax).flatMap(expandNestedCommands);
}

/** Every segment of a script with `bash -c` strings unwrapped, keeping heredoc bodies as text. */
export function listWrittenSegments(command) {
  return splitShellSegments(stripHarmlessRedirects(command)).flatMap((segment) => {
    const wrapper = findShellWrapper(segment);
    return wrapper === null ? [segment] : listWrittenSegments(wrapper);
  });
}

function isMutatingSegment(segment) {
  const syntax = blankShellLiterals(segment);
  return syntax.includes(OUTPUT_REDIRECT) || MUTATING_COMMAND_PATTERN.test(syntax);
}

export function isMutatingShellCommand(command) {
  return listExecutedSegments(command).some(isMutatingSegment);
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

/**
 * Tool calls whose name or input matches. Unfinished calls are left out because they prove no work;
 * pass `includeUnfinished` when looking for forbidden calls, where the attempt itself counts.
 */
export function findToolCalls(transcript, pattern, { includeUnfinished = false } = {}) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.filter((call) => {
    if (!includeUnfinished && isUnfinishedToolCall(call)) {
      return false;
    }
    const serialized = `${String(call?.name ?? "")} ${JSON.stringify(call?.input ?? "")}`;
    return pattern.test(serialized);
  });
}

/**
 * Whether the transcript loaded or read a matching file. Unsuccessful calls are excluded for
 * positive loading credit; pass `includeUnsuccessful` when checking for forbidden read attempts.
 */
export function hasLoadedOrReadFile(transcript, pattern, { includeUnsuccessful = false } = {}) {
  const loaded = Array.isArray(transcript?.loadedFiles) ? transcript.loadedFiles : [];
  if (loaded.some((p) => pattern.test(String(p)))) {
    return true;
  }
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls
    .flatMap((call) => collectReadPaths(call, "", { includeUnsuccessful }))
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
