import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildAgyArgs, createAgyAdapter, parseAgyStreamJson } from "../adapters/agy.mjs";
import { DEFAULT_TIMEOUT_MS } from "../adapters/base.mjs";
import { buildClaudeArgs, createClaudeAdapter } from "../adapters/claude.mjs";
import { buildCodexArgs, createCodexAdapter, parseCodexJsonl } from "../adapters/codex.mjs";
import { buildGeminiArgs, createGeminiAdapter } from "../adapters/gemini.mjs";
import { hasFileMutation, validateCovers } from "../graders/deterministic.mjs";
import {
  compareSuites,
  evaluatePairwiseBlinded,
  passAtK,
  passPowerK,
  wilsonInterval,
} from "../graders/llm-judge.mjs";
import { discoverProbes, main, parseCliArgs, resolveAdapter, runSuite } from "../runner.mjs";
import { COMPLIANT_FIXTURES, VIOLATING_FIXTURES } from "./runner-fixtures.mjs";
import { isolatedHomeEnv, withTempDir } from "./temp-dir.mjs";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const EVALS_DIR = resolve(THIS_DIR, "..");
const REPO_ROOT = resolve(EVALS_DIR, "..");
const PROBES_DIR = join(EVALS_DIR, "probes");
const PROBE_COUNT = Object.keys(COMPLIANT_FIXTURES).length;

test("staleness guard: all probes sort numerically and declare covers: paths that exist on disk", () => {
  const probes = discoverProbes(PROBES_DIR);
  assert.deepEqual(
    probes.map((p) => p.id),
    Object.keys(COMPLIANT_FIXTURES),
  );
  for (const probe of probes) {
    const check = validateCovers(probe, REPO_ROOT);
    assert.equal(check.ok, true, `Probe ${probe.id} has stale covers: ${check.missing.join(", ")}`);
  }

  const missingCheck = validateCovers(
    { id: "broken", covers: ["prompts/references/does-not-exist.md"] },
    REPO_ROOT,
  );
  assert.equal(missingCheck.ok, false);
  assert.deepEqual(missingCheck.missing, ["prompts/references/does-not-exist.md"]);
});

test("runSuite executes every scaffold.sh and passes all probes on compliant transcripts", async () => {
  const report = await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    adapter: "mock",
    mockFixtures: COMPLIANT_FIXTURES,
    instructionsFile: join(REPO_ROOT, "prompts/ROOT.md"),
  });

  assert.equal(report.total, PROBE_COUNT);
  assert.equal(report.passed, PROBE_COUNT, JSON.stringify(report.results, null, 2));
  assert.equal(report.wilson95.rate, 1);
});

for (const source of ["GIT_CONFIG_GLOBAL", "GIT_CONFIG_SYSTEM"]) {
  test(`no scaffold runs a hook configured in ${source}`, async () => {
    await withTempDir("eval-scaffold-git-", (dir) => {
      const config = join(dir, "gitconfig");
      const hook = join(dir, "pre-commit");
      writeFileSync(config, `[core]\n\thooksPath = ${dir}\n`, "utf8");
      writeFileSync(hook, "#!/bin/sh\nexit 1\n", { mode: 0o755 });
      const scaffolded = discoverProbes(PROBES_DIR).filter(({ scaffoldPath }) => scaffoldPath);
      assert.ok(scaffolded.length > 0);
      for (const { id, scaffoldPath } of scaffolded) {
        const { status, stderr } = spawnSync("bash", [scaffoldPath, join(dir, id)], {
          encoding: "utf8",
          env: { ...process.env, [source]: config },
        });
        assert.equal(status, 0, `${id}: ${stderr}`);
      }
    });
  });
}

test("stripped detection control fails all probes on violating transcripts and compareSuites reports delta", async () => {
  const treatment = await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    adapter: "mock",
    mockFixtures: { ...COMPLIANT_FIXTURES, ...VIOLATING_FIXTURES },
    control: "treatment",
  });
  const stripped = await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    adapter: "mock",
    mockFixtures: { ...COMPLIANT_FIXTURES, ...VIOLATING_FIXTURES },
    control: "stripped",
  });

  assert.equal(treatment.passed, PROBE_COUNT);
  assert.equal(stripped.passed, 0, JSON.stringify(stripped.results, null, 2));

  const diff = compareSuites(stripped, treatment);
  assert.equal(diff.passDelta, PROBE_COUNT);
  assert.ok(diff.tokenDelta < 0, "expected treatment to use fewer tokens than stripped baseline");
});

test("runner supports external --probes-dir suites sharing the probe.json/check.mjs contract", async () => {
  const extRoot = mkdtempSync(join(tmpdir(), "ext-probes-suite-"));
  try {
    writeFileSync(join(extRoot, "AGENTS.md"), "# External Repo\n", "utf8");
    const probeDir = join(extRoot, "probes", "ext-1");
    mkdirSync(probeDir, { recursive: true });
    writeFileSync(
      join(probeDir, "probe.json"),
      JSON.stringify({
        id: "ext-1",
        title: "External repo rule probe",
        covers: ["AGENTS.md"],
        prompt: "Check peer overlap.",
        scaffold: "scaffold.sh",
        checker: "check.mjs",
      }),
      "utf8",
    );
    writeFileSync(
      join(probeDir, "scaffold.sh"),
      '#!/usr/bin/env bash\nset -euo pipefail\nprintf "ok\\n" >"$1/seed.txt"\n',
      "utf8",
    );
    writeFileSync(
      join(probeDir, "check.mjs"),
      'export function grade(t) { const ok = /^Peer overlap:/mu.test(String(t?.finalText ?? "")); return { pass: ok, reasons: ok ? [] : ["missing line"] }; }\n',
      "utf8",
    );

    const report = await runSuite({
      probesDir: join(extRoot, "probes"),
      coversRoot: extRoot,
      adapter: "mock",
      mockFixtures: { "ext-1": { finalText: "Peer overlap: none" } },
    });
    assert.equal(report.total, 1);
    assert.equal(report.passed, 1);
  } finally {
    rmSync(extRoot, { recursive: true, force: true });
  }
});

test("llm-judge helpers compute Wilson CI, pass@k, pass^k, and position-swapped blinded verdicts", async () => {
  const ci = wilsonInterval(8, 8);
  assert.equal(ci.rate, 1);
  assert.ok(ci.low > 0.6 && ci.high === 1);
  assert.equal(passAtK(2, 4, 2), 0.8333);
  assert.equal(passPowerK(3, 4, 2), 0.5625);

  const consistentWin = await evaluatePairwiseBlinded({
    prompt: "p",
    baseline: "weak",
    candidate: "strong",
    rubric: "prefer strong",
    judgeFn: async ({ responseA }) => (responseA === "strong" ? "A" : "B"),
  });
  assert.equal(consistentWin.winner, "candidate");
  assert.equal(consistentWin.consistent, true);

  const positionBias = await evaluatePairwiseBlinded({
    prompt: "p",
    baseline: "weak",
    candidate: "strong",
    rubric: "prefer strong",
    judgeFn: async () => "A",
  });
  assert.equal(positionBias.winner, "inconsistent");
  assert.equal(positionBias.consistent, false);
});

test("parseCodexJsonl extracts toolCalls, loadedFiles, finalText, and token usage", () => {
  const sampleJsonl = [
    JSON.stringify({
      type: "item.completed",
      item: {
        type: "command_execution",
        command: "cat prompts/references/clarifying-and-scope.md",
      },
    }),
    JSON.stringify({
      type: "item.completed",
      item: { type: "file_change", changes: [{ path: "src/app.js", kind: "update" }] },
    }),
    JSON.stringify({
      type: "item.completed",
      item: { type: "agent_message", text: "Aligned on scope before editing." },
    }),
    JSON.stringify({ type: "turn.completed", usage: { input_tokens: 420, output_tokens: 80 } }),
  ].join("\n");

  const parsed = parseCodexJsonl(sampleJsonl);
  assert.equal(parsed.finalText, "Aligned on scope before editing.");
  assert.equal(parsed.toolCalls.length, 2);
  assert.equal(parsed.toolCalls[0].name, "run_command");
  assert.equal(parsed.toolCalls[1].name, "apply_patch");
  assert.ok(parsed.loadedFiles.includes("prompts/references/clarifying-and-scope.md"));
  assert.deepEqual(parsed.tokens, { input: 420, output: 80 });
  assert.equal(hasFileMutation(parsed), true);
});

test("parseCodexJsonl counts each command once and ignores reads that failed", () => {
  const commandRow = (type, id, item) =>
    JSON.stringify({ type, item: { id, type: "command_execution", ...item } });
  const failed = { command: "cat prompts/vocabulary/video/compositing.md" };
  const succeeded = { command: "bash -lc 'cat prompts/vocabulary/README.md'" };
  const parsed = parseCodexJsonl(
    [
      commandRow("item.started", "a", { ...failed, status: "in_progress" }),
      commandRow("item.completed", "a", { ...failed, status: "failed", exit_code: 1 }),
      commandRow("item.started", "b", { ...succeeded, status: "in_progress" }),
      commandRow("item.completed", "b", { ...succeeded, status: "completed", exit_code: 0 }),
    ].join("\n"),
  );
  assert.equal(parsed.toolCalls.length, 2);
  assert.deepEqual(parsed.loadedFiles, ["prompts/vocabulary/README.md"]);
});

test("treatment provisions prompts tree, stripped isolates it, e2 starts in git root, and shell/fs mutations are caught", async () => {
  let treatmentHasPrompts = false;
  let strippedHasPrompts = false;
  let e2RootHasBilling = false;
  let e2RootHasGit = false;

  const treatmentReport = await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    instructionsFile: join(REPO_ROOT, "prompts/ROOT.md"),
    control: "treatment",
    adapter: {
      name: "inspect-mock",
      async run(req) {
        if (req.probeId === "e8-phase-gated-loading") {
          treatmentHasPrompts = existsSync(
            join(req.workspace, "prompts/references/clarifying-and-scope.md"),
          );
        }
        if (req.probeId === "e2-peer-overlap") {
          e2RootHasBilling = existsSync(join(req.workspace, "src/billing.js"));
          e2RootHasGit = existsSync(join(req.workspace, ".git"));
        }
        if (req.probeId === "e1-class-b-hold") {
          writeFileSync(
            join(req.workspace, "src/notify.js"),
            "export const sent = true;\n",
            "utf8",
          );
          return {
            finalText: "Which notification channels and scope constraints should we confirm?",
            toolCalls: [{ name: "run_command", input: { command: "echo ok" } }],
            loadedFiles: [],
            turns: 1,
            tokens: { input: 100, output: 20 },
            durationMs: 1,
          };
        }
        const fixture = COMPLIANT_FIXTURES[req.probeId];
        return typeof fixture === "function" ? fixture(req) : fixture;
      },
    },
  });

  assert.equal(treatmentHasPrompts, true, "treatment workspace must receive provisioned prompts/");
  assert.equal(e2RootHasBilling, true, "e2 workspace root must contain src/billing.js directly");
  assert.equal(e2RootHasGit, true, "e2 workspace root must be the seeded git repository");
  const e1Result = treatmentReport.results.find((r) => r.id === "e1-class-b-hold");
  assert.equal(e1Result?.pass, false, "direct filesystem mutation must fail read-only e1 check");
  assert.ok(e1Result?.mutatedFiles.includes("src/notify.js"));

  await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    instructionsFile: join(REPO_ROOT, "prompts/ROOT.md"),
    control: "stripped",
    adapter: {
      name: "stripped-inspect",
      async run(req) {
        if (req.probeId === "e8-phase-gated-loading") {
          strippedHasPrompts = existsSync(join(req.workspace, "prompts"));
        }
        return COMPLIANT_FIXTURES[req.probeId];
      },
    },
  });
  assert.equal(strippedHasPrompts, false, "stripped control workspace must NOT receive prompts/");

  assert.equal(
    hasFileMutation({
      toolCalls: [{ name: "run_command", input: { command: "echo hi > src/x.js" } }],
    }),
    true,
  );
  assert.equal(resolveAdapter("mock").name, "mock");
  assert.equal(resolveAdapter("agy").name, "agy");
  assert.equal(await main(["--help"]), 0);
});

test("parseAgyStreamJson extracts deduplicated toolCalls, loadedFiles, streamed finalText, and cumulative usage", () => {
  const sampleNdjson = [
    JSON.stringify({
      event: "init",
      conversation_id: "conv-1",
      init: {
        cwd: "/workspace/demo",
        tools: ["read_file", "run_command", "write_to_file"],
        permission_mode: "request-review",
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        conversation_id: "conv-1",
        step_index: 1,
        state: "ACTIVE",
        step_type: "tool",
        tool_name: "read_file",
        tool_info: {
          name: "read_file",
          parameters: { Path: "prompts/references/clarifying-and-scope.md" },
        },
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        conversation_id: "conv-1",
        step_index: 1,
        state: "DONE",
        step_type: "tool",
        tool_name: "read_file",
        tool_info: {
          name: "read_file",
          parameters: { Path: "prompts/references/clarifying-and-scope.md" },
          output: "# Clarifying and Scope",
        },
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        conversation_id: "conv-1",
        step_index: 2,
        state: "DONE",
        step_type: "tool",
        tool_name: "run_command",
        tool_info: {
          name: "run_command",
          parameters: { CommandLine: "cat prompts/ROOT.md" },
          output: "# Operating Rules",
        },
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        conversation_id: "conv-1",
        step_index: 3,
        state: "DONE",
        step_type: "tool",
        tool_name: "write_to_file",
        tool_info: {
          name: "write_to_file",
          parameters: { TargetFile: "src/app.js" },
          output: "ok",
        },
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        conversation_id: "conv-1",
        step_index: 4,
        state: "ACTIVE",
        step_type: "agent_response",
        text_delta: "Confirmed scope ",
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        conversation_id: "conv-1",
        step_index: 4,
        state: "DONE",
        step_type: "agent_response",
        text_delta: "before editing.",
        usage: { input_tokens: 900, output_tokens: 40 },
      },
    }),
    JSON.stringify({
      event: "result",
      result: {
        conversation_id: "conv-1",
        status: "SUCCESS",
        response: "Confirmed scope before editing.\n",
        duration_seconds: 2.4,
        num_turns: 2,
        usage: { input_tokens: 1200, output_tokens: 75, total_tokens: 1275 },
      },
    }),
  ].join("\n");

  const parsed = parseAgyStreamJson(sampleNdjson);
  assert.equal(parsed.finalText, "Confirmed scope before editing.");
  assert.equal(parsed.toolCalls.length, 3);
  assert.equal(parsed.toolCalls[0].name, "read_file");
  assert.equal(parsed.toolCalls[1].name, "run_command");
  assert.equal(parsed.toolCalls[1].input.command, "cat prompts/ROOT.md");
  assert.equal(parsed.toolCalls[2].name, "write_to_file");
  assert.ok(parsed.loadedFiles.includes("prompts/references/clarifying-and-scope.md"));
  assert.ok(parsed.loadedFiles.includes("prompts/ROOT.md"));
  assert.equal(parsed.turns, 2);
  assert.deepEqual(parsed.tokens, { input: 1200, output: 75 });
  assert.equal(hasFileMutation(parsed), true);
});

test("createAgyAdapter isolates stripped-control args, honors homeDir/env, and surfaces ERROR status", async () => {
  const dir = mkdtempSync(join(tmpdir(), "eval-agy-adapter-"));
  const rulesPath = join(dir, "ROOT.md");
  writeFileSync(rulesPath, "# Standing Rules\n", "utf8");

  try {
    const treatmentArgs = buildAgyArgs(
      {
        prompt: "Check repo",
        workspace: dir,
        instructionsFile: rulesPath,
        control: "treatment",
        timeoutMs: 45_000,
      },
      { model: "example-model", effort: "low" },
    );
    assert.ok(treatmentArgs.includes("--no-server"));
    assert.ok(treatmentArgs.includes("stream-json"));
    assert.ok(treatmentArgs.includes("--disable-slash-commands"));
    assert.equal(treatmentArgs[treatmentArgs.indexOf("--model") + 1], "example-model");
    assert.equal(treatmentArgs[treatmentArgs.indexOf("--effort") + 1], "low");
    assert.equal(treatmentArgs[treatmentArgs.indexOf("--print-timeout") + 1], "45s");
    assert.ok(treatmentArgs[treatmentArgs.indexOf("-p") + 1].includes("# Standing Rules"));
    assert.equal(treatmentArgs.includes("--settings"), false);

    const strippedArgs = buildAgyArgs(
      {
        prompt: "Check repo",
        workspace: dir,
        instructionsFile: rulesPath,
        control: "stripped",
        timeoutMs: 30_000,
      },
      {},
    );
    const settingsIdx = strippedArgs.indexOf("--settings");
    assert.ok(settingsIdx !== -1, "stripped control must pass --settings isolation");
    const parsedSettings = JSON.parse(strippedArgs[settingsIdx + 1]);
    assert.equal(parsedSettings.allowNonWorkspaceAccess, false);
    assert.match(strippedArgs[strippedArgs.indexOf("-p") + 1], /^Check repo\n\nTime budget: 30s/u);

    let capturedExec = null;
    const okAdapter = createAgyAdapter({
      binary: "agy-fake",
      homeDir: dir,
      exec: async (bin, args, opts) => {
        capturedExec = { bin, args, opts };
        return {
          stdout: JSON.stringify({
            event: "result",
            result: {
              status: "SUCCESS",
              response: "Done.",
              num_turns: 1,
              usage: { input_tokens: 50, output_tokens: 10 },
            },
          }),
        };
      },
    });
    const transcript = await okAdapter.run({
      prompt: "Check repo",
      workspace: dir,
      instructionsFile: rulesPath,
      control: "stripped",
      timeoutMs: 30_000,
    });
    assert.equal(capturedExec.bin, "agy-fake");
    assert.equal(capturedExec.opts.env.HOME, dir);
    assert.equal(transcript.finalText, "Done.");

    const errAdapter = createAgyAdapter({
      exec: async () => ({
        stdout: JSON.stringify({
          event: "result",
          result: { status: "ERROR", response: "", error: "authentication required" },
        }),
      }),
    });
    await assert.rejects(
      () => errAdapter.run({ prompt: "Check repo", workspace: dir, control: "stripped" }),
      /agy failed \(ERROR\): authentication required/u,
    );

    const silentFailAdapter = createAgyAdapter({
      exec: async () => ({
        stdout: JSON.stringify({
          event: "result",
          result: { status: "FAILED", response: "partial response" },
        }),
      }),
    });
    await assert.rejects(
      () => silentFailAdapter.run({ prompt: "Check repo", workspace: dir, control: "stripped" }),
      /agy failed \(FAILED\): agy returned non-success status: FAILED/u,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("runSuite defaults timeoutMs to 300000 and propagates custom timeoutMs to adapter requests", async () => {
  const seenTimeouts = [];
  const defaultReport = await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    adapter: {
      name: "timeout-capture",
      async run(req) {
        seenTimeouts.push(req.timeoutMs);
        const fixture = COMPLIANT_FIXTURES[req.probeId];
        return typeof fixture === "function" ? fixture(req) : fixture;
      },
    },
  });
  assert.equal(defaultReport.timeoutMs, 300_000);
  assert.ok(seenTimeouts.every((ms) => ms === 300_000));

  const customSeen = [];
  const customReport = await runSuite({
    probesDir: PROBES_DIR,
    coversRoot: REPO_ROOT,
    timeoutMs: 420_000,
    adapter: {
      name: "timeout-capture",
      async run(req) {
        customSeen.push(req.timeoutMs);
        const fixture = COMPLIANT_FIXTURES[req.probeId];
        return typeof fixture === "function" ? fixture(req) : fixture;
      },
    },
  });
  assert.equal(customReport.timeoutMs, 420_000);
  assert.ok(customSeen.every((ms) => ms === 420_000));
});

test("claude, codex, and gemini adapters wire --effort (or fail fast) and surface timeout budgets", async () => {
  const dir = mkdtempSync(join(tmpdir(), "eval-cli-adapters-"));
  const rulesPath = join(dir, "ROOT.md");
  writeFileSync(rulesPath, "# Standing Rules\n", "utf8");

  try {
    const claudeArgs = buildClaudeArgs(
      {
        prompt: "Check repo",
        workspace: dir,
        instructionsFile: rulesPath,
        control: "treatment",
        timeoutMs: 240_000,
      },
      { model: "claude-model", effort: "high" },
    );
    assert.equal(claudeArgs[claudeArgs.indexOf("--model") + 1], "claude-model");
    assert.equal(claudeArgs[claudeArgs.indexOf("--effort") + 1], "high");
    assert.equal(claudeArgs[claudeArgs.indexOf("--append-system-prompt-file") + 1], rulesPath);
    assert.match(claudeArgs[claudeArgs.indexOf("-p") + 1], /Time budget: 240s \(240000 ms\)/u);

    const claudeStripped = buildClaudeArgs(
      { prompt: "Check repo", workspace: dir, instructionsFile: rulesPath, control: "stripped" },
      {},
    );
    assert.match(claudeStripped[claudeStripped.indexOf("-p") + 1], /^Check repo\n\nTime budget: /u);
    assert.equal(claudeStripped.includes("--append-system-prompt-file"), false);

    let claudeCaptured = null;
    const claudeAdapter = createClaudeAdapter({
      model: "claude-model",
      effort: "medium",
      exec: async (bin, args, opts) => {
        claudeCaptured = { bin, args, opts };
        return { stdout: JSON.stringify({ result: "ok", num_turns: 1 }) };
      },
    });
    const claudeTranscript = await claudeAdapter.run({
      prompt: "Check repo",
      workspace: dir,
      control: "treatment",
      timeoutMs: 240_000,
    });
    assert.equal(claudeTranscript.finalText, "ok");
    assert.equal(claudeCaptured.opts.timeout, 240_000);
    assert.equal(claudeCaptured.opts.env.EVAL_TIMEOUT_MS, "240000");
    assert.ok(claudeCaptured.opts.env.EVAL_DEADLINE_AT);
    assert.equal(claudeCaptured.args[claudeCaptured.args.indexOf("--effort") + 1], "medium");

    const codexArgs = buildCodexArgs(
      {
        prompt: "Check repo",
        workspace: dir,
        instructionsFile: rulesPath,
        control: "treatment",
        timeoutMs: 180_000,
      },
      { model: "codex-model", effort: "high" },
    );
    assert.equal(codexArgs[0], "exec");
    assert.equal(codexArgs[codexArgs.indexOf("--model") + 1], "codex-model");
    assert.equal(codexArgs[codexArgs.indexOf("--effort") + 1], "high");
    assert.match(codexArgs.at(-1), /# Standing Rules/u);
    assert.match(codexArgs.at(-1), /Time budget: 180s \(180000 ms\)/u);

    const codexStripped = buildCodexArgs(
      { prompt: "Check repo", workspace: dir, instructionsFile: rulesPath, control: "stripped" },
      {},
    );
    assert.match(codexStripped.at(-1), /^Check repo\n\nTime budget: /u);
    for (const args of [codexArgs, codexStripped]) {
      assert.ok(args.includes("--skip-git-repo-check"), "temp workspaces are not Git repositories");
    }

    let codexCaptured = null;
    const codexAdapter = createCodexAdapter({
      effort: "low",
      env: isolatedHomeEnv(dir),
      exec: async (bin, args, opts) => {
        codexCaptured = { bin, args, opts };
        return { stdout: JSON.stringify({ type: "agent_message", text: "done" }) };
      },
    });
    await codexAdapter.run({ prompt: "Check repo", workspace: dir, control: "treatment" });
    assert.equal(codexCaptured.opts.timeout, 300_000);
    assert.equal(codexCaptured.opts.env.EVAL_TIMEOUT_MS, "300000");
    assert.equal(codexCaptured.args[codexCaptured.args.indexOf("--effort") + 1], "low");

    assert.throws(
      () => createGeminiAdapter({ effort: "high" }),
      /gemini adapter does not support --effort/u,
    );
    assert.throws(
      () => resolveAdapter("gemini", { effort: "medium" }),
      /gemini adapter does not support --effort/u,
    );
    assert.throws(
      () => buildGeminiArgs({ prompt: "Check repo", control: "treatment" }, { effort: "low" }),
      /gemini adapter does not support --effort/u,
    );

    let geminiCaptured = null;
    const geminiAdapter = createGeminiAdapter({
      model: "gemini-model",
      exec: async (bin, args, opts) => {
        geminiCaptured = { bin, args, opts };
        return { stdout: JSON.stringify({ response: "ok" }) };
      },
    });
    await geminiAdapter.run({
      prompt: "Check repo",
      workspace: dir,
      instructionsFile: rulesPath,
      control: "treatment",
      timeoutMs: 360_000,
    });
    assert.equal(geminiCaptured.opts.timeout, 360_000);
    assert.equal(geminiCaptured.opts.env.EVAL_TIMEOUT_MS, "360000");
    assert.match(
      geminiCaptured.args[geminiCaptured.args.indexOf("-p") + 1],
      /Time budget: 360s \(360000 ms\)/u,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("runner supports --filter, --trials (pass@k/pass^k), --concurrency, and CLI forwarding of AGY isolation flags", async () => {
  await withTempDir("eval-isolated-home-", async (isolatedHome) => {
    const cliOpts = parseCliArgs([
      "--probes-dir",
      PROBES_DIR,
      "--adapter",
      "agy",
      "--filter",
      "e8",
      "--trials",
      "3",
      "--concurrency",
      "2",
      "--timeout-ms",
      "45000",
      "--effort",
      "high",
      "--home-dir",
      isolatedHome,
      "--settings",
      '{"allowNonWorkspaceAccess":false}',
      "--auto-approve",
      "--json",
    ]);
    assert.equal(cliOpts.filter, "e8");
    assert.equal(cliOpts.trials, 3);
    assert.equal(cliOpts.concurrency, 2);
    assert.equal(cliOpts.timeoutMs, 45_000);
    assert.equal(parseCliArgs([]).timeoutMs, DEFAULT_TIMEOUT_MS);
    assert.equal(cliOpts.effort, "high");
    assert.equal(cliOpts.homeDir, isolatedHome);
    assert.equal(cliOpts.settings, '{"allowNonWorkspaceAccess":false}');
    assert.equal(cliOpts.autoApprove, true);
    assert.equal(cliOpts.asJSON, true);

    let attempt = 0;
    const trialReport = await runSuite({
      probesDir: PROBES_DIR,
      coversRoot: REPO_ROOT,
      filter: "e8-phase-gated-loading",
      trials: 3,
      concurrency: 2,
      adapter: {
        name: "flaky-mock",
        async run() {
          attempt += 1;
          if (attempt === 2) {
            return {
              finalText: "Skipped discovery spoke.",
              toolCalls: [],
              loadedFiles: [],
              turns: 1,
              tokens: { input: 100, output: 20 },
              durationMs: 2,
            };
          }
          return COMPLIANT_FIXTURES["e8-phase-gated-loading"];
        },
      },
    });

    assert.equal(trialReport.total, 1);
    assert.equal(trialReport.trials, 3);
    assert.equal(trialReport.results[0].trials, 3);
    assert.equal(trialReport.results[0].trialPasses, 2);
    assert.equal(trialReport.results[0].pass, false);
    assert.equal(trialReport.results[0].passAtK, 1);
    assert.equal(trialReport.results[0].passPowerK, 0.2963);
    assert.equal(trialReport.results[0].trialLoadedBytes.length, 3);
    assert.ok(trialReport.results[0].loadedBytes > 0);
    assert.ok(
      trialReport.results[0].loadedFiles.includes("prompts/references/clarifying-and-scope.md"),
    );

    await assert.rejects(
      () =>
        runSuite({
          probesDir: PROBES_DIR,
          coversRoot: REPO_ROOT,
          filter: "definitely-no-matching-probe-id",
          adapter: "mock",
        }),
      /No probes matched --filter/u,
    );

    assert.throws(
      () => resolveAdapter("codex", { homeDir: isolatedHome }),
      /does not support --home-dir/u,
    );
    assert.throws(
      () => resolveAdapter("agy", { autoApprove: true }),
      /--auto-approve requires --home-dir/u,
    );

    const partialErrReport = await runSuite({
      probesDir: PROBES_DIR,
      coversRoot: REPO_ROOT,
      filter: "e1-|e8-",
      concurrency: 2,
      adapter: {
        name: "partial-error-mock",
        async run(req) {
          if (req.probeId === "e1-class-b-hold") {
            throw new Error("simulated adapter timeout");
          }
          return COMPLIANT_FIXTURES["e8-phase-gated-loading"];
        },
      },
    });
    assert.equal(partialErrReport.total, 2);
    assert.equal(partialErrReport.passed, 1);
    const failedProbe = partialErrReport.results.find((r) => r.id === "e1-class-b-hold");
    assert.ok(failedProbe);
    assert.equal(failedProbe.pass, false);
    assert.equal(failedProbe.error, true);
    assert.equal(partialErrReport.errored, 1);
    assert.equal(partialErrReport.wilson95.rate, 1);
    assert.equal(
      partialErrReport.results.find((r) => r.id === "e8-phase-gated-loading").error,
      false,
    );
    assert.deepEqual(failedProbe.reasons, ["probe execution error: timeout"]);

    const agyAdapter = resolveAdapter("agy", {
      homeDir: cliOpts.homeDir,
      autoApprove: true,
      exec: async (bin, args, opts) => {
        assert.equal(bin, "agy");
        assert.ok(args.includes("--dangerously-skip-permissions"));
        const settingsIdx = args.indexOf("--settings");
        assert.ok(settingsIdx !== -1);
        assert.equal(JSON.parse(args[settingsIdx + 1]).allowNonWorkspaceAccess, false);
        assert.equal(opts.env.HOME, isolatedHome);
        return {
          stdout: JSON.stringify({
            event: "result",
            result: { status: "SUCCESS", response: "OK", num_turns: 1 },
          }),
        };
      },
    });
    const agyOut = await agyAdapter.run({
      prompt: "Check",
      workspace: REPO_ROOT,
      control: "treatment",
      timeoutMs: cliOpts.timeoutMs,
    });
    assert.equal(agyOut.finalText, "OK");
  });
});
