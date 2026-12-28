import { execFile } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import { isInside } from "../path-containment.mjs";
import { collectLoadedFiles } from "../transcript-paths.mjs";
import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  isStrippedControl,
  MAX_CAPTURE_BYTES,
  normalizeTranscript,
  resolveTimeoutMs,
} from "./base.mjs";

const execFileAsync = promisify(execFile);
const ISOLATED_ENV_ALLOWLIST = Object.freeze(["PATH", "LANG", "LC_ALL", "TERM", "TMPDIR", "TZ"]);
const SENSITIVE_ENV_KEY_RE =
  /(?:^|_)(?:TOKEN|SECRETS?|PASSWORD|PASSWD|PASSPHRASE|CREDENTIALS?|(?:API)?KEY|PAT|AUTH)(?:_|$)|^(?:AWS|AZURE|GCP|GOOGLE|CLOUDSDK|SSH)_|^(?:DATABASE_URL|DOCKER_CONFIG|GH_CONFIG_DIR|GIT_ASKPASS|KUBECONFIG)$/iu;
const PROMPTING_TOOL_PERMISSIONS = new Set(["request-review", "strict"]);
const SAFE_NON_ELEVATING_SETTINGS_KEYS = new Set(["allowNonWorkspaceAccess", "toolPermission"]);
const AGY_SUCCESS_STATUS = "SUCCESS";
const AGY_STEP_ERROR_STATE = "ERROR";

/**
 * Thin CLI adapter for headless Antigravity CLI (`agy`) runs using NDJSON
 * `--output-format stream-json`. Never invoked in offline tests or CI.
 */
export function createAgyAdapter(rawOptions = {}) {
  const options = resolveAgyOptions(rawOptions);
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
        maxBuffer: MAX_CAPTURE_BYTES,
        env: buildAgyEnv(options, timeoutMs, started),
      };

      const { stdout } = await runner(binary, args, execOptions);
      const parsed = parseAgyStreamJson(stdout);
      assertAgyRunSucceeded(parsed);
      return normalizeTranscript({
        ...parsed,
        durationMs: Date.now() - started,
      });
    },
  };
}

function assertAgyRunSucceeded({ status, error, sawJsonEvent, finalText }) {
  if (!status && (sawJsonEvent || !finalText)) {
    throw new Error("agy stream ended without a terminal result event");
  }
  if (status && status !== AGY_SUCCESS_STATUS) {
    throw new Error(
      `agy failed (${status}): ${error || `agy returned non-success status: ${status}`}`,
    );
  }
}

function resolveAgyOptions(options) {
  const settings = parseSettingsObject(options.settings);
  const isUnattended = Boolean(options.autoApprove) || hasElevatedToolPermission(settings);
  const requiresHomeDir =
    isUnattended || Boolean(settings?.allowNonWorkspaceAccess) || hasUnvettedSettingsKey(settings);
  assertHomeDir(options, requiresHomeDir);
  if (isUnattended) {
    assertWorkspaceOnly(settings, "tool calls are auto-approved");
  }
  return {
    ...options,
    settings,
    isUnattended,
    homeDir: options.homeDir ? resolve(String(options.homeDir)) : undefined,
  };
}

function hasElevatedToolPermission(settings) {
  const toolPermission = settings?.toolPermission;
  return toolPermission !== undefined && !PROMPTING_TOOL_PERMISSIONS.has(toolPermission);
}

function hasUnvettedSettingsKey(settings) {
  return Object.keys(settings ?? {}).some((key) => !SAFE_NON_ELEVATING_SETTINGS_KEYS.has(key));
}

function assertHomeDir({ homeDir, autoApprove }, isRequired) {
  const isMissing = homeDir === undefined || homeDir === null;
  if (isMissing && isRequired) {
    const cause = autoApprove
      ? "--auto-approve"
      : "An unrecognized or permission-elevating --settings entry";
    throw new Error(
      `${cause} requires --home-dir <isolated-dir> so the child process does not run with host HOME credentials or global rules.`,
    );
  }
  if (!isMissing) {
    assertIsolatedDirectory(homeDir);
  }
}

function assertIsolatedDirectory(homeDir) {
  if (!isExistingDirectory(homeDir)) {
    throw new Error(`--home-dir must be an existing directory (got "${homeDir}").`);
  }
  if (isInside(realpathSync.native(homeDir), resolveHostHome())) {
    throw new Error(
      "--home-dir must be isolated from the host home (got the host home or one of its parent directories).",
    );
  }
}

function resolveHostHome() {
  const hostHome = homedir();
  return existsSync(hostHome) ? realpathSync.native(hostHome) : resolve(hostHome);
}

function isExistingDirectory(path) {
  return path !== "" && existsSync(path) && statSync(path).isDirectory();
}

function assertWorkspaceOnly(settings, reason) {
  if (settings?.allowNonWorkspaceAccess) {
    throw new Error(`agy settings cannot set allowNonWorkspaceAccess when ${reason}.`);
  }
}

export function buildAgyArgs(request, rawOptions = {}) {
  const options = resolveAgyOptions(rawOptions);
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
  const settingsArg = buildSettingsArg(request.control, options);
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
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const state = {
    sawJsonEvent: false,
    toolSteps: new Map(),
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
    const isTruncatedEvent = !row && line.startsWith("{");
    state.sawJsonEvent ||= Boolean(row) || isTruncatedEvent;
    if (!row) continue;
    applyAgyEvent(row, state);
  }

  const finalText = resolveFinalText(state, stdout);
  const tokens = state.resultUsage ?? state.fallbackTokens;
  const toolCalls = [...state.toolSteps.values()];
  return {
    finalText,
    toolCalls,
    loadedFiles: collectLoadedFiles(toolCalls),
    turns: state.resultTurns || 1,
    tokens,
    status: state.resultStatus,
    error: state.resultError,
    sawJsonEvent: state.sawJsonEvent,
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
  if (step.state === AGY_STEP_ERROR_STATE) {
    call.error ||= `tool step ended in state ${step.state}`;
  }
  state.toolSteps.set(key, call);
}

function normalizeToolParameters(rawParams) {
  if (typeof rawParams.CommandLine === "string" && rawParams.command === undefined) {
    return { ...rawParams, command: rawParams.CommandLine };
  }
  return { ...rawParams };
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

function buildSettingsArg(control, { settings, isUnattended }) {
  const isStripped = isStrippedControl(control);
  if (isStripped) {
    assertWorkspaceOnly(settings, "the control arm is stripped");
  }
  if (isStripped || isUnattended) {
    return JSON.stringify({ ...settings, allowNonWorkspaceAccess: false });
  }
  return settings ? JSON.stringify(settings) : "";
}

function parseSettingsObject(customSettings) {
  if (customSettings === undefined) {
    return undefined;
  }
  const parsed =
    typeof customSettings === "string" ? parseSettingsJson(customSettings) : customSettings;
  if (!isPlainObject(parsed)) {
    throw new TypeError("agy settings must be a JSON object.");
  }
  return parsed;
}

function parseSettingsJson(raw) {
  try {
    return JSON.parse(raw);
  } catch (cause) {
    throw new TypeError("agy settings must be valid inline JSON (not a file path).", { cause });
  }
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === "[object Object]";
}

function buildAgyEnv(options, timeoutMs, startedAt) {
  if (!options.homeDir) {
    return buildAdapterEnv(options, timeoutMs, startedAt);
  }
  const lockedEnv = buildIsolatedHomeEnv(options.homeDir);
  const isolation = {
    baseEnv: pickAllowedHostEnv(),
    env: pickSafeCustomEnv(options.env, lockedEnv),
    lockedEnv,
  };
  return buildAdapterEnv(isolation, timeoutMs, startedAt);
}

function pickSafeCustomEnv(env, lockedEnv) {
  return Object.fromEntries(
    Object.entries(env ?? {}).filter(
      ([name]) => !SENSITIVE_ENV_KEY_RE.test(name) && !Object.hasOwn(lockedEnv, name.toUpperCase()),
    ),
  );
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
  return {
    HOME: homeDir,
    USERPROFILE: homeDir,
    XDG_CONFIG_HOME: join(homeDir, ".config"),
    XDG_DATA_HOME: join(homeDir, ".local", "share"),
    XDG_CACHE_HOME: join(homeDir, ".cache"),
  };
}

function parseJsonLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}
