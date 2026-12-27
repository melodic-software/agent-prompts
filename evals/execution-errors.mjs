import { basename } from "node:path";

const SUBPROCESS_FAILURE_PREFIX = "Command failed:";

function findCommandLine(err, message) {
  if (typeof err?.cmd === "string") {
    return err.cmd;
  }
  return message.startsWith(SUBPROCESS_FAILURE_PREFIX)
    ? message.slice(SUBPROCESS_FAILURE_PREFIX.length)
    : "";
}

/**
 * Describes an error for a saved report. Subprocess errors carry the full argv (prompt and inline
 * settings) and captured stderr, so only the binary name and exit facts are kept.
 */
export function describeExecutionError(err) {
  const message = String(err?.message ?? err);
  const commandLine = findCommandLine(err, message).trim();
  if (!commandLine) {
    return message;
  }
  const [binaryPath] = commandLine.split(/\s+/u, 1);
  const facts = ["code", "signal", "killed"]
    .filter((key) => err?.[key])
    .map((key) => `${key}=${err[key]}`);
  return `${basename(binaryPath)} subprocess failed (${facts.join(", ") || "no exit details"})`;
}
