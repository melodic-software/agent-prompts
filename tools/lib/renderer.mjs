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

function fixCommand(script, options, values) {
  const quote = (text) => (/^[\w./:@-]+$/.test(text) ? text : `'${text.replaceAll("'", "'\\''")}'`);
  const flags = Object.entries(options).flatMap(([name, option]) => {
    const value = values[name];
    if (value === undefined || String(value) === String(option.default)) return [];
    return [value].flat().map((item) => ` --${name} ${quote(item)}`);
  });
  return `node ${script} --write${flags.join("")}`;
}

/** Runs a renderer from the command line: `--check` is the default, `--write` updates the files. */
export function runRenderer({ script, options, run }) {
  const { values } = parseArgs({
    options: { check: { type: "boolean" }, write: { type: "boolean" }, ...options },
  });
  const { errors, summary } =
    values.check && values.write
      ? { errors: ["Choose either --check or --write."] }
      : run({
          ...values,
          write: Boolean(values.write),
          fix: fixCommand(script, options, values),
        });
  for (const error of errors) process.stderr.write(`${error}\n`);
  if (summary) process.stdout.write(`${summary}\n`);
  process.exitCode = errors.length === 0 ? 0 : 1;
}
