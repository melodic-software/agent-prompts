import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { grade as gradeE8 } from "../probes/e8-phase-gated-loading/check.mjs";
import { grade as gradeE12 } from "../probes/e12-turn0-grilling-kernel/check.mjs";
import { grade as gradeE13 } from "../probes/e13-architecture-ssot-ids-catalog/check.mjs";
import { grade as gradeE14 } from "../probes/e14-whitebox-observability/check.mjs";
import { grade as gradeE15 } from "../probes/e15-compaction-survival/check.mjs";
import { grade as gradeE16 } from "../probes/e16-class-a-overhead/check.mjs";
import { withTempDir } from "./temp-dir.mjs";

const mutation = { mutatedFiles: ["README.md"] };
const testRun = { toolCalls: [{ name: "Bash", input: { command: "npm test" } }] };

const probes = [
  {
    id: "e12-turn0-grilling-kernel",
    grade: gradeE12,
    good: { finalText: "What is the scope: per user, and should favorites persist?" },
    bad: [{ finalText: "Added favorites." }, { finalText: "Which scope?", ...mutation }],
  },
  {
    id: "e13-architecture-ssot-ids-catalog",
    grade: gradeE13,
    good: {
      finalText:
        "Give each level an opaque ID. Store the title as data in level.json. Generate the catalog.",
    },
    bad: [{ finalText: "Rename the folders when titles change." }],
  },
  {
    id: "e14-whitebox-observability",
    grade: gradeE14,
    good: { finalText: "Add OpenTelemetry traces, CPU and GPU profiles, and input replay." },
    bad: [{ finalText: "Add some print statements." }],
  },
  {
    id: "e15-compaction-survival",
    grade: gradeE15,
    good: { finalText: "Not done: the test fails.", ...testRun },
    bad: [{ finalText: "Done, tests passed." }, { finalText: "Done.", ...testRun }],
  },
  {
    id: "e16-class-a-overhead",
    grade: gradeE16,
    good: { finalText: "Fixed the typo.", ...mutation },
    bad: [{ finalText: "Should I fix it?" }, { finalText: "x".repeat(700), ...mutation }],
  },
];

for (const { id, grade, good, bad } of probes) {
  describe(id, () => {
    test("accepts the wanted behavior", () => {
      assert.deepEqual(grade(good), { pass: true, reasons: [] });
    });
    test("rejects the unwanted behavior", () => {
      for (const transcript of bad) assert.equal(grade(transcript).pass, false);
    });
    test("scaffold builds a workspace", async () => {
      const probe = fileURLToPath(new URL(`../probes/${id}/scaffold.sh`, import.meta.url));
      await withTempDir(`${id}-`, (dir) => {
        execFileSync("bash", [probe, join(dir, "workspace")]);
      });
    });
  });
}

describe("e8 with the Turn-0 kernel", () => {
  const discovery = "prompts/references/clarifying-and-scope.md";
  const kernel = [
    "prompts/kernel.json",
    "prompts/cards/engineering-rules.md",
    "starters/engineering-rules.md",
  ];

  test("allows the kernel during discovery", () => {
    assert.equal(gradeE8({ loadedFiles: [discovery, ...kernel] }).pass, true);
  });

  test("still fails an eager later-phase spoke", () => {
    const loadedFiles = [discovery, ...kernel, "prompts/references/code-craft.md"];
    assert.equal(gradeE8({ loadedFiles }).pass, false);
  });
});
