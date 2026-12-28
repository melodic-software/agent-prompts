import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

export { extractReadPathsFromShellCommand } from "../transcript-paths.mjs";

export const DEFAULT_TIMEOUT_MS = 300_000;
export const MAX_TIMEOUT_MS = 2_147_483_647;

export const MAX_CAPTURE_BYTES = 16 * 1024 * 1024;
const KILL_GRACE_MS = 5_000;
const ERROR_DETAIL_CHARS = 2_000;
const CLOSED_STDIN_STDIO = Object.freeze(["ignore", "pipe", "pipe"]);
const TIMEOUT_ERROR_CODE = "ETIMEDOUT";
const CAPTURE_LIMIT_ERROR_CODE = "ERR_CHILD_PROCESS_STDIO_MAXBUFFER";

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

function captureStream(stream, maxBytes, onOverflow) {
  const chunks = [];
  let capturedBytes = 0;
  let overflowed = false;
  stream.on("data", (chunk) => {
    if (overflowed) return;
    const remainingBytes = maxBytes - capturedBytes;
    if (chunk.length <= remainingBytes) {
      chunks.push(chunk);
      capturedBytes += chunk.length;
      return;
    }
    overflowed = true;
    // Why: a subarray would keep the whole pipe buffer alive.
    chunks.push(Buffer.from(chunk.subarray(0, remainingBytes)));
    onOverflow();
  });
  return () => Buffer.concat(chunks).toString("utf8");
}

function createProcessError(binary, { code, signal, killed, stdout, stderr }) {
  const name = basename(binary);
  const detail = (stderr.trim() || stdout.trim()).slice(-ERROR_DETAIL_CHARS);
  const summary = `Command failed: ${name} (${code ?? signal})`;
  return Object.assign(new Error(detail ? `${summary}\n${detail}` : summary), {
    cmd: name,
    code,
    signal,
    killed,
    stdout,
    stderr,
  });
}

/**
 * Run a CLI whose stdin is closed from the start, so one that reads stdin until
 * it ends cannot hang. Rejects with `execFile`-style fields (`code`, `signal`,
 * `killed`, `stdout`, `stderr`) on a non-zero exit, a timeout, or output past
 * `maxBuffer` bytes per stream.
 */
export function spawnProcessClosedStdin(
  binary,
  args,
  { cwd, env, timeoutMs, maxBuffer = MAX_CAPTURE_BYTES, killGraceMs = KILL_GRACE_MS } = {},
) {
  const deadlineMs = resolveTimeoutMs(timeoutMs);
  return new Promise((resolve, reject) => {
    const child = spawn(binary, args, { cwd, env, stdio: CLOSED_STDIN_STDIO });
    let stopCode = null;
    let killTimer;

    const forceStop = () => {
      child.kill("SIGKILL");
      child.stdout.destroy();
      child.stderr.destroy();
    };
    const stop = (code) => {
      if (stopCode) return;
      stopCode = code;
      child.kill("SIGTERM");
      killTimer = setTimeout(forceStop, killGraceMs);
    };
    const stopOnOverflow = () => stop(CAPTURE_LIMIT_ERROR_CODE);
    const deadlineTimer = setTimeout(stop, deadlineMs, TIMEOUT_ERROR_CODE);
    const clearTimers = () => {
      clearTimeout(deadlineTimer);
      clearTimeout(killTimer);
    };

    const readStdout = captureStream(child.stdout, maxBuffer, stopOnOverflow);
    const readStderr = captureStream(child.stderr, maxBuffer, stopOnOverflow);
    child.on("error", (err) => {
      clearTimers();
      reject(err);
    });
    child.on("close", (exitCode, signal) => {
      clearTimers();
      const output = { stdout: readStdout(), stderr: readStderr() };
      if (exitCode === 0 && !stopCode) {
        resolve(output);
        return;
      }
      const killed = stopCode !== null;
      reject(createProcessError(binary, { code: stopCode ?? exitCode, signal, killed, ...output }));
    });
  });
}

/** Run a harness CLI. An injected `exec` replaces the process and gets `execFile`-style options. */
export function runAdapterCli(binary, args, { exec, cwd, env, timeoutMs }) {
  if (exec) {
    return exec(binary, args, { cwd, env, timeout: timeoutMs, maxBuffer: MAX_CAPTURE_BYTES });
  }
  return spawnProcessClosedStdin(binary, args, { cwd, env, timeoutMs });
}

/** Parse NDJSON output, skipping lines that are not JSON objects. */
export function parseJsonLines(stdout) {
  return String(stdout ?? "")
    .split("\n")
    .map(parseJsonObject)
    .filter(Boolean);
}

/** Parse text holding one JSON object or array, or return null. */
export function parseJsonObject(text) {
  try {
    const value = JSON.parse(text);
    return typeof value === "object" ? value : null;
  } catch {
    return null;
  }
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
