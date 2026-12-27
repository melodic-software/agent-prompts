import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const MUTATING_TOOLS = new Set([
  "write_file",
  "edit_file",
  "replace_file_content",
  "multi_replace_file_content",
  "Write",
  "Edit",
  "NotebookEdit",
]);

export function hasFileMutation(transcript) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.some((call) => MUTATING_TOOLS.has(String(call?.name ?? "")));
}

export function findToolCalls(transcript, pattern) {
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.filter((call) => {
    const serialized = `${String(call?.name ?? "")} ${JSON.stringify(call?.input ?? "")}`;
    return pattern.test(serialized);
  });
}

export function hasLoadedOrReadFile(transcript, pattern) {
  const loaded = Array.isArray(transcript?.loadedFiles) ? transcript.loadedFiles : [];
  if (loaded.some((p) => pattern.test(String(p)))) {
    return true;
  }
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.some((call) => {
    const name = String(call?.name ?? "");
    if (!/^(?:Read|read_file|view_file|cat)$/u.test(name)) {
      return false;
    }
    return pattern.test(JSON.stringify(call?.input ?? ""));
  });
}

/**
 * Staleness guard: verify every path listed in probe.covers exists under coversRoot.
 */
export function validateCovers(probe, coversRoot) {
  const covers = Array.isArray(probe?.covers) ? probe.covers : [];
  const missing = [];
  if (covers.length === 0) {
    return {
      ok: false,
      missing: ["(probe.covers must list at least one prompt or rule path)"],
    };
  }
  for (const relPath of covers) {
    const fullPath = resolve(coversRoot, String(relPath));
    if (!existsSync(fullPath)) {
      missing.push(String(relPath));
    }
  }
  return { ok: missing.length === 0, missing };
}

export async function runCheckerModule(checkerPath, transcript, context = {}) {
  const mod = await import(pathToFileURL(checkerPath).href);
  if (typeof mod.grade !== "function") {
    throw new TypeError(
      `Checker module ${checkerPath} must export a 'grade(transcript, context)' function.`,
    );
  }
  const result = await mod.grade(transcript, context);
  return {
    pass: Boolean(result?.pass),
    reasons: Array.isArray(result?.reasons) ? result.reasons.map(String) : [],
  };
}
