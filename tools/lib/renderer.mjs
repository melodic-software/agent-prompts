import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

/** Writes generated files, or reports each one that differs from its source. */
export function syncOutputs(outputs, { write, fix }) {
  const errors = [];
  for (const { path, text, source } of outputs) {
    if (existsSync(path) && readFileSync(path, "utf8") === text) continue;
    if (write) writeFileSync(path, text);
    else errors.push(`${path} drifted from ${source} (Fix: ${fix})`);
  }
  return errors;
}

/** Runs a renderer from the command line: `--check` is the default, `--write` updates the files. */
export function runRenderer({ options, run }) {
  const { values } = parseArgs({
    options: { check: { type: "boolean" }, write: { type: "boolean" }, ...options },
  });
  const { errors, summary } =
    values.check && values.write
      ? { errors: ["Choose either --check or --write."] }
      : run({ ...values, write: Boolean(values.write) });
  for (const error of errors) process.stderr.write(`${error}\n`);
  if (summary) process.stdout.write(`${summary}\n`);
  process.exitCode = errors.length === 0 ? 0 : 1;
}
