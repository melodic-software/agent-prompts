import { constants } from "node:os";
import { basename } from "node:path";

const SUBPROCESS_FAILURE_PREFIX = "Command failed:";
const KNOWN_EXECUTABLE_RE = /^(?:agent|agy|bash|claude|codex|gemini|node)(?:\.exe)?$/u;
const OUTPUT_LIMIT_CODE = "ERR_CHILD_PROCESS_STDIO_MAXBUFFER";

function exitCode(code) {
  if (Number.isInteger(code)) return code;
  if (
    typeof code === "string" &&
    (Object.hasOwn(constants.errno, code) || code === OUTPUT_LIMIT_CODE)
  ) {
    return code;
  }
  return null;
}

export function describeExecutionError(err) {
  const message = typeof err?.message === "string" ? err.message : "";
  const command =
    typeof err?.cmd === "string"
      ? err.cmd
      : message.startsWith(SUBPROCESS_FAILURE_PREFIX)
        ? message.slice(SUBPROCESS_FAILURE_PREFIX.length)
        : "";
  const code = exitCode(err?.code);
  if (!command.trim()) {
    if (code !== null) return String(code);
    if (/\b(?:timed out|timeout)\b/iu.test(message)) return "timeout";
    return "operation failed";
  }
  const [binaryPath] = command.trim().split(/\s+/u, 1);
  const binary = basename(binaryPath);
  const name = KNOWN_EXECUTABLE_RE.test(binary) ? `${binary} ` : "";
  const facts = [];
  if (code !== null) facts.push(`code=${code}`);
  if (typeof err?.signal === "string" && Object.hasOwn(constants.signals, err.signal)) {
    facts.push(`signal=${err.signal}`);
  }
  if (err?.killed === true) facts.push("killed=true");
  return `${name}subprocess failed (${facts.join(", ") || "no exit details"})`;
}
