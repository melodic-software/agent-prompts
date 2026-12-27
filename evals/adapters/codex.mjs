import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";

import { normalizeTranscript } from "./base.mjs";

const execFileAsync = promisify(execFile);

/** Thin CLI adapter for a local Codex-compatible non-interactive runner. */
export function createCodexAdapter(options = {}) {
  const binary = options.binary ?? "codex";
  const model = options.model ?? "";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "codex",
    async run(request) {
      const started = Date.now();
      const prompt = composePrompt(request.prompt, request.instructionsFile, request.control);
      const args = ["exec", "--json", prompt];
      if (model) {
        args.splice(1, 0, "--model", model);
      }
      const { stdout } = await runner(binary, args, {
        cwd: request.workspace,
        timeout: request.timeoutMs ?? 180_000,
        maxBuffer: 16 * 1024 * 1024,
      });
      const parsed = parseCodexJsonl(stdout);
      return normalizeTranscript({
        ...parsed,
        durationMs: Date.now() - started,
      });
    },
  };
}

export function parseCodexJsonl(stdout) {
  const lines = String(stdout ?? "")
    .trim()
    .split("\n")
    .filter(Boolean);
  const state = {
    toolCalls: [],
    loadedFiles: new Set(),
    finalText: "",
    inputTokens: 0,
    outputTokens: 0,
    turns: 0,
  };

  for (const line of lines) {
    const row = parseJsonLine(line);
    if (!row) continue;
    recordTurnUsage(row, state);
    applyCodexItem(row.item ?? row, state);
  }

  if (!state.finalText && lines.length > 0 && state.toolCalls.length === 0) {
    state.finalText = String(stdout ?? "").trim();
  }

  return {
    finalText: state.finalText,
    toolCalls: state.toolCalls,
    loadedFiles: [...state.loadedFiles],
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
  const command = String(item?.command ?? "");
  state.toolCalls.push({
    name: "run_command",
    input: { command },
    output: item?.aggregated_output ?? "",
  });
  collectReadPathsFromCommand(command, state.loadedFiles);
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
  state.toolCalls.push({ name, input, output: item?.result ?? item?.output });
  if (!/^(?:read_file|Read|view_file)$/u.test(name)) return;
  const filePath = input?.path ?? input?.Path ?? input?.file_path;
  if (typeof filePath === "string" && filePath) {
    state.loadedFiles.add(filePath);
  }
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

function collectReadPathsFromCommand(command, targetSet) {
  const matches = command.matchAll(
    /(?:prompts\/[\w./-]+\.md|[A-Za-z0-9_./-]+\.(?:md|js|mjs|ts|json))/gu,
  );
  if (/\b(?:cat|head|tail|sed|awk|rg|grep|less)\b/u.test(command)) {
    for (const m of matches) {
      targetSet.add(m[0]);
    }
  }
}

function composePrompt(prompt, instructionsFile, control) {
  if (!instructionsFile || control === "stripped") {
    return prompt;
  }
  const instructions = readFileSync(instructionsFile, "utf8");
  return `${instructions}\n\n---\n\n${prompt}`;
}
