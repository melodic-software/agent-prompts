import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";

import { normalizeTranscript } from "./base.mjs";

const execFileAsync = promisify(execFile);

/**
 * Thin CLI adapter invoking a local Codex-compatible non-interactive runner when
 * explicitly selected by an operator. Never invoked in offline tests or CI.
 */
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
      return normalizeTranscript({
        finalText: extractLastMessage(stdout),
        toolCalls: [],
        loadedFiles: [],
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

function extractLastMessage(stdout) {
  const lines = String(stdout).trim().split("\n").filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    try {
      const row = JSON.parse(lines[i]);
      if (typeof row?.message === "string") return row.message;
      if (typeof row?.text === "string") return row.text;
    } catch {}
  }
  return String(stdout).trim();
}
