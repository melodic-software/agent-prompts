import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  buildAdapterEnv,
  composeAdapterPrompt,
  DEFAULT_TIMEOUT_MS,
  isStrippedControl,
  normalizeTranscript,
  resolveTimeoutMs,
} from "./base.mjs";

const execFileAsync = promisify(execFile);

/**
 * Thin CLI adapter invoking a local Claude-compatible headless runner when explicitly
 * selected by an operator. Never invoked in offline tests or CI.
 */
export function createClaudeAdapter(options = {}) {
  const binary = options.binary ?? "claude";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "claude",
    async run(request) {
      const started = Date.now();
      const timeoutMs = resolveTimeoutMs(request.timeoutMs, DEFAULT_TIMEOUT_MS);
      const args = buildClaudeArgs(request, options);
      const { stdout } = await runner(binary, args, {
        cwd: request.workspace,
        timeout: timeoutMs,
        maxBuffer: 16 * 1024 * 1024,
        env: buildAdapterEnv(options, timeoutMs, started),
      });
      const parsed = parseCliJson(stdout);
      return normalizeTranscript({
        finalText: parsed.result ?? parsed.finalText ?? String(stdout),
        toolCalls: parsed.toolCalls ?? [],
        loadedFiles: parsed.loadedFiles ?? [],
        turns: parsed.num_turns ?? 1,
        tokens: {
          input: parsed.usage?.input_tokens ?? 0,
          output: parsed.usage?.output_tokens ?? 0,
        },
        durationMs: Date.now() - started,
      });
    },
  };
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
  const args = ["-p", prompt, "--output-format", "json"];
  if (options.model) {
    args.push("--model", String(options.model));
  }
  if (options.effort) {
    args.push("--effort", String(options.effort));
  }
  if (request.instructionsFile && !isStrippedControl(request.control)) {
    args.push("--append-system-prompt-file", request.instructionsFile);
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
