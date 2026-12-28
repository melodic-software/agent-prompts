import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { collectLoadedFiles } from "../transcript-paths.mjs";
import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  normalizeTranscript,
  resolveTimeoutMs,
} from "./base.mjs";

const execFileAsync = promisify(execFile);
const SKIP_GIT_REPO_CHECK_FLAG = "--skip-git-repo-check";
const FAILED_ITEM_STATUSES = new Set(["failed", "declined"]);

/** Thin CLI adapter for a local Codex-compatible non-interactive runner. */
export function createCodexAdapter(options = {}) {
  const binary = options.binary ?? "codex";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "codex",
    async run(request) {
      const started = Date.now();
      const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
      const args = buildCodexArgs(request, options);
      const { stdout } = await runner(binary, args, {
        cwd: request.workspace,
        timeout: timeoutMs,
        maxBuffer: 16 * 1024 * 1024,
        env: buildAdapterEnv(options, timeoutMs, started),
      });
      const parsed = parseCodexJsonl(stdout);
      return normalizeTranscript({
        ...parsed,
        durationMs: Date.now() - started,
      });
    },
  };
}

export function buildCodexArgs(request, options = {}) {
  const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
  const prompt = composeAdapterPrompt({
    prompt: request.prompt,
    instructionsFile: request.instructionsFile,
    control: request.control,
    timeoutMs,
  });
  const args = ["exec", "--json", SKIP_GIT_REPO_CHECK_FLAG];
  if (options.model) {
    args.push("--model", String(options.model));
  }
  if (options.effort) {
    args.push("--effort", String(options.effort));
  }
  args.push(prompt);
  return args;
}

export function parseCodexJsonl(stdout) {
  const lines = String(stdout ?? "")
    .trim()
    .split("\n")
    .filter(Boolean);
  const state = {
    items: new Map(),
    toolCalls: [],
    finalText: "",
    inputTokens: 0,
    outputTokens: 0,
    turns: 0,
  };

  for (const line of lines) {
    const row = parseJsonLine(line);
    if (!row) continue;
    recordTurnUsage(row, state);
    trackLatestItem(row.item ?? row, state.items);
  }
  for (const item of state.items.values()) {
    applyCodexItem(item, state);
  }

  if (!state.finalText && lines.length > 0 && state.toolCalls.length === 0) {
    state.finalText = String(stdout ?? "").trim();
  }

  return {
    finalText: state.finalText,
    toolCalls: state.toolCalls,
    loadedFiles: collectLoadedFiles(state.toolCalls),
    turns: state.turns || 1,
    tokens: { input: state.inputTokens, output: state.outputTokens },
  };
}

function parseJsonLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

function recordTurnUsage(row, state) {
  if (row?.type !== "turn.completed") return;
  state.turns += 1;
  state.inputTokens += Number(row?.usage?.input_tokens ?? 0);
  state.outputTokens += Number(row?.usage?.output_tokens ?? 0);
}

function trackLatestItem(item, items) {
  items.set(item?.id ?? `row:${items.size}`, item);
}

function describeItemFailure(item) {
  if (item?.error) {
    return { error: item.error };
  }
  if (item?.exit_code) {
    return { error: `exit code ${item.exit_code}` };
  }
  return FAILED_ITEM_STATUSES.has(item?.status) ? { error: `status ${item.status}` } : {};
}

function applyCodexItem(item, state) {
  const itemType = String(item?.type ?? "");
  if (itemType === "agent_message" || itemType === "message") {
    const text = extractMessageText(item);
    if (text) state.finalText = text;
    return;
  }
  if (itemType === "command_execution") {
    recordCommandExecution(item, state);
    return;
  }
  if (itemType === "file_change") {
    recordFileChanges(item, state);
    return;
  }
  if (itemType === "mcp_tool_call" || itemType === "tool_call" || itemType === "function_call") {
    recordToolCall(item, state);
  }
}

function recordCommandExecution(item, state) {
  state.toolCalls.push({
    name: "run_command",
    input: { command: String(item?.command ?? "") },
    output: item?.aggregated_output ?? "",
    ...describeItemFailure(item),
  });
}

function recordFileChanges(item, state) {
  const changes = Array.isArray(item?.changes) ? item.changes : [];
  for (const ch of changes) {
    state.toolCalls.push({
      name: "apply_patch",
      input: { path: ch?.path ?? "", kind: ch?.kind ?? "update" },
    });
  }
}

function recordToolCall(item, state) {
  const name = String(item?.tool ?? item?.name ?? "tool_call");
  const input = item?.arguments ?? item?.input ?? {};
  state.toolCalls.push({
    name,
    input,
    output: item?.result ?? item?.output,
    ...describeItemFailure(item),
  });
}

function extractMessageText(item) {
  if (typeof item?.text === "string") return item.text;
  if (typeof item?.message === "string") return item.message;
  if (Array.isArray(item?.content)) {
    return item.content
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .filter(Boolean)
      .join("\n");
  }
  return "";
}
