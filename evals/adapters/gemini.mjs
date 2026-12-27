import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";

import { normalizeTranscript } from "./base.mjs";

const execFileAsync = promisify(execFile);

/**
 * Thin CLI adapter invoking a local Gemini-compatible headless runner when
 * explicitly selected by an operator. Never invoked in offline tests or CI.
 */
export function createGeminiAdapter(options = {}) {
  const binary = options.binary ?? "gemini";
  const model = options.model ?? "";
  const runner = options.exec ?? execFileAsync;

  return {
    name: "gemini",
    async run(request) {
      const started = Date.now();
      const prompt = composePrompt(request.prompt, request.instructionsFile, request.control);
      const args = ["-p", prompt, "--output-format", "json"];
      if (model) {
        args.push("--model", model);
      }
      const { stdout } = await runner(binary, args, {
        cwd: request.workspace,
        timeout: request.timeoutMs ?? 180_000,
        maxBuffer: 16 * 1024 * 1024,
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

function composePrompt(prompt, instructionsFile, control) {
  if (!instructionsFile || control === "stripped") {
    return prompt;
  }
  const instructions = readFileSync(instructionsFile, "utf8");
  return `${instructions}\n\n---\n\n${prompt}`;
}

function parseCliJson(stdout) {
  try {
    return JSON.parse(String(stdout));
  } catch {
    return { finalText: String(stdout) };
  }
}
