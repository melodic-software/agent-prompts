import { collectLoadedFiles } from "../transcript-paths.mjs";
import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  isStrippedControl,
  normalizeTranscript,
  parseJsonLines,
  parseJsonObject,
  resolveTimeoutMs,
  runAdapterCli,
} from "./base.mjs";

const NO_SETTING_SOURCES = "";
const HEADLESS_ARGS = Object.freeze([
  "--output-format",
  "stream-json",
  "--verbose",
  "--no-session-persistence",
  "--setting-sources",
  NO_SETTING_SOURCES,
]);
const DEFAULT_PERMISSION_MODE = "acceptEdits";
const UNATTENDED_PERMISSION_MODE = "bypassPermissions";
const OPTION_PREFIX = "-";
const END_OF_OPTIONS = "--";

/**
 * Thin CLI adapter invoking a local Claude-compatible headless runner when explicitly
 * selected by an operator. Never invoked in offline tests or CI.
 */
export function createClaudeAdapter(rawOptions = {}) {
  const options = { ...rawOptions, permissionMode: resolvePermissionMode(rawOptions) };
  const binary = options.binary ?? "claude";

  return {
    name: "claude",
    async run(request) {
      const started = Date.now();
      const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
      const { stdout } = await runAdapterCli(binary, buildClaudeArgs(request, options), {
        exec: options.exec,
        cwd: request.workspace,
        env: buildAdapterEnv(options, timeoutMs, started),
        timeoutMs,
      });
      return normalizeTranscript({
        ...parseClaudeStreamJson(stdout),
        durationMs: Date.now() - started,
      });
    },
  };
}

function resolvePermissionMode({ permissionMode, autoApprove }) {
  if (autoApprove !== true) {
    return permissionMode ?? DEFAULT_PERMISSION_MODE;
  }
  if (permissionMode && permissionMode !== UNATTENDED_PERMISSION_MODE) {
    throw new Error(
      `--auto-approve conflicts with --permission-mode ${permissionMode}; pass only one of them.`,
    );
  }
  return UNATTENDED_PERMISSION_MODE;
}

export function buildClaudeArgs(request, options = {}) {
  const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
  const prompt = composeAdapterPrompt({
    prompt: request.prompt,
    instructionsFile: request.instructionsFile,
    control: request.control,
    timeoutMs,
    includeInstructionsFile: false,
  });
  const optionArgs = [...HEADLESS_ARGS, "--permission-mode", resolvePermissionMode(options)];
  if (options.model) {
    optionArgs.push("--model", String(options.model));
  }
  if (options.effort) {
    optionArgs.push("--effort", String(options.effort));
  }
  if (request.instructionsFile && !isStrippedControl(request.control)) {
    optionArgs.push("--append-system-prompt-file", request.instructionsFile);
  }
  return prompt.startsWith(OPTION_PREFIX)
    ? ["-p", ...optionArgs, END_OF_OPTIONS, prompt]
    : ["-p", prompt, ...optionArgs];
}

/** Parse `stream-json` events or one `json` document, or return plain output as the final text. */
export function parseClaudeStreamJson(stdout) {
  const events = parseClaudeEvents(stdout);
  const state = { toolCallsById: new Map(), lastAssistantText: "", result: null };
  for (const event of events) {
    applyClaudeEvent(event, state);
  }
  const toolCalls = [...state.toolCallsById.values(), ...listOrEmpty(state.result?.toolCalls)];
  const loadedFiles = [...collectLoadedFiles(toolCalls), ...listOrEmpty(state.result?.loadedFiles)];
  const plainText = events.length === 0 ? String(stdout ?? "").trim() : "";
  return {
    finalText: state.result?.result ?? (state.lastAssistantText || plainText),
    toolCalls,
    loadedFiles: [...new Set(loadedFiles)],
    turns: state.result?.num_turns ?? 1,
    tokens: sumTokens(state.result?.usage),
  };
}

function listOrEmpty(value) {
  return Array.isArray(value) ? value : [];
}

function parseClaudeEvents(stdout) {
  const documentEvents = [parseJsonObject(stdout)].flat().filter(isClaudeEvent);
  return documentEvents.length > 0 ? documentEvents : parseJsonLines(stdout);
}

function isClaudeEvent(value) {
  return Boolean(value) && (typeof value.type === "string" || isResultEvent(value));
}

function isResultEvent({ type, result }) {
  return type === "result" || (!type && typeof result === "string");
}

function applyClaudeEvent(event, state) {
  if (isResultEvent(event)) {
    state.result = event;
    return;
  }
  const blocks = listOrEmpty(event.message?.content);
  if (event.type === "assistant") {
    recordAssistantBlocks(blocks, state);
  }
  if (event.type === "user") {
    recordToolResults(blocks, state.toolCallsById);
  }
}

function recordAssistantBlocks(blocks, state) {
  for (const { type, id, name, input } of blocks) {
    if (type === "tool_use") {
      state.toolCallsById.set(id, { name, input, completed: false });
    }
  }
  const text = blocks
    .filter(({ type }) => type === "text")
    .map((block) => block.text)
    .join("\n");
  state.lastAssistantText = text || state.lastAssistantText;
}

function recordToolResults(blocks, toolCallsById) {
  for (const { type, tool_use_id: toolUseId, is_error: isError, content } of blocks) {
    const call = toolCallsById.get(toolUseId);
    if (type !== "tool_result" || !call) {
      continue;
    }
    call.completed = true;
    if (isError) {
      call.error = content || "tool call failed";
    }
  }
}

function sumTokens(usage = {}) {
  return {
    input:
      Number(usage.input_tokens ?? 0) +
      Number(usage.cache_creation_input_tokens ?? 0) +
      Number(usage.cache_read_input_tokens ?? 0),
    output: Number(usage.output_tokens ?? 0),
  };
}
