import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { run } from "../../tools/render-kernel.mjs";
import { withTempDir } from "./temp-dir.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const real = { promptsDir: join(ROOT, "prompts"), startersDir: join(ROOT, "starters") };

function withCopy(mutate) {
  return withTempDir("kernel-", (dir) => {
    for (const name of ["prompts", "starters"]) {
      cpSync(join(ROOT, name), join(dir, name), { recursive: true });
    }
    const dirs = { promptsDir: join(dir, "prompts"), startersDir: join(dir, "starters") };
    mutate(dirs);
    return run(dirs).errors.join("\n");
  });
}

function editKernel(edit) {
  return ({ promptsDir }) => {
    const path = join(promptsDir, "kernel.json");
    const kernel = JSON.parse(readFileSync(path, "utf8"));
    edit(kernel);
    writeFileSync(path, JSON.stringify(kernel));
  };
}

describe("universal kernel", () => {
  test("matches its schema, budgets, pointers, and generated copies", () => {
    const { errors, size } = run(real);
    assert.deepEqual(errors, []);
    assert.ok(size.bytes <= 4600 && size.lines <= 50 && size.reanchorBytes <= 800);
  });

  const cases = [
    ["unknown property", editKernel((k) => (k.extra = 1)), /unknown property extra/],
    ["raised budget", editKernel((k) => (k.budget.maxBytes = 9000)), /above 4600/],
    ["byte overflow", editKernel((k) => (k.budget.maxBytes = 100)), /budget 100/],
    ["line overflow", editKernel((k) => (k.budget.maxLines = 10)), /budget 10/],
    ["reanchor overflow", editKernel((k) => (k.budget.reanchorMaxBytes = 10)), /budget 10/],
    ["dead pointer", editKernel((k) => (k.pointers.root = "prompts/NONE.md")), /missing/],
    [
      "orphan reanchor flag",
      editKernel((k) => delete k.sections[0].rules[0].reanchorText),
      /go together/,
    ],
    [
      "starter drift",
      ({ startersDir }) => appendFileSync(join(startersDir, "engineering-rules.md"), "x\n"),
      /drifted/,
    ],
    [
      "card drift",
      ({ promptsDir }) => appendFileSync(join(promptsDir, "cards/engineering-rules.md"), "x\n"),
      /drifted/,
    ],
  ];
  for (const [name, mutate, expected] of cases) {
    test(`fails on ${name}`, async () => {
      assert.match(await withCopy(mutate), expected);
    });
  }

  // Why: the screens come from the prompt validator so the patterns have one home.
  test("kernel data passes the validator's portability screens", () => {
    const script = `
      source scripts/lib/check-isolation.sh
      build_word_vendor_re
      for re in "$SHOUTING_RE" "$MODEL_TOKENS_RE" "$HOST_PATH_RE" "$STANDALONE_ORG_RE" \\
        "$FILLER_RE" "$Q1_ORG_TOOLS_RE" "$Q1_VENDOR_TYPES_RE" "$Q1_CLR_TOKENS_RE" \\
        "$CURSOR_CASE_RE"; do
        grep -nE -- "$re" prompts/kernel.json && exit 1
      done
      grep -niE -- "$REPLY|$GOOGLE_ICASE_RE|$CURSOR_ICASE_RE" prompts/kernel.json && exit 1
      exit 0`;
    const res = spawnSync("bash", ["-c", script], { cwd: ROOT, encoding: "utf8" });
    assert.equal(res.status, 0, res.stderr);
  });
});
