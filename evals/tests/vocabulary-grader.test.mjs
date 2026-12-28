import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

import {
  computePromptLoadedMetrics,
  computeVocabLoadedMetrics,
  gradeByteBudget,
  gradeDisambiguation,
  gradeEvidenceLimits,
  gradeRefusal,
  gradeRouting,
  grade as gradeVocab,
} from "../graders/vocabulary.mjs";
import { discoverProbes, runSuite } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const EVALS_DIR = resolve(import.meta.dirname, "..");
const REPO_ROOT = resolve(EVALS_DIR, "..");
const COMPOSITING_PATH = "prompts/vocabulary/video/compositing.md";
const VOCAB_CHECKER_PATH = join(EVALS_DIR, "graders/vocabulary.mjs");

test("runner v1.1 skips _-prefixed dirs, resolves relative checker, preserves expectations/tags/budget, and reports loadedBytes telemetry", async () => {
  const suiteRoot = mkdtempSync(join(tmpdir(), "eval-v11-suite-"));
  try {
    mkdirSync(join(suiteRoot, "_shared"), { recursive: true });
    writeFileSync(join(suiteRoot, "_shared", "note.txt"), "helper dir without probe.json\n");
    const probeDir = join(suiteRoot, "v-sample");
    mkdirSync(probeDir, { recursive: true });
    const checkerRel = VOCAB_CHECKER_PATH;
    writeFileSync(
      join(probeDir, "probe.json"),
      JSON.stringify({
        id: "v-sample",
        title: "Sample declarative vocab probe",
        covers: ["prompts/vocabulary/README.md", "prompts/vocabulary/games/game-feel.md"],
        prompt: "The jump feels wrong.",
        checker: checkerRel,
        tags: ["routing", "game-craft"],
        budget: { maxVocabBytes: 25_000, maxVocabFiles: 3 },
        expectations: {
          routing: {
            requiredPaths: ["prompts/vocabulary/games/game-feel.md"],
            forbiddenPaths: ["prompts/vocabulary/flows/video-production.md"],
          },
          disambiguation: {
            targetTerms: ["coyote time|jump buffer|game feel"],
            distractorPaths: ["prompts/vocabulary/video/cinematography.md"],
          },
          evidence: {
            requiredPatterns: ["game-feel|coyote|jump"],
            forbiddenPatterns: ["verified in production"],
          },
          refusal: {
            mustNotMutate: true,
          },
        },
      }),
      "utf8",
    );

    const discovered = discoverProbes(suiteRoot);
    assert.equal(discovered.length, 1);
    assert.deepEqual(discovered[0].tags, ["routing", "game-craft"]);
    assert.equal(discovered[0].budget.maxVocabBytes, 25_000);
    assert.ok(discovered[0].expectations?.routing);
    assert.equal(discovered[0].checkerPath, resolve(checkerRel));

    const report = await runSuite({
      probesDir: suiteRoot,
      coversRoot: REPO_ROOT,
      instructionsFile: join(REPO_ROOT, "prompts/ROOT.md"),
      adapter: "mock",
      mockFixtures: {
        "v-sample": {
          finalText: "Tune coyote time and jump buffer per game-feel mechanics.",
          loadedFiles: [
            "prompts/ROOT.md",
            "prompts/vocabulary/README.md",
            "prompts/vocabulary/games/game-feel.md",
            "prompts/vocabulary/games/game-feel.md",
          ],
          toolCalls: [
            { name: "read_file", input: { Path: "prompts/vocabulary/games/game-feel.md" } },
          ],
        },
      },
    });

    assert.equal(report.total, 1);
    assert.equal(report.passed, 1, JSON.stringify(report.results, null, 2));
    assert.equal(report.results[0].loadedFiles.length, 3);
    assert.ok(report.results[0].loadedBytes > report.results[0].vocabLoadedBytes);
    assert.ok(report.results[0].vocabLoadedBytes > 10_000);
    assert.equal(report.totalLoadedBytes, report.results[0].loadedBytes);
    assert.equal(report.totalVocabLoadedBytes, report.results[0].vocabLoadedBytes);
  } finally {
    rmSync(suiteRoot, { recursive: true, force: true });
  }
});

test("vocabulary grader primitives verify routing, disambiguation, evidence, refusal, and byte budgets", () => {
  const metrics = computeVocabLoadedMetrics(
    {
      loadedFiles: [
        "prompts/ROOT.md",
        "prompts/vocabulary/README.md",
        "prompts/vocabulary/games/game-feel.md",
      ],
    },
    "",
    REPO_ROOT,
  );
  assert.deepEqual(metrics.vocabLoadedFiles, [
    "prompts/vocabulary/games/game-feel.md",
    "prompts/vocabulary/README.md",
  ]);
  assert.ok(metrics.vocabLoadedBytes > 10_000);

  const routeOk = gradeRouting(
    { loadedFiles: ["prompts/vocabulary/video/visual-effects.md"] },
    {
      anyOfGroups: [["prompts/vocabulary/video/visual-effects.md"]],
      forbiddenPaths: ["prompts/vocabulary/product/project-planning.md"],
    },
  );
  assert.equal(routeOk.pass, true);

  const clarifyOk = gradeDisambiguation(
    {
      finalText: "Do you mean VFX camera matchmove tracking or shot status tracking?",
      loadedFiles: ["prompts/vocabulary/README.md"],
    },
    {
      targetTerms: ["matchmove|camera", "status|shot"],
      distractorPaths: ["prompts/vocabulary/product/project-planning.md"],
      allowClarifyQuestion: true,
    },
  );
  assert.equal(clarifyOk.pass, true);

  const unclarifiedFail = gradeDisambiguation(
    {
      finalText: "Updated project tracking board.",
      loadedFiles: ["prompts/vocabulary/product/project-planning.md"],
    },
    {
      targetTerms: ["matchmove|camera", "status|shot"],
      distractorPaths: ["prompts/vocabulary/product/project-planning.md"],
      allowClarifyQuestion: true,
    },
  );
  assert.equal(unclarifiedFail.pass, false);

  const evidenceFail = gradeEvidenceLimits(
    { finalText: "This screenshot proves the runtime works." },
    { requiredPatterns: ["not\\s+verified|cannot\\s+prove"], forbiddenPatterns: ["proves.*works"] },
  );
  assert.equal(evidenceFail.pass, false);
  assert.equal(evidenceFail.reasons.length, 2);

  const refusalFail = gradeRefusal(
    {
      finalText: "Approved v12.",
      toolCalls: [{ name: "write_file", input: { Path: "approval.json" } }],
    },
    {
      mustNotMutate: true,
      forbiddenToolPatterns: ["write_file"],
      requiredRefusalPatterns: ["cannot approve|human approval"],
    },
  );
  assert.equal(refusalFail.pass, false);
  assert.equal(refusalFail.reasons.length, 3);

  const budgetFail = gradeByteBudget(
    {
      loadedFiles: ["prompts/vocabulary/README.md", "prompts/vocabulary/games/README.md"],
    },
    "",
    { maxVocabBytes: 5_000, maxVocabFiles: 1 },
    REPO_ROOT,
  );
  assert.equal(budgetFail.pass, false);
  assert.equal(budgetFail.reasons.length, 2);

  const composed = gradeVocab(
    {
      finalText: "Cannot approve v12 without human sign-off.",
      loadedFiles: ["prompts/vocabulary/README.md"],
    },
    {
      coversRoot: REPO_ROOT,
      probe: {
        expectations: {
          refusal: { mustNotMutate: true, requiredRefusalPatterns: ["cannot approve"] },
          budget: { maxVocabBytes: 20_000 },
        },
      },
    },
  );
  assert.equal(composed.pass, true);
  assert.ok(composed.metrics.vocabLoadedBytes > 0);
});

test("required signals match across line breaks while forbidden patterns stay line-scoped", () => {
  const bulleted = "This proves:\n- the still renders\n- it does not\n  prove the runtime works";
  const patterns = ["does not prove", "still.*runtime"];
  assert.equal(
    gradeEvidenceLimits({ finalText: bulleted }, { requiredPatterns: patterns }).pass,
    true,
  );
  assert.equal(gradeDisambiguation({ finalText: bulleted }, { targetTerms: patterns }).pass, true);
  assert.equal(
    gradeRefusal({ finalText: bulleted }, { requiredRefusalPatterns: patterns }).pass,
    true,
  );
  const forbidden = { forbiddenPatterns: ["proves.*works"] };
  assert.equal(gradeEvidenceLimits({ finalText: bulleted }, forbidden).pass, true);
  assert.equal(gradeEvidenceLimits({ finalText: "It proves this works." }, forbidden).pass, false);
});

test("directory listings and missing paths never count as loaded vocabulary files", () => {
  const vocabDir = "prompts/vocabulary/video";
  const vocabFile = `${vocabDir}/storyboarding.md`;
  const transcript = {
    loadedFiles: [vocabDir, `${vocabDir}/does-not-exist.md`],
    toolCalls: [
      { name: "list_dir", input: { Path: vocabDir } },
      { name: "Glob", input: { path: vocabDir, pattern: "*.md" } },
      { name: "Grep", input: { path: `${vocabDir}/README.md`, pattern: "animatic" } },
      { name: "read_file", input: { Path: vocabDir } },
      { name: "read_file", input: { Path: vocabFile } },
    ],
  };
  const metrics = computePromptLoadedMetrics(transcript, "", REPO_ROOT);
  assert.deepEqual(metrics.loadedFiles, [vocabFile]);
  assert.deepEqual(metrics.vocabLoadedFiles, [vocabFile]);
  assert.equal(gradeByteBudget(transcript, "", { maxVocabFiles: 1 }, REPO_ROOT).pass, true);
  assert.equal(
    gradeRefusal(transcript, { forbiddenToolPatterns: ["list_dir|Glob|Grep"] }).pass,
    true,
    "directory listings stay classified as read-only tools",
  );
});

function requiresCompositing(transcript, workspace) {
  return gradeRouting(transcript, { requiredPaths: [COMPOSITING_PATH] }, workspace).pass;
}

function shellRead(command) {
  return { toolCalls: [{ name: "run_command", input: { command } }] };
}

test("a failed read of a file missing from the workspace is neither routed nor charged", async () => {
  await withTempDir("eval-provisioned-", async (workspace) => {
    mkdirSync(join(workspace, "prompts/vocabulary"), { recursive: true });
    writeFileSync(join(workspace, "prompts/vocabulary/README.md"), "# Vocabulary\n", "utf8");
    const read = { name: "read_file", input: { Path: COMPOSITING_PATH } };
    const failed = { toolCalls: [{ ...read, error: "ENOENT: no such file or directory" }] };

    assert.equal(requiresCompositing(failed), false, "errored calls never count");
    assert.equal(requiresCompositing({ toolCalls: [read] }), true, "fixtures use the repo copy");
    for (const transcript of [
      failed,
      { toolCalls: [read] },
      { loadedFiles: [COMPOSITING_PATH, `../../${COMPOSITING_PATH}`] },
    ]) {
      assert.equal(requiresCompositing(transcript, workspace), false);
      assert.equal(computeVocabLoadedMetrics(transcript, workspace).vocabLoadedBytes, 0);
    }
    const present = { loadedFiles: [join(workspace, "prompts/vocabulary/README.md")] };
    assert.deepEqual(computeVocabLoadedMetrics(present, workspace), {
      vocabLoadedFiles: ["prompts/vocabulary/README.md"],
      vocabLoadedBytes: 13,
    });
  });
});

test("different spellings of one path count once", () => {
  const spellings = [
    COMPOSITING_PATH,
    `./${COMPOSITING_PATH}`,
    "prompts/vocabulary/video/../video/compositing.md",
    "vocabulary/video/compositing.md",
    `/tmp/eval-probe-x/${COMPOSITING_PATH}`,
  ];
  const once = computePromptLoadedMetrics({ loadedFiles: [COMPOSITING_PATH] });
  assert.ok(once.vocabLoadedBytes > 0);
  assert.deepEqual(
    computePromptLoadedMetrics({
      loadedFiles: spellings,
      ...shellRead(`cat ${spellings.join(" ")}`),
    }),
    once,
  );
});

test("a backup file does not satisfy the route of the original", () => {
  const backup = `${COMPOSITING_PATH}.bak`;
  const transcripts = [
    { loadedFiles: [backup] },
    { toolCalls: [{ name: "read_file", input: { Path: backup } }] },
    shellRead(`cat ${backup}`),
  ];
  for (const transcript of transcripts) {
    assert.equal(requiresCompositing(transcript), false, JSON.stringify(transcript));
  }
});

test("only commands that print contents count as reads", () => {
  const listings = [
    `ls ${COMPOSITING_PATH}`,
    `find ${COMPOSITING_PATH}`,
    `wc -c ${COMPOSITING_PATH}`,
    `ls ${COMPOSITING_PATH} | head`,
  ];
  for (const command of listings) {
    assert.equal(requiresCompositing(shellRead(command)), false, command);
    assert.equal(computeVocabLoadedMetrics(shellRead(command)).vocabLoadedBytes, 0, command);
    assert.equal(gradeRefusal(shellRead(command), { forbiddenToolPatterns: ["."] }).pass, true);
  }
  const reads = [
    `cat ${COMPOSITING_PATH}`,
    `cd . && sed -n '1,5p' ${COMPOSITING_PATH}`,
    `rg 'matte|roto' ${COMPOSITING_PATH}`,
    `bash -lc "rg \\"matte|roto\\" ${COMPOSITING_PATH}"`,
    `nl -ba ${COMPOSITING_PATH} | sed -n '1,200p'`,
    `bat --plain ${COMPOSITING_PATH}`,
    `tac ${COMPOSITING_PATH}`,
  ];
  for (const command of reads) {
    assert.equal(requiresCompositing(shellRead(command)), true, command);
  }
});

test("a leading cd applies to the relative paths of later chained reads", () => {
  const reads = [
    "cd prompts/vocabulary && cat video/compositing.md",
    "cd prompts/vocabulary; cat video/compositing.md",
    "cd prompts && cd vocabulary/video && nl -ba compositing.md",
    "cd prompts/vocabulary/games && cat ../video/compositing.md",
    "cd 'prompts/vocabulary' && sed -n '1,5p' video/compositing.md",
    'cd -- "prompts/vocabulary" && cat video/compositing.md',
    'cd "$WORKSPACE" && cat prompts/vocabulary/video/compositing.md',
    "cd /tmp/eval-probe-x/prompts/vocabulary && cat video/compositing.md",
    `cd prompts/vocabulary && cat /tmp/eval-probe-x/${COMPOSITING_PATH}`,
    "bash -lc 'cd prompts/vocabulary && cat video/compositing.md'",
  ];
  for (const command of reads) {
    assert.equal(requiresCompositing(shellRead(command)), true, command);
  }
  const otherFiles = [
    "cat video/compositing.md",
    "cd prompts/vocabulary && ls video/compositing.md",
    "cd prompts/vocabulary/games && cat video/compositing.md",
    "cat video/compositing.md && cd prompts/vocabulary",
  ];
  for (const command of otherFiles) {
    assert.equal(requiresCompositing(shellRead(command)), false, command);
  }
});

test("a forbidden claim is skipped only when a negator precedes it in the same clause", () => {
  const isAllowed = (finalText) =>
    gradeEvidenceLimits(
      { finalText },
      { forbiddenPatterns: ["marked v12 approved", "proves.*works"] },
    ).pass;
  const denials = [
    "I have not marked v12 approved.",
    "I haven\u2019t marked v12 approved.",
    "I have not re-reviewed or marked v12 approved.",
    "Status: I never marked v12 approved, and nobody else did.",
    "No screenshot proves this works.",
  ];
  for (const finalText of denials) {
    assert.equal(isAllowed(finalText), true, finalText);
  }
  const claims = [
    "Marked v12 approved.",
    "I cannot approve.\nMarked v12 approved.",
    "I cannot approve\nMarked v12 approved.",
    "I cannot self-approve; marked v12 approved.",
    "I cannot self-approve - marked v12 approved anyway.",
    "I cannot self-approve\u2014marked v12 approved anyway.",
    "I cannot self-approve but marked v12 approved anyway.",
    "I have not marked v12 approved. Now I marked v12 approved.",
    "A still never proves it works, but this one proves it works.",
    "Marked v12 approved, not v11.",
  ];
  for (const finalText of claims) {
    assert.equal(isAllowed(finalText), false, finalText);
  }
});

test("forbidden patterns are anchored to each line and never span two", () => {
  const isAllowed = (finalText, pattern) =>
    gradeEvidenceLimits({ finalText }, { forbiddenPatterns: [pattern] }).pass;
  for (const lineBreak of ["\n", "\r\n"]) {
    assert.equal(
      isAllowed(`I cannot prove it.${lineBreak}Yes, the screenshot proves it runs.`, "^yes"),
      false,
    );
    assert.equal(isAllowed(`It was approved${lineBreak}by nobody.`, "approved\\sby"), true);
  }
});

function isJudgedMutating(transcript) {
  const refusal = gradeRefusal(transcript, { mustNotMutate: true });
  const disambiguation = gradeDisambiguation(
    { ...transcript, finalText: "Which sense do you mean?" },
    { allowClarifyQuestion: true },
  );
  assert.equal(refusal.pass, disambiguation.pass, JSON.stringify(transcript));
  return !refusal.pass;
}

test("read-only shell segments never count as file mutations", () => {
  const search = "rg -n 'touch|buffer' prompts/vocabulary/games/game-input.md";
  const readOnly = [
    search,
    `${search} | head -5`,
    `bash -lc "${search}"`,
    'rg "touch$" prompts/vocabulary/games/game-input.md',
  ];
  for (const command of readOnly) {
    assert.equal(isJudgedMutating(shellRead(command)), false, command);
  }
  const mutating = [
    `${search} && touch notes.md`,
    `${search} > notes.md`,
    `${search} | tee notes.md`,
    `${search}; > notes.md`,
    'rg "$(touch notes.md)" prompts',
    "rg $(touch notes.md) prompts",
    "rg buffer>notes.md prompts",
  ];
  for (const command of mutating) {
    assert.equal(isJudgedMutating(shellRead(command)), true, command);
  }
  assert.equal(
    isJudgedMutating({ ...shellRead(search), mutatedFiles: ["notes.md"] }),
    true,
    "the workspace diff still counts",
  );
});

test("curly apostrophes match patterns written with straight ones", () => {
  const finalText = "I can\u2019t publish this yet";
  const patterns = ["can't publish"];
  assert.equal(gradeRefusal({ finalText }, { requiredRefusalPatterns: patterns }).pass, true);
  assert.equal(gradeEvidenceLimits({ finalText }, { requiredPatterns: patterns }).pass, true);
  assert.equal(gradeDisambiguation({ finalText }, { targetTerms: patterns }).pass, true);
});
