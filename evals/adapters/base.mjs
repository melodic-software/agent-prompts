import { readFileSync } from "node:fs";

export const DEFAULT_TIMEOUT_MS = 300_000;
/** Node stores timer delays in a signed 32-bit integer; a larger delay fires immediately. */
export const MAX_TIMEOUT_MS = 2_147_483_647;

export const CONTROL_MODES = Object.freeze({ treatment: "treatment", stripped: "stripped" });
export const VALID_CONTROLS = new Set(Object.values(CONTROL_MODES));

export function isStrippedControl(control) {
  return control === CONTROL_MODES.stripped;
}

export function resolveTimeoutMs(raw, fallback = DEFAULT_TIMEOUT_MS) {
  if (raw === undefined || raw === null || raw === "") {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0 || value > MAX_TIMEOUT_MS) {
    throw new RangeError(
      `Invalid timeoutMs "${raw}" (expected a positive integer in milliseconds, at most ${MAX_TIMEOUT_MS}).`,
    );
  }
  return value;
}

function formatTimeoutBudgetNotice(timeoutMs) {
  const safeTimeoutMs = resolveTimeoutMs(timeoutMs);
  const timeoutSec = Math.max(1, Math.ceil(safeTimeoutMs / 1000));
  return `Time budget: ${timeoutSec}s (${safeTimeoutMs} ms). Pace tool calls and finish with a complete final response before the limit.`;
}

export function composeAdapterPrompt({
  prompt,
  instructionsFile,
  control,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  includeInstructionsFile = true,
}) {
  const basePrompt = String(prompt ?? "");
  if (isStrippedControl(control)) {
    return basePrompt;
  }
  const budgetNotice = formatTimeoutBudgetNotice(timeoutMs);
  if (includeInstructionsFile && instructionsFile) {
    const instructions = readFileSync(instructionsFile, "utf8");
    return `${instructions}\n\n---\n\n${basePrompt}\n\n${budgetNotice}`;
  }
  return `${basePrompt}\n\n${budgetNotice}`;
}

/**
 * For adapters that isolate the child, `options.baseEnv` replaces the inherited `process.env` and
 * `options.lockedEnv` is applied after `options.env` so a caller cannot override it.
 */
export function buildAdapterEnv(options = {}, timeoutMs = DEFAULT_TIMEOUT_MS, now = Date.now()) {
  const safeTimeoutMs = resolveTimeoutMs(timeoutMs);
  const env = {
    ...(options.baseEnv ?? process.env),
    ...(options.env ?? {}),
    ...(options.lockedEnv ?? {}),
    EVAL_TIMEOUT_MS: String(safeTimeoutMs),
    EVAL_DEADLINE_AT: new Date(now + safeTimeoutMs).toISOString(),
  };
  if (options.homeDir) {
    env.HOME = String(options.homeDir);
  }
  return env;
}

/** Normalize a harness transcript into the canonical AgentRunner shape. */
export function normalizeTranscript(raw = {}) {
  return {
    finalText: String(raw?.finalText ?? ""),
    toolCalls: Array.isArray(raw?.toolCalls) ? raw.toolCalls : [],
    loadedFiles: Array.isArray(raw?.loadedFiles) ? raw.loadedFiles.map(String) : [],
    turns: Number.isFinite(raw?.turns) ? Number(raw.turns) : 1,
    tokens: {
      input: Number.isFinite(raw?.tokens?.input) ? Number(raw.tokens.input) : 0,
      output: Number.isFinite(raw?.tokens?.output) ? Number(raw.tokens.output) : 0,
    },
    durationMs: Number.isFinite(raw?.durationMs) ? Number(raw.durationMs) : 0,
  };
}

export function assertAgentRunner(adapter) {
  if (!adapter || typeof adapter.name !== "string" || typeof adapter.run !== "function") {
    throw new TypeError(
      "AgentRunner adapter must expose a string 'name' and async 'run(request)' function.",
    );
  }
  return adapter;
}
