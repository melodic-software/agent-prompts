import { execFile } from "node:child_process";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  normalizeTranscript,
  resolveTimeoutMs,
} from "./base.mjs";

const execFileAsync = promisify(execFile);
const READ_TOOL_RE = /^(?:read_file|view_file|Read)$/u;
const SHELL_READ_CMD_RE = /\b(?:cat|head|tail|sed|awk|rg|grep|less)\b/u;
const PATH_TOKEN_RE = /(?:prompts\/[\w./-]+\.md|[A-Za-z0-9_./-]+\.(?:md|js|mjs|ts|json))/gu;
const ISOLATED_ENV_ALLOWLIST = Object.freeze(["PATH", "LANG", "LC_ALL", "TERM", "TMPDIR", "TZ"]);

/**
 * Thin CLI adapter for headless Antigravity CLI (`agy`) runs using NDJSON
 * `--output-format stream-json`. Never invoked in offline tests or CI.
 */
export function createAgyAdapter(options = {}) {
  const binary = options.binary ?? "agy";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "agy",
    async run(request) {
      const started = Date.now();
      const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
      const args = buildAgyArgs(request, options);
      const execOptions = {
        cwd: request.workspace,
        timeout: timeoutMs,
        maxBuffer: 16 * 1024 * 1024,
        env: buildAgyEnv(options, timeoutMs, started),
      };

      const { stdout } = await runner(binary, args, execOptions);
      const parsed = parseAgyStreamJson(stdout);
      if (parsed.status && parsed.status !== "SUCCESS") {
        const detail = parsed.error || `agy returned non-success status: ${parsed.status}`;
        throw new Error(`agy failed (${parsed.status}): ${detail}`);
      }
      return normalizeTranscript({
        ...parsed,
        durationMs: Date.now() - started,
      });
    },
  };
}

export function buildAgyArgs(request, options = {}) {
  const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
  const prompt = composeAdapterPrompt({
    prompt: request.prompt,
    instructionsFile: request.instructionsFile,
    control: request.control,
    timeoutMs,
  });
  const timeoutSec = Math.max(1, Math.ceil(timeoutMs / 1000));
  const args = [
    "--no-server",
    "--output-format",
    "stream-json",
    "--disable-slash-commands",
    "--print-timeout",
    `${timeoutSec}s`,
  ];
  if (options.model) {
    args.push("--model", String(options.model));
  }
  if (options.effort) {
    args.push("--effort", String(options.effort));
  }
  const settingsArg = buildSettingsArg(
    request.control,
    options.settings,
    Boolean(options.autoApprove),
  );
  if (settingsArg) {
    args.push("--settings", settingsArg);
  }
  if (options.autoApprove) {
    args.push("--dangerously-skip-permissions");
  }
  args.push("-p", prompt);
  return args;
}

export function parseAgyStreamJson(stdout) {
  const lines = String(stdout ?? "")
    .trim()
    .split("\n")
    .filter(Boolean);
  const state = {
    sawJsonEvent: false,
    toolSteps: new Map(),
    loadedFiles: new Set(),
    responseChunks: [],
    resultResponse: "",
    resultStatus: "",
    resultError: "",
    resultTurns: 0,
    resultUsage: null,
    fallbackTokens: { input: 0, output: 0 },
  };

  for (const line of lines) {
    const row = parseJsonLine(line);
    if (!row) continue;
    state.sawJsonEvent = true;
    applyAgyEvent(row, state);
  }

  const finalText = resolveFinalText(state, stdout);
  const tokens = state.resultUsage ?? state.fallbackTokens;
  return {
    finalText,
    toolCalls: [...state.toolSteps.values()],
    loadedFiles: [...state.loadedFiles],
    turns: state.resultTurns || 1,
    tokens,
    status: state.resultStatus,
    error: state.resultError,
  };
}

function applyAgyEvent(row, state) {
  if (row?.event === "step_update" && row.step_update) {
    applyStepUpdate(row.step_update, state);
    return;
  }
  if (row?.event === "result" && row.result) {
    applyResultEvent(row.result, state);
  }
}

function applyStepUpdate(step, state) {
  if (step.step_type === "agent_response" && typeof step.text_delta === "string") {
    state.responseChunks.push(step.text_delta);
  }
  if (step.step_type === "tool") {
    recordToolStep(step, state);
  }
  if (step.state === "DONE" && step.usage) {
    state.fallbackTokens.input += Number(step.usage.input_tokens ?? 0);
    state.fallbackTokens.output += Number(step.usage.output_tokens ?? 0);
  }
}

function recordToolStep(step, state) {
  const info = step.tool_info ?? {};
  const name = String(info.name ?? step.tool_name ?? "tool");
  const rawParams = info.parameters && typeof info.parameters === "object" ? info.parameters : {};
  const input = normalizeToolParameters(rawParams);
  const key = Number.isFinite(step.step_index) ? step.step_index : `idx:${state.toolSteps.size}`;
  const call = { name, input };
  if (info.output !== undefined) {
    call.output = info.output;
  }
  if (info.error !== undefined) {
    call.error = info.error;
  }
  state.toolSteps.set(key, call);
  collectLoadedFiles(name, input, state.loadedFiles);
}

function normalizeToolParameters(rawParams) {
  if (typeof rawParams.CommandLine === "string" && rawParams.command === undefined) {
    return { ...rawParams, command: rawParams.CommandLine };
  }
  return { ...rawParams };
}

function normalizeAgyPath(rawPath) {
  let normalized = String(rawPath ?? "")
    .trim()
    .replaceAll("\\", "/")
    .replace(/^\.\//u, "");
  if (!normalized) {
    return "";
  }
  const promptsIdx = normalized.indexOf("/prompts/");
  if (promptsIdx !== -1) {
    normalized = normalized.slice(promptsIdx + 1);
  }
  if (normalized.startsWith("vocabulary/")) {
    normalized = `prompts/${normalized}`;
  }
  return normalized;
}

function collectLoadedFiles(name, input, targetSet) {
  if (READ_TOOL_RE.test(name)) {
    const filePath = input.Path ?? input.AbsolutePath ?? input.path ?? input.file_path;
    const normalized = normalizeAgyPath(filePath);
    if (normalized) {
      targetSet.add(normalized);
    }
    return;
  }
  if (name === "run_command") {
    const cmd = String(input.command ?? input.CommandLine ?? "");
    if (SHELL_READ_CMD_RE.test(cmd)) {
      for (const m of cmd.matchAll(PATH_TOKEN_RE)) {
        const normalized = normalizeAgyPath(m[0]);
        if (normalized) {
          targetSet.add(normalized);
        }
      }
    }
  }
}

function applyResultEvent(res, state) {
  state.resultStatus = String(res.status ?? "");
  state.resultError = String(res.error ?? "");
  if (typeof res.response === "string" && res.response.length > 0) {
    state.resultResponse = res.response.trim();
  }
  if (Number.isFinite(res.num_turns) && res.num_turns > 0) {
    state.resultTurns = Number(res.num_turns);
  }
  if (res.usage && typeof res.usage === "object") {
    state.resultUsage = {
      input: Number(res.usage.input_tokens ?? 0),
      output: Number(res.usage.output_tokens ?? 0),
    };
  }
}

function resolveFinalText(state, stdout) {
  if (state.resultResponse) return state.resultResponse;
  const streamed = state.responseChunks.join("").trim();
  if (streamed) return streamed;
  if (!state.sawJsonEvent) return String(stdout ?? "").trim();
  return "";
}

function buildSettingsArg(control, customSettings, autoApprove) {
  const isStripped = control === "stripped";
  if (!isStripped && !autoApprove) {
    if (!customSettings) return "";
    return typeof customSettings === "string" ? customSettings : JSON.stringify(customSettings);
  }
  const settings = parseSettingsObject(customSettings);
  if (isStripped || settings.allowNonWorkspaceAccess === undefined) {
    settings.allowNonWorkspaceAccess = false;
  }
  return JSON.stringify(settings);
}

function parseSettingsObject(customSettings) {
  if (customSettings === undefined) {
    return {};
  }
  const parsed =
    typeof customSettings === "string" ? parseSettingsJson(customSettings) : customSettings;
  if (!isPlainObject(parsed)) {
    throw new TypeError("agy settings must be a JSON object when isolation is enforced.");
  }
  return { ...parsed };
}

function parseSettingsJson(raw) {
  try {
    return JSON.parse(raw);
  } catch (cause) {
    throw new TypeError(
      "agy settings must be valid inline JSON (not a file path) when isolation is enforced.",
      { cause },
    );
  }
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === "[object Object]";
}

function buildAgyEnv(options, timeoutMs, startedAt) {
  if (!options.homeDir && !options.autoApprove) {
    return buildAdapterEnv(options, timeoutMs, startedAt);
  }
  const baseEnv = { ...pickAllowedHostEnv(), ...buildIsolatedHomeEnv(options.homeDir) };
  return buildAdapterEnv({ baseEnv, env: options.env }, timeoutMs, startedAt);
}

function pickAllowedHostEnv() {
  return Object.fromEntries(
    ISOLATED_ENV_ALLOWLIST.filter((name) => process.env[name] !== undefined).map((name) => [
      name,
      process.env[name],
    ]),
  );
}

function buildIsolatedHomeEnv(homeDir) {
  if (!homeDir) {
    return {};
  }
  const resolvedHome = resolve(String(homeDir));
  return {
    HOME: resolvedHome,
    USERPROFILE: resolvedHome,
    XDG_CONFIG_HOME: join(resolvedHome, ".config"),
    XDG_DATA_HOME: join(resolvedHome, ".local", "share"),
    XDG_CACHE_HOME: join(resolvedHome, ".cache"),
  };
}

function parseJsonLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}
