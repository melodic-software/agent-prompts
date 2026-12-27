import { posix, resolve } from "node:path";

/**
 * Shared vocabulary for reading a transcript: which tool calls return file contents, and what
 * canonical path each one read. Adapters and graders both use it so they never disagree.
 */

export const PROMPTS_PREFIX = "prompts/";
export const READ_FILE_TOOL_NAMES = "Read|read_file|view_file|cat";
export const SHELL_TOOL_RE = /^(?:run_command|Bash|PowerShell|shell)$/u;

/** Commands that print file contents. `sed` is left out because it only reads without `-i`. */
export const SHELL_PRINT_CMD_NAMES = "cat|head|tail|awk|rg|grep|less|nl|bat|tac";

const READ_FILE_TOOL_RE = new RegExp(`^(?:${READ_FILE_TOOL_NAMES})$`, "u");
const VOCABULARY_DIR_PREFIX = "vocabulary/";
const PROMPTS_MARKER = `/${PROMPTS_PREFIX}`;

const SHELL_CONTENT_READ_CMD_RE = new RegExp(
  `^(?:(?:do|then|else|sudo|time)\\s+|\\w+=\\S*\\s+)*(?:\\S*/)?(?:${SHELL_PRINT_CMD_NAMES}|sed)(?=\\s|$)`,
  "u",
);
const SHELL_CHANGE_DIR_RE =
  /^cd\s+(?:-\S+\s+)*(?:(?<quote>["'])(?<quoted>.*?)\k<quote>|(?<bare>\S+))/u;
const PATH_TOKEN_RE = /[\w./-]+\.(?:md|js|mjs|ts|json)(?![\w./~-])/gu;

const SHELL_WRAPPER_RE =
  /^\s*(?:\S*\/)?(?:bash|sh|zsh)\s+-\w*c\s+(?<quote>["'])(?<script>[\s\S]*)\k<quote>\s*$/u;
const LINE_CONTINUATION_RE = /\\\r?\n/gu;
const SHELL_SEGMENT_RE = /(?:'[^']*'|"(?:\\[\s\S]|[^"\\])*"|\\[\s\S]|[^'"\\|;&\n])+/gu;

function isFailedToolCall(call) {
  return Boolean(call?.error);
}

function getToolInput(call) {
  return call?.input && typeof call.input === "object" ? call.input : {};
}

export function getShellCommand(call) {
  const input = getToolInput(call);
  return String(input.command ?? input.CommandLine ?? "");
}

function unwrapShellScript(command) {
  const wrapped = SHELL_WRAPPER_RE.exec(command)?.groups;
  if (!wrapped) {
    return command;
  }
  return wrapped.quote === '"'
    ? wrapped.script.replace(/\\(["\\$`])/gu, "$1")
    : wrapped.script.replaceAll("'\\''", "'");
}

/** Splits a command line into its simple commands without splitting inside quoted arguments. */
export function splitShellSegments(command) {
  const script = unwrapShellScript(String(command ?? "")).replace(LINE_CONTINUATION_RE, " ");
  return [...script.matchAll(SHELL_SEGMENT_RE)].map((match) => match[0].trim()).filter(Boolean);
}

/** Returns one spelling per file, relative to the workspace or its `prompts/` tree. */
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

function extractShellReadPaths(command) {
  const paths = [];
  let directory = "";
  for (const segment of splitShellSegments(command)) {
    const changedDirectory = parseChangedDirectory(segment);
    if (changedDirectory) {
      directory = joinShellPath(directory, changedDirectory);
    } else if (SHELL_CONTENT_READ_CMD_RE.test(segment)) {
      const tokens = segment.match(PATH_TOKEN_RE) ?? [];
      paths.push(...tokens.map((path) => joinShellPath(directory, path)));
    }
  }
  return paths;
}

function collectRawReadPaths(call) {
  const name = String(call?.name ?? "");
  if (READ_FILE_TOOL_RE.test(name)) {
    const input = getToolInput(call);
    return [input.Path ?? input.AbsolutePath ?? input.path ?? input.file_path];
  }
  if (!SHELL_TOOL_RE.test(name)) {
    return [];
  }
  return extractShellReadPaths(getShellCommand(call));
}

/** Canonical paths whose contents a successful tool call returned. */
export function collectReadPaths(call, workspace = "") {
  if (isFailedToolCall(call)) {
    return [];
  }
  return collectRawReadPaths(call)
    .map((rawPath) => canonicalizePath(rawPath, workspace))
    .filter(Boolean);
}

export function collectLoadedFiles(toolCalls) {
  return [...new Set(toolCalls.flatMap((call) => collectReadPaths(call)))];
}
