import { lstatSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { describeExecutionError } from "./execution-errors.mjs";

const PRIVATE_DIRECTORY = 0o700;
const PRIVATE_FILE = 0o600;

function buildArtifactName(probeId, trial, trials) {
  const suffix = trials > 1 ? `.trial-${trial}` : "";
  return `${encodeURIComponent(probeId + suffix)}.json`;
}

function writeArtifact(root, name, data) {
  // Why: replace the directory entry so an existing link cannot redirect the write.
  const staging = mkdtempSync(join(root, ".trial-"));
  try {
    const temp = join(staging, "transcript.json");
    writeFileSync(temp, data, { flag: "wx", mode: PRIVATE_FILE, flush: true });
    renameSync(temp, join(root, name));
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function buildArtifact({ schemaVersion, adapter, control }, { result, transcript, trial }) {
  return {
    schemaVersion,
    adapter,
    control,
    probeId: result.id,
    trial,
    pass: result.pass,
    error: result.error,
    reasons: result.reasons,
    mutatedFiles: result.mutatedFiles,
    loadedFiles: result.loadedFiles,
    loadedBytes: result.loadedBytes,
    vocabLoadedBytes: result.vocabLoadedBytes,
    tokens: result.tokens,
    turns: result.turns,
    durationMs: result.durationMs,
    finalText: result.error ? "" : (transcript?.finalText ?? ""),
    toolCalls: result.error ? [] : (transcript?.toolCalls ?? []),
  };
}

/**
 * Create `transcriptsDir` and return a function that saves one graded trial there and lists any
 * write errors. Without a directory, the returned function does nothing.
 */
export function createTranscriptRecorder(transcriptsDir, { trials, ...suite }) {
  if (transcriptsDir === undefined || transcriptsDir === null) {
    return () => [];
  }
  if (typeof transcriptsDir !== "string" || transcriptsDir.trim() === "") {
    throw new Error("Invalid transcriptsDir value (expected a non-empty directory path).");
  }
  const root = resolve(transcriptsDir);
  let directory;
  try {
    mkdirSync(root, { recursive: true, mode: PRIVATE_DIRECTORY });
    directory = lstatSync(root);
  } catch (err) {
    throw new Error(`Cannot create --transcripts-dir: ${describeExecutionError(err)}`);
  }
  if (!directory.isDirectory()) throw new Error("Expected a directory for --transcripts-dir.");
  return (gradedTrial) => {
    try {
      const name = buildArtifactName(gradedTrial.result.id, gradedTrial.trial, trials);
      const artifact = buildArtifact(suite, gradedTrial);
      const data = `${JSON.stringify(artifact, null, 2)}\n`;
      const current = lstatSync(root);
      if (
        !current.isDirectory() ||
        current.dev !== directory.dev ||
        current.ino !== directory.ino
      ) {
        return ["transcript artifact error: output directory changed"];
      }
      writeArtifact(root, name, data);
      return [];
    } catch (err) {
      return [`transcript artifact error: ${describeExecutionError(err)}`];
    }
  };
}
