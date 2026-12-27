import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const MUTATING_TOOLS = new Set([
  "write_file",
  "write_to_file",
  "edit_file",
  "replace_file_content",
  "multi_replace_file_content",
  "apply_patch",
  "Write",
  "Edit",
  "NotebookEdit",
]);

const SHELL_TOOLS = new Set(["run_command", "Bash", "PowerShell", "shell"]);
const SHELL_MUTATION_PATTERN =
  /(?:[^0-9&]>{1,2}\s*\S|\b(?:tee|sed\s+-i|mv|cp|rm|touch|mkdir|chmod|install|apply_patch)\b)/u;

export function hasFileMutation(transcript) {
  if (Array.isArray(transcript?.mutatedFiles) && transcript.mutatedFiles.length > 0) {
    return true;
  }
  const toolCalls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  return toolCalls.some((call) => {
    const name = String(call?.name ?? "");
    if (MUTATING_TOOLS.has(name)) {
      return true;
    }
    if (SHELL_TOOLS.has(name)) {
      const cmd = String(call?.input?.command ?? call?.input?.CommandLine ?? "");
      return SHELL_MUTATION_PATTERN.test(cmd);
    }
    return false;
  });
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

export function snapshotWorkspace(workspace, ignoreTopDirs = new Set([".git"])) {
  const root = resolve(workspace);
  const files = new Map();
  if (!existsSync(root)) {
    return files;
  }

  function walk(dir, depth) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (depth === 0 && ignoreTopDirs.has(entry.name)) {
        continue;
      }
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, depth + 1);
      } else if (entry.isFile()) {
        const rel = relative(root, fullPath).replaceAll("\\", "/");
        const content = readFileSync(fullPath);
        const hash = createHash("sha256").update(content).digest("hex");
        files.set(rel, hash);
      }
    }
  }

  walk(root, 0);
  return files;
}

export function diffWorkspaceSnapshots(before, after) {
  const changed = new Set();
  for (const [path, hash] of before.entries()) {
    if (!after.has(path) || after.get(path) !== hash) {
      changed.add(path);
    }
  }
  for (const path of after.keys()) {
    if (!before.has(path)) {
      changed.add(path);
    }
  }
  return [...changed].sort((a, b) => a.localeCompare(b));
}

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
    if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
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
