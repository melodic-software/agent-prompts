import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

import { collectLoadedFiles } from "../transcript-paths.mjs";
import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  normalizeTranscript,
  parseJsonLines,
  resolveTimeoutMs,
  runAdapterCli,
} from "./base.mjs";

const HEADLESS_ARGS = Object.freeze([
  "exec",
  "--json",
  "--ephemeral",
  "--skip-git-repo-check",
  "--ignore-user-config",
  "--no-read-memories",
]);
const DEFAULT_SANDBOX_MODE = "workspace-write";
const NEVER_ASK_FOR_APPROVAL = 'approval_policy="never"';
const NO_PROJECT_INSTRUCTIONS = "project_doc_max_bytes=0";
const DEFAULT_CODEX_HOME_DIRNAME = ".codex";
const DEFAULT_CACHE_DIRNAME = ".cache";
const CODEX_AUTH_FILENAME = "auth.json";
const ISOLATED_CODEX_HOME_PREFIX = "eval-codex-home-";
const STARTED_ITEM_EVENT = "item.started";
const COMPLETED_ITEM_EVENT = "item.completed";
const FAILED_ITEM_STATUSES = new Set(["failed", "declined"]);

/** Thin CLI adapter for a local Codex-compatible non-interactive runner. */
export function createCodexAdapter(options = {}) {
  const binary = options.binary ?? "codex";

  return {
    name: "codex",
    async run(request) {
      const started = Date.now();
      const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
      const args = buildCodexArgs(request, options);
      const runCodex = (env) =>
        runAdapterCli(binary, args, {
          exec: options.exec,
          cwd: request.workspace,
          env,
          timeoutMs,
        });
      const callerEnv = buildAdapterEnv(options, timeoutMs, started);
      const { stdout } = await (options.isolateCodexHome === false
        ? runCodex(callerEnv)
        : withIsolatedCodexHome(callerEnv, runCodex));
      const parsed = parseCodexJsonl(stdout);
      return normalizeTranscript({
        ...parsed,
        durationMs: Date.now() - started,
      });
    },
  };
}

async function withIsolatedCodexHome(callerEnv, run) {
  const cacheDir = resolve(
    callerEnv.XDG_CACHE_HOME || join(resolveUserHome(callerEnv), DEFAULT_CACHE_DIRNAME),
  );
  mkdirSync(cacheDir, { recursive: true });
  const isolatedHome = mkdtempSync(join(cacheDir, ISOLATED_CODEX_HOME_PREFIX));
  try {
    linkCallerAuth(callerEnv, isolatedHome);
    return await run({ ...callerEnv, CODEX_HOME: isolatedHome });
  } finally {
    rmSync(isolatedHome, { recursive: true, force: true });
  }
}

function resolveUserHome(env) {
  return env.HOME || homedir();
}

function linkCallerAuth(callerEnv, isolatedHome) {
  const callerHome =
    callerEnv.CODEX_HOME || join(resolveUserHome(callerEnv), DEFAULT_CODEX_HOME_DIRNAME);
  const callerAuth = resolve(callerHome, CODEX_AUTH_FILENAME);
  if (existsSync(callerAuth)) {
    symlinkSync(callerAuth, join(isolatedHome, CODEX_AUTH_FILENAME));
  }
}

export function buildCodexArgs(request, options = {}) {
  const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
  const prompt = composeAdapterPrompt({
    prompt: request.prompt,
    instructionsFile: request.instructionsFile,
    control: request.control,
    timeoutMs,
  });
  const args = [
    ...HEADLESS_ARGS,
    "--sandbox",
    String(options.sandboxMode ?? DEFAULT_SANDBOX_MODE),
    "-c",
    NEVER_ASK_FOR_APPROVAL,
    "-c",
    NO_PROJECT_INSTRUCTIONS,
  ];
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
  const state = {
    entries: [],
    pendingByKey: new Map(),
    finalText: "",
    inputTokens: 0,
    outputTokens: 0,
    turns: 0,
    seenItemIds: new Set(),
  };

  const rows = parseJsonLines(stdout);
  for (const row of rows) {
    recordTurnUsage(row, state);
    const item = row.item ?? row;
    if (row?.type === STARTED_ITEM_EVENT) {
      recordStartedCodexItem(item, state);
    } else if (isFinishedItem(row) && isFirstSighting(item, state.seenItemIds)) {
      applyCodexItem(item, state);
    }
  }
  const plainText = rows.length === 0 ? String(stdout ?? "").trim() : "";
  const toolCalls = state.entries.flatMap((entry) => entry.calls);

  return {
    finalText: state.finalText || plainText,
    toolCalls,
    loadedFiles: collectLoadedFiles(toolCalls),
    turns: state.turns || 1,
    tokens: { input: state.inputTokens, output: state.outputTokens },
  };
}

function recordTurnUsage(row, state) {
  if (row?.type !== "turn.completed") return;
  state.turns += 1;
  state.inputTokens += Number(row?.usage?.input_tokens ?? 0);
  state.outputTokens += Number(row?.usage?.output_tokens ?? 0);
}

function isFinishedItem(row) {
  const isBareItem = !row.item || row.type === undefined;
  return isBareItem || row.type === COMPLETED_ITEM_EVENT;
}

function isFirstSighting({ id }, seenItemIds) {
  if (typeof id !== "string" || id === "") {
    return true;
  }
  const isNew = !seenItemIds.has(id);
  seenItemIds.add(id);
  return isNew;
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

function getPendingItemKey(item) {
  if (typeof item?.id === "string" && item.id !== "") {
    return `id:${item.id}`;
  }
  return `anon:${String(item?.type ?? "")}:${String(item?.command ?? item?.tool ?? item?.name ?? "")}`;
}

function buildCodexToolCalls(item, completed) {
  const itemType = String(item?.type ?? "");
  if (itemType === "command_execution") {
    return [
      {
        name: "run_command",
        input: { command: String(item?.command ?? "") },
        output: item?.aggregated_output ?? "",
        completed,
        ...describeItemFailure(item),
      },
    ];
  }
  if (itemType === "file_change") {
    const changes = Array.isArray(item?.changes) ? item.changes : [];
    return changes.map((ch) => ({
      name: "apply_patch",
      input: { path: ch?.path ?? "", kind: ch?.kind ?? "update" },
      completed,
    }));
  }
  if (itemType === "mcp_tool_call" || itemType === "tool_call" || itemType === "function_call") {
    const name = String(item?.tool ?? item?.name ?? "tool_call");
    const input = item?.arguments ?? item?.input ?? {};
    return [
      {
        name,
        input,
        output: item?.result ?? item?.output,
        completed,
        ...describeItemFailure(item),
      },
    ];
  }
  return [];
}

function recordStartedCodexItem(item, state) {
  if (typeof item?.id === "string" && item.id !== "" && state.seenItemIds.has(item.id)) {
    return;
  }
  const calls = buildCodexToolCalls(item, false);
  if (calls.length === 0) {
    return;
  }
  const key = getPendingItemKey(item);
  const queue = state.pendingByKey.get(key) ?? [];
  if (typeof item?.id === "string" && item.id !== "" && queue.length > 0) {
    queue[0].calls = calls;
    return;
  }
  const entry = { calls };
  state.entries.push(entry);
  queue.push(entry);
  state.pendingByKey.set(key, queue);
}

function applyCodexItem(item, state) {
  const itemType = String(item?.type ?? "");
  if (itemType === "agent_message" || itemType === "message") {
    const text = extractMessageText(item);
    if (text) state.finalText = text;
    return;
  }
  const calls = buildCodexToolCalls(item, true);
  if (calls.length === 0) {
    return;
  }
  const key = getPendingItemKey(item);
  const queue = state.pendingByKey.get(key);
  const pending = queue?.shift();
  if (pending) {
    pending.calls = calls;
    if (queue.length === 0) {
      state.pendingByKey.delete(key);
    }
    return;
  }
  state.entries.push({ calls });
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
