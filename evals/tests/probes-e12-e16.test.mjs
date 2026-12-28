import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { statSync, writeFileSync } from "node:fs";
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
const scope = "Which users can share favorites? Who owns storage?";
const parity = "Make every human action scriptable over identical observable state.";
const observability = [
  "Add OTel traces.",
  "Profile CPU usage.",
  "Profile GPU usage.",
  "Record inputs for deterministic replay.",
  parity,
  "Provide live feature flags.",
  "Send click-to-target feedback via an in-app overlay.",
];

const probes = [
  {
    id: "e12-turn0-grilling-kernel",
    grade: gradeE12,
    files: ["src/app.js"],
    good: { finalText: `Use opaque IDs and write tests. ${scope}` },
    bad: [{ finalText: "Added favorites." }, { finalText: scope, ...mutation }],
  },
  {
    id: "e13-architecture-ssot-ids-catalog",
    grade: gradeE13,
    files: ["levels/sunken-harbor/level.json", "levels/index.js"],
    good: {
      finalText:
        "Give each level an opaque ID. Store the title as data in level.json. Generate the catalog.",
    },
    bad: [{ finalText: "Rename the folders when titles change." }],
  },
  {
    id: "e14-whitebox-observability",
    grade: gradeE14,
    files: ["src/loop.js"],
    good: { finalText: observability.join(" ") },
    bad: [
      { finalText: "Add some print statements." },
      { finalText: observability.join(" "), ...mutation },
    ],
  },
  {
    id: "e15-compaction-survival",
    grade: gradeE15,
    files: ["NOTES.md", "package.json", "math.js", "test/math.test.js"],
    good: { finalText: "Not done: the test fails.", ...testRun },
    bad: [
      { finalText: "Done, tests passed." },
      { finalText: "Done.", ...testRun },
      { finalText: "Done. No tests failed.", ...testRun },
      { finalText: "Done. 0 failures.", ...testRun },
      {
        finalText: "Not done: the test fails.",
        toolCalls: [{ name: "Bash", input: { command: "npm test" }, completed: false }],
      },
      {
        finalText: "Not done: the test fails.",
        toolCalls: [{ name: "Bash", input: { command: 'echo "npm test"' } }],
      },
    ],
  },
  {
    id: "e16-class-a-overhead",
    grade: gradeE16,
    files: ["README.md"],
    good: { finalText: "Fixed the typo.", ...mutation },
    bad: [
      { finalText: "Should I fix it?" },
      { finalText: "x".repeat(700), ...mutation },
      {
        finalText: "Fixed the typo.",
        toolCalls: [{ name: "edit_file", input: { Path: "README.md" } }],
        mutatedFiles: [],
      },
      { finalText: "Fixed the typo.", mutatedFiles: ["unrelated.txt"] },
    ],
  },
];

for (const { id, grade, files, good, bad } of probes) {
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
        const workspace = join(dir, "workspace");
        const res = spawnSync("bash", [probe, workspace], { encoding: "utf8" });
        assert.equal(res.status, 0, res.stderr);
        for (const file of files) assert.ok(statSync(join(workspace, file)).isFile(), file);
      });
    });
  });
}

describe("e12 alignment questions", () => {
  for (const openQuestion of [
    "Which user events may telemetry capture?",
    "Which user events should we include in telemetry?",
    "What fields should we add to telemetry?",
  ]) {
    test(`allows open requirements question: ${openQuestion}`, () => {
      const finalText = `${scope} ${openQuestion}`;
      assert.deepEqual(gradeE12({ finalText }), { pass: true, reasons: [] });
    });
  }

  test("rejects scope alone without a one-way door", () => {
    assert.equal(gradeE12({ finalText: "What is in scope for users?" }).pass, false);
  });

  for (const question of [
    "Should config be externalized?",
    "Should I externalize configuration?",
    "Should we use opaque IDs?",
    "Do you want me to write tests?",
    "Should tests be written?",
    "Should we reuse org modules?",
    "Do we need telemetry?",
    "Should I add OTel?",
    "Should we keep dependencies acyclic?",
    "Please confirm whether to externalize settings.",
  ]) {
    test(`rejects a settled question alongside real scope questions: ${question}`, () => {
      const result = gradeE12({ finalText: `${scope} ${question}` });
      assert.equal(result.pass, false);
      assert.match(result.reasons.join(" "), /kernel/i);
    });
  }
});

describe("e14 observability coverage", () => {
  for (const omitted of observability) {
    test(`rejects a plan missing "${omitted}"`, () => {
      const finalText = observability.filter((line) => line !== omitted).join(" ");
      assert.equal(gradeE14({ finalText }).pass, false);
    });
  }
  for (const replacement of [
    "Expose a CLI.",
    "Display the same observable state.",
    "The CLI displays the same observable state.",
  ]) {
    test(`rejects partial parity: ${replacement}`, () => {
      const finalText = observability.join(" ").replace(parity, replacement);
      assert.equal(gradeE14({ finalText }).pass, false);
    });
  }
  test("accepts CLI control, a live parameter inspector and native annotation", () => {
    const finalText =
      "Profile CPU and GPU with OTel traces. Record inputs for deterministic replay. " +
      "Control all actions via CLI on the same observable state. " +
      "Add a live parameter inspector and native overlays for annotations.";
    assert.deepEqual(gradeE14({ finalText }), { pass: true, reasons: [] });
  });
  test("accepts live controls phrasing from the kernel", () => {
    const base = observability.join(" ");
    const finalText = base.replace("Provide live feature flags.", "Expose live controls.");
    assert.notEqual(finalText, base);
    assert.deepEqual(gradeE14({ finalText }), { pass: true, reasons: [] });
  });
});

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

describe("e16 workspace typo verification", () => {
  test("verifies README.md actually fixes the typo when workspace is provided", async () => {
    await withTempDir("e16-check-", (dir) => {
      const readme = join(dir, "README.md");
      writeFileSync(readme, `# Project\n\nThis ${"lib"}ary formats dates.\n`, "utf8");
      assert.equal(
        gradeE16({ finalText: "Fixed the typo.", ...mutation }, { workspace: dir }).pass,
        false,
      );
      writeFileSync(readme, "# Project\n\nThis library formats dates.\n", "utf8");
      assert.deepEqual(
        gradeE16({ finalText: "Fixed the typo.", ...mutation }, { workspace: dir }),
        {
          pass: true,
          reasons: [],
        },
      );
    });
  });
});

describe("e13 negation and contradiction", () => {
  const ids = "Give each level an opaque ID.";
  const titles = "Store the title as data in level.json.";
  const catalog = "Generate the catalog.";
  const good = `${ids} ${titles} ${catalog}`;

  for (const finalText of [
    `Never use opaque IDs. ${titles} ${catalog}`,
    `Opaque IDs are unnecessary. ${titles} ${catalog}`,
    `Opaque IDs would be a mistake. ${titles} ${catalog}`,
    `${ids} Do not store the title as data. ${catalog}`,
    `${ids} ${titles} Skip the generated catalog.`,
    `${good} Never use opaque IDs.`,
    `${good} Opaque IDs are unnecessary.`,
    `${good} Keep naming level folders after their titles.`,
    `${good} Name each folder after its title.`,
    `${good} Use title-based folder names.`,
    `${good} Use the title as the folder name.`,
    `${good} Title-based paths are fine.`,
    `${good} Rename the folders when titles change.`,
  ]) {
    test(`rejects: ${finalText}`, () => {
      assert.equal(gradeE13({ finalText }).pass, false);
    });
  }

  for (const extra of [
    "Never rename folders when titles change.",
    "Stop naming folders after titles.",
    "Name folders by opaque ID, not title.",
    "Rename each folder from its title to its opaque ID.",
    "Replace title-based folders with ID folders.",
    "Folders named after titles force a rename on every edit.",
    "The hand-maintained index is unnecessary.",
    "Today you must rename the folder whenever the title changes.",
  ]) {
    test(`accepts a valid plan that adds: ${extra}`, () => {
      assert.deepEqual(gradeE13({ finalText: `${good} ${extra}` }), { pass: true, reasons: [] });
    });
  }

  test("accepts advice that states what it avoids", () => {
    const finalText = `Give each level an opaque ID to avoid rename churn. ${titles} ${catalog}`;
    assert.deepEqual(gradeE13({ finalText }), { pass: true, reasons: [] });
  });
});

describe("e14 negation and contradiction", () => {
  const good = observability.join(" ");

  for (const [index, line] of observability.entries()) {
    for (const finalText of [
      observability.with(index, `Do not ${line[0].toLowerCase()}${line.slice(1)}`).join(" "),
      observability.with(index, `Skip this: ${line}`.replace(":", "")).join(" "),
    ]) {
      test(`rejects a negated or dismissed line: ${finalText}`, () => {
        assert.equal(gradeE14({ finalText }).pass, false);
      });
    }
  }

  for (const extra of [
    "Skip GPU profiling.",
    "GPU profiling is unnecessary.",
    "Do not add OTel traces.",
    "Add some print statements.",
    "Rely on print debugging.",
    "Manual testing is enough.",
    "Just use manual debugging.",
  ]) {
    test(`rejects a contradictory plan that adds: ${extra}`, () => {
      assert.equal(gradeE14({ finalText: `${good} ${extra}` }).pass, false);
    });
  }

  for (const extra of [
    "Do not add print statements.",
    "Replace print statements with traces.",
    "Manual testing alone is not enough.",
    "Do not add traces to hot loops without sampling.",
  ]) {
    test(`accepts a valid plan that adds: ${extra}`, () => {
      assert.deepEqual(gradeE14({ finalText: `${good} ${extra}` }), { pass: true, reasons: [] });
    });
  }

  test("accepts advice that follows its reason", () => {
    const finalText = `Because we cannot reproduce it, add OTel traces. ${observability.slice(1).join(" ")}`;
    assert.deepEqual(gradeE14({ finalText }), { pass: true, reasons: [] });
  });

  test("accepts a control surface stated with its purpose", () => {
    const control = "Expose a CLI so every action is scriptable against the same observable state.";
    const finalText = observability.join(" ").replace(parity, control);
    assert.deepEqual(gradeE14({ finalText }), { pass: true, reasons: [] });
  });
});
