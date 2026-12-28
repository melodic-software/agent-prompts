#!/usr/bin/env node
// Why: the starter and card are generated from kernel.json so the rules have one authority.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const ANNOTATIONS = new Set(["$schema", "title"]);
const KEYWORDS = new Set([
  "type",
  "const",
  "enum",
  "required",
  "properties",
  "additionalProperties",
  "items",
  "minItems",
  "maxItems",
  "minLength",
  "minimum",
  "maximum",
]);
const TYPES = {
  object: (v) => v !== null && typeof v === "object" && !Array.isArray(v),
  array: Array.isArray,
  string: (v) => typeof v === "string",
  integer: Number.isInteger,
  boolean: (v) => typeof v === "boolean",
};
const TASK_FOOTER = ["## Task", "", "<your task, goal, or question>"];

function validateScalars(value, schema, bad) {
  if ("const" in schema && value !== schema.const) bad(`expected ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) bad(`unexpected value ${JSON.stringify(value)}`);
  if (value?.length < schema.minLength) bad("string too short");
  if (value < schema.minimum) bad(`below ${schema.minimum}`);
  if (value > schema.maximum) bad(`above ${schema.maximum}`);
}

function validateArray(value, schema, path, bad, errors) {
  if (value.length < schema.minItems) bad(`fewer than ${schema.minItems} items`);
  if (value.length > schema.maxItems) bad(`more than ${schema.maxItems} items`);
  if (!schema.items) return;
  for (const [i, item] of value.entries()) {
    errors.push(...validate(item, schema.items, `${path}[${i}]`));
  }
}

function validateObject(value, schema, path, bad, errors) {
  for (const key of schema.required ?? []) {
    if (!Object.hasOwn(value, key)) bad(`missing ${key}`);
  }
  for (const [key, child] of Object.entries(value)) {
    const rule = schema.properties?.[key];
    if (rule) errors.push(...validate(child, rule, `${path}.${key}`));
    else if (schema.additionalProperties === false) bad(`unknown property ${key}`);
  }
}

/** Validates the JSON Schema subset the kernel uses; unknown keywords fail closed. */
export function validate(value, schema, path = "kernel") {
  const unknown = Object.keys(schema).find((key) => !ANNOTATIONS.has(key) && !KEYWORDS.has(key));
  if (unknown) return [`${path}: unsupported schema keyword ${unknown}`];
  if (schema.type && !TYPES[schema.type]?.(value)) return [`${path}: expected ${schema.type}`];
  const errors = [];
  const bad = (message) => errors.push(`${path}: ${message}`);
  validateScalars(value, schema, bad);
  if (Array.isArray(value)) validateArray(value, schema, path, bad, errors);
  else if (TYPES.object(value)) validateObject(value, schema, path, bad, errors);
  return errors;
}

export function renderStarter(kernel) {
  const lines = [`# ${kernel.title}`, ""];
  for (const section of kernel.sections) {
    lines.push(`## ${section.title}`, "", ...section.rules.map((rule) => `- ${rule.text}`), "");
  }
  return `${[...lines, ...TASK_FOOTER].join("\n")}\n`;
}

export function renderCard(kernel) {
  const bullets = kernel.sections
    .flatMap((section) => section.rules)
    .filter((rule) => rule.reanchor)
    .map((rule) => `- ${rule.reanchorText}`);
  return `${["Re-anchor on the engineering kernel:", "", ...bullets].join("\n")}\n`;
}

function measure(starter, card) {
  return {
    bytes: Buffer.byteLength(starter),
    lines: starter.split("\n").length - 1,
    reanchorBytes: Buffer.byteLength(card),
  };
}

function contractErrors(kernel, repoRoot, size) {
  const errors = [];
  const ids = kernel.sections.map((section) => section.id);
  if (new Set(ids).size !== ids.length) errors.push("kernel.sections: duplicate section id");
  for (const rule of kernel.sections.flatMap((section) => section.rules)) {
    if (Boolean(rule.reanchor) !== Boolean(rule.reanchorText)) {
      errors.push(`kernel: reanchor and reanchorText go together: ${rule.text.slice(0, 40)}`);
    }
  }
  for (const [name, pointer] of Object.entries(kernel.pointers)) {
    if (!existsSync(join(repoRoot, pointer))) {
      errors.push(`kernel.pointers.${name}: missing ${pointer}`);
    }
  }
  const { maxBytes, maxLines, reanchorMaxBytes } = kernel.budget;
  if (size.bytes > maxBytes) errors.push(`kernel renders ${size.bytes} bytes, budget ${maxBytes}`);
  if (size.lines > maxLines) errors.push(`kernel renders ${size.lines} lines, budget ${maxLines}`);
  if (size.reanchorBytes > reanchorMaxBytes) {
    errors.push(`kernel reanchor is ${size.reanchorBytes} bytes, budget ${reanchorMaxBytes}`);
  }
  return errors;
}

export function run({ promptsDir, startersDir, write = false }) {
  const readJson = (name) => JSON.parse(readFileSync(join(promptsDir, name), "utf8"));
  const kernel = readJson("kernel.json");
  const schemaErrors = validate(kernel, readJson("kernel.schema.json"));
  if (schemaErrors.length > 0) return { errors: schemaErrors };
  const starter = renderStarter(kernel);
  const card = renderCard(kernel);
  const size = measure(starter, card);
  const errors = contractErrors(kernel, resolve(promptsDir, ".."), size);
  const outputs = [
    [join(startersDir, "engineering-rules.md"), starter],
    [join(promptsDir, "cards", "engineering-rules.md"), card],
  ];
  if (errors.length === 0) {
    for (const [path, text] of outputs) {
      if (write) writeFileSync(path, text);
      else if (!existsSync(path) || readFileSync(path, "utf8") !== text) {
        errors.push(`${path} drifted from kernel.json (Fix: node tools/render-kernel.mjs --write)`);
      }
    }
  }
  return { errors, size };
}

function main() {
  const { values } = parseArgs({
    options: {
      check: { type: "boolean" },
      write: { type: "boolean" },
      "prompts-dir": { type: "string", default: "prompts" },
      "starters-dir": { type: "string" },
    },
  });
  if (values.check && values.write) {
    process.stderr.write("Choose either --check or --write.\n");
    process.exitCode = 1;
    return;
  }
  const promptsDir = values["prompts-dir"];
  const startersDir = values["starters-dir"] ?? join(promptsDir, "..", "starters");
  const { errors, size } = run({ promptsDir, startersDir, write: values.write });
  for (const error of errors) process.stderr.write(`${error}\n`);
  if (size) {
    process.stdout.write(
      `kernel\tbytes=${size.bytes}\tlines=${size.lines}\treanchor_bytes=${size.reanchorBytes}\n`,
    );
  }
  process.exitCode = errors.length === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
