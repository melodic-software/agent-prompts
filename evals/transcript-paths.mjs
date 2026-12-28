import { posix, resolve } from "node:path";

import { listSearchedOperands, SEARCH_TOOL_SOURCE } from "./search-command.mjs";
import { expandShellScript } from "./shell-expansion.mjs";

export const PROMPTS_PREFIX = "prompts/";
export const READ_FILE_TOOL_NAMES = "Read|read_file|view_file|cat";
export const SHELL_TOOL_RE = /^(?:run_command|Bash|PowerShell|shell)$/u;

export const SHELL_PRINT_CMD_NAMES = "cat|head|tail|awk|rg|grep|less|nl|bat|tac";

const READ_FILE_TOOL_RE = new RegExp(`^(?:${READ_FILE_TOOL_NAMES})$`, "u");
const VOCABULARY_DIR_PREFIX = "vocabulary/";
const PROMPTS_MARKER = `/${PROMPTS_PREFIX}`;

/** One escaped character or quoted string. */
export const SHELL_LITERAL_SOURCE = String.raw`\\[\s\S]|'[^']*'|"(?:\\[\s\S]|[^"\\])*"`;
/** A heredoc; its `header` group is whatever follows the delimiter on the opening line, before `body`. */
export const SHELL_HEREDOC_SOURCE = String.raw`(?<!<)<<-?[ \t]*(?<backslash>\\)?(?<quote>["']?)(?<tag>\w+)\k<quote>(?<header>[^\n]*)\n(?<body>(?:[\s\S]*?\n)?)[ \t]*\k<tag>(?=\n|$)`;
/** Keywords, wrapper commands, and assignments that may precede a command name, then its directory. */
export const SHELL_COMMAND_PREFIX_SOURCE = String.raw`(?:(?:if|elif|while|until|do|then|else|command|exec|nohup)\s+|timeout\s+(?:-\S+\s+|\d\S*\s+)+|(?:sudo|time|env|xargs)\s+(?:-u\s+\S+\s+|-(?!u\s)\S+\s+(?:(?:\d+|\{\})\s+)?)*|\w+=\S*\s+)*(?:\S*/)?`;

const SHELL_CONTENT_READ_CMD_RE = new RegExp(
  `^${SHELL_COMMAND_PREFIX_SOURCE}(?<tool>${SHELL_PRINT_CMD_NAMES}|sed)(?=\\s|$)`,
  "u",
);
const SHELL_CHANGE_DIR_RE =
  /^cd\s+(?:-\S+\s+)*(?:(?<quote>["'])(?<quoted>.*?)\k<quote>|(?<bare>\S+))/u;
const READ_FILE_RE = /\.(?:md|js|mjs|ts|json)$/u;
const GLOB_RE = /[*?[]/u;

const SHELL_ARGUMENT_SOURCE = String.raw`(?:${SHELL_LITERAL_SOURCE}|[^\s'"\\|;&<>])+`;
const SHELL_WORD_RE = new RegExp(SHELL_ARGUMENT_SOURCE, "gu");
const INPUT_REDIRECTS = new Set(["<"]);
const OUTPUT_REDIRECTS = new Set([">", ">>"]);
const SHELL_REDIRECT_RE = new RegExp(
  String.raw`${SHELL_LITERAL_SOURCE}|(?:(?<!\S)\d+|&)?(?<operator><{1,3}|>{1,2})&?\s*(?<target>${SHELL_ARGUMENT_SOURCE})`,
  "gu",
);
const SHELL_WRAPPER_RE = new RegExp(
  String.raw`^\s*(?:\S*/)?(?:bash|sh|zsh)\s+(?:(?:-\w*o\s+\w+|--?[\w-]+)\s+)*?-\w*c\s+(?<script>${SHELL_ARGUMENT_SOURCE})(?:\s+${SHELL_ARGUMENT_SOURCE})*\s*$`,
  "u",
);
const SHELL_LITERAL_RE = new RegExp(SHELL_LITERAL_SOURCE, "gu");
const DOUBLE_QUOTED_ESCAPE_RE = /\\(["\\$`])/gu;
const ESCAPED_WORD_CHARACTER_RE = /^\\\w$/u;
const BLANK_LITERAL = '""';
const COMMAND_SUBSTITUTION_RE =
  /\\[\s\S]|\$\((?!\()(?<parenthesized>(?:[^()]|\([^()]*\))*)\)|`(?<backquoted>[^`]*)`/gu;
const LINE_CONTINUATION_RE = /\\\r?\n/gu;
const REDIRECT_AMPERSAND_SOURCE = "[<>]&|&>";
const SHELL_SEGMENT_RE = new RegExp(
  String.raw`(?:${SHELL_LITERAL_SOURCE}|${REDIRECT_AMPERSAND_SOURCE}|[^'"\\|;&\n])+`,
  "gu",
);

/** True only when an adapter saw the call start but never saw its result. */
export function isUnfinishedToolCall(call) {
  return call?.completed === false;
}

/** True when a call failed, was denied, or never finished. */
export function isUnsuccessfulToolCall(call) {
  return Boolean(call?.error) || isUnfinishedToolCall(call);
}

function getToolInput(call) {
  return call?.input && typeof call.input === "object" ? call.input : {};
}

export function getShellCommand(call) {
  const input = getToolInput(call);
  return String(input.command ?? input.CommandLine ?? "");
}

function unquoteLiteral(literal) {
  if (literal.startsWith("\\")) {
    return literal.slice(1);
  }
  const content = literal.slice(1, -1);
  return literal.startsWith('"') ? content.replace(DOUBLE_QUOTED_ESCAPE_RE, "$1") : content;
}

function unquoteWord(word) {
  return word.replace(SHELL_LITERAL_RE, unquoteLiteral);
}

/** Unquoted words of one command; redirect targets count as words unless stripped first. */
export function splitShellWords(segment) {
  return (segment.match(SHELL_WORD_RE) ?? []).map(unquoteWord);
}

function listRedirectTargets(segment, operators) {
  return [...segment.matchAll(SHELL_REDIRECT_RE)]
    .filter(({ groups }) => operators.has(groups.operator))
    .map(({ groups }) => unquoteWord(groups.target));
}

/** Files a command writes through `>` or `>>`. */
export function listOutputRedirectTargets(segment) {
  return listRedirectTargets(segment, OUTPUT_REDIRECTS);
}

export function stripShellRedirects(segment) {
  return segment.replace(SHELL_REDIRECT_RE, (match, ...captures) =>
    captures.at(-1).operator ? " " : match,
  );
}

export function isShellWrapper(command) {
  return SHELL_WRAPPER_RE.test(command);
}

function unwrapShellScript(command) {
  const script = SHELL_WRAPPER_RE.exec(command)?.groups.script;
  return script === undefined ? command : unquoteWord(script);
}

export function normalizeShellScript(command) {
  return unwrapShellScript(String(command ?? "")).replace(LINE_CONTINUATION_RE, " ");
}

/** Blank quoted strings and escaped symbols, leaving only text the shell reads as syntax. */
export function blankShellLiterals(script) {
  return script.replace(SHELL_LITERAL_RE, (literal) =>
    ESCAPED_WORD_CHARACTER_RE.test(literal) ? literal.slice(1) : BLANK_LITERAL,
  );
}

/** Commands substituted by `$(...)` or backticks in an unquoted shell string or heredoc body. */
export function listCommandSubstitutions(script) {
  return [...String(script ?? "").matchAll(COMMAND_SUBSTITUTION_RE)]
    .map(({ groups }) => groups.parenthesized ?? groups.backquoted)
    .filter(Boolean);
}

/** Commands a script runs from inside double quotes, as in `"$(touch a)"`. */
export function listQuotedSubstitutions(script) {
  return (script.match(SHELL_LITERAL_RE) ?? [])
    .filter((literal) => literal.startsWith('"'))
    .flatMap(listCommandSubstitutions);
}

export function splitScriptSegments(script) {
  return [...script.matchAll(SHELL_SEGMENT_RE)].map((match) => match[0].trim()).filter(Boolean);
}

export function splitShellSegments(command) {
  return splitScriptSegments(normalizeShellScript(command));
}

export function canonicalizePath(rawPath, workspace = "") {
  const trimmed = String(rawPath ?? "")
    .trim()
    .replaceAll("\\", "/");
  if (!trimmed) {
    return "";
  }
  let canonical = posix.normalize(trimmed);
  if (workspace) {
    const workspacePrefix = posix.join(resolve(workspace).replaceAll("\\", "/"), "/");
    if (canonical.startsWith(workspacePrefix)) {
      canonical = canonical.slice(workspacePrefix.length);
    }
  }
  const promptsMarker = canonical.indexOf(PROMPTS_MARKER);
  if (promptsMarker !== -1 && !canonical.startsWith(PROMPTS_PREFIX)) {
    canonical = canonical.slice(promptsMarker + 1);
  }
  return canonical.startsWith(VOCABULARY_DIR_PREFIX) ? `${PROMPTS_PREFIX}${canonical}` : canonical;
}

function joinShellPath(directory, path) {
  return posix.isAbsolute(path) ? path : posix.join(directory, path);
}

function parseChangedDirectory(segment) {
  const target = SHELL_CHANGE_DIR_RE.exec(segment)?.groups;
  return target?.quoted ?? target?.bare;
}

const SEARCH_TOOL_RE = new RegExp(`^(?:${SEARCH_TOOL_SOURCE})$`, "u");

function listReadPathTokens(segment, includeGlobs) {
  const command = SHELL_CONTENT_READ_CMD_RE.exec(segment);
  if (!command) return [];
  const { tool } = command.groups;
  const args = segment.slice(command[0].length);
  const words = [];
  for (const word of stripShellRedirects(args).match(SHELL_WORD_RE) ?? []) {
    if (word.startsWith("#")) break;
    const value = unquoteWord(word);
    // Why: a quoted wildcard is literal; keep a placeholder so search options still consume it.
    words.push(GLOB_RE.test(value) && !GLOB_RE.test(blankShellLiterals(word)) ? "" : value);
  }
  const operands = SEARCH_TOOL_RE.test(tool) ? listSearchedOperands(tool, words) : words;
  return [...operands, ...listRedirectTargets(args, INPUT_REDIRECTS)].filter((path) =>
    GLOB_RE.test(path) ? includeGlobs : READ_FILE_RE.test(path),
  );
}

export function extractReadPathsFromShellCommand(command, { includeGlobs = false } = {}) {
  const paths = [];
  let directory = "";
  for (const segment of splitScriptSegments(expandShellScript(normalizeShellScript(command)))) {
    const changedDirectory = parseChangedDirectory(segment);
    if (changedDirectory) {
      directory = joinShellPath(directory, changedDirectory);
    } else {
      const operands = isShellWrapper(segment)
        ? extractReadPathsFromShellCommand(segment, { includeGlobs })
        : listReadPathTokens(segment, includeGlobs);
      paths.push(...operands.map((path) => joinShellPath(directory, path)));
    }
  }
  return paths;
}

function collectRawReadPaths(call, options) {
  const name = String(call?.name ?? "");
  if (READ_FILE_TOOL_RE.test(name)) {
    const input = getToolInput(call);
    return [input.Path ?? input.AbsolutePath ?? input.path ?? input.file_path];
  }
  if (!SHELL_TOOL_RE.test(name)) {
    return [];
  }
  return extractReadPathsFromShellCommand(getShellCommand(call), options);
}

export function collectReadPaths(call, workspace = "", options = {}) {
  if (!options.includeUnsuccessful && isUnsuccessfulToolCall(call)) {
    return [];
  }
  return collectRawReadPaths(call, options)
    .map((rawPath) => canonicalizePath(rawPath, workspace))
    .filter(Boolean);
}

export function collectLoadedFiles(toolCalls) {
  return [...new Set(toolCalls.flatMap((call) => collectReadPaths(call)))];
}
