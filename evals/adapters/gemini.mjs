import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  MAX_CAPTURE_BYTES,
  normalizeTranscript,
  resolveTimeoutMs,
} from "./base.mjs";

const execFileAsync = promisify(execFile);

function assertGeminiEffortSupported(effort) {
  if (effort) {
    throw new Error(
      `gemini adapter does not support --effort (received "${effort}"); omit --effort or use agy, claude, or codex.`,
    );
  }
}

/**
 * Thin CLI adapter invoking a local Gemini-compatible headless runner when
 * explicitly selected by an operator. Never invoked in offline tests or CI.
 */
export function createGeminiAdapter(options = {}) {
  assertGeminiEffortSupported(options.effort);
  const binary = options.binary ?? "gemini";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "gemini",
    async run(request) {
      const started = Date.now();
      const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
      const args = buildGeminiArgs(request, options);
      const { stdout } = await runner(binary, args, {
        cwd: request.workspace,
        timeout: timeoutMs,
        maxBuffer: MAX_CAPTURE_BYTES,
        env: buildAdapterEnv(options, timeoutMs, started),
      });
      const parsed = parseCliJson(stdout);
      return normalizeTranscript({
        finalText: parsed.response ?? parsed.finalText ?? String(stdout),
        toolCalls: parsed.toolCalls ?? [],
        loadedFiles: parsed.loadedFiles ?? [],
        turns: 1,
        durationMs: Date.now() - started,
      });
    },
  };
}

export function buildGeminiArgs(request, options = {}) {
  assertGeminiEffortSupported(options.effort);
  const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
  const prompt = composeAdapterPrompt({
    prompt: request.prompt,
    instructionsFile: request.instructionsFile,
    control: request.control,
    timeoutMs,
  });
  const args = ["-p", prompt, "--output-format", "json"];
  if (options.model) {
    args.push("--model", String(options.model));
  }
  return args;
}

function parseCliJson(stdout) {
  try {
    return JSON.parse(String(stdout));
  } catch {
    return { finalText: String(stdout) };
  }
}
