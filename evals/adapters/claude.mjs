import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { normalizeTranscript } from "./base.mjs";

const execFileAsync = promisify(execFile);

/**
 * Thin CLI adapter invoking a local Claude-compatible headless runner when explicitly
 * selected by an operator. Never invoked in offline tests or CI.
 */
export function createClaudeAdapter(options = {}) {
  const binary = options.binary ?? "claude";
  const model = options.model ?? "";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "claude",
    async run(request) {
      const started = Date.now();
      const args = ["-p", request.prompt, "--output-format", "json"];
      if (model) {
        args.push("--model", model);
      }
      if (request.instructionsFile && request.control !== "stripped") {
        args.push("--append-system-prompt-file", request.instructionsFile);
      }
      const { stdout } = await runner(binary, args, {
        cwd: request.workspace,
        timeout: request.timeoutMs ?? 180_000,
        maxBuffer: 16 * 1024 * 1024,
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

function parseCliJson(stdout) {
  try {
    return JSON.parse(String(stdout));
  } catch {
    return { finalText: String(stdout) };
  }
}
