#!/usr/bin/env node
import { execFile } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

import { createAgyAdapter } from "./adapters/agy.mjs";
import {
  assertAgentRunner,
  CONTROL_MODES,
  DEFAULT_TIMEOUT_MS,
  isStrippedControl,
  MAX_TIMEOUT_MS,
  VALID_CONTROLS,
} from "./adapters/base.mjs";
import { createClaudeAdapter } from "./adapters/claude.mjs";
import { createCodexAdapter } from "./adapters/codex.mjs";
import { createGeminiAdapter } from "./adapters/gemini.mjs";
import { createMockAdapter } from "./adapters/mock.mjs";
import { describeExecutionError } from "./execution-errors.mjs";
import {
  diffWorkspaceSnapshots,
  runCheckerModule,
  snapshotWorkspace,
  validateCovers,
} from "./graders/deterministic.mjs";
import { compareSuites, passAtK, passPowerK, wilsonInterval } from "./graders/llm-judge.mjs";
import { computePromptLoadedMetrics } from "./graders/vocabulary.mjs";
import { createTranscriptRecorder } from "./transcript-artifacts.mjs";

const execFileAsync = promisify(execFile);
const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, "..");
const REPORT_SCHEMA_VERSION = "agent-prompts.evals.v1";
const SCAFFOLD_TIMEOUT_MS = 30_000;
const DEFAULT_TRIALS = 1;
const DEFAULT_CONCURRENCY = 1;
const POSITIVE_INT_RE = /^[1-9]\d*$/u;
const ADAPTER_OPTION_SUPPORT = Object.freeze({
  homeDir: { flag: "--home-dir", adapters: ["agy"] },
  settings: { flag: "--settings", adapters: ["agy"] },
  autoApprove: { flag: "--auto-approve", adapters: ["agy", "claude"] },
  permissionMode: { flag: "--permission-mode", adapters: ["claude"] },
});
const EXIT_CODES = Object.freeze({ passed: 0, behavioralFailure: 1, executionError: 2 });

export function discoverProbes(probesDir) {
  const root = resolve(probesDir);
  const dirs = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => join(root, entry.name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const probes = [];
  for (const dir of dirs) {
    const manifestPath = join(dir, "probe.json");
    const spec = JSON.parse(readFileSync(manifestPath, "utf8"));
    const probe = {
      id: String(spec.id),
      title: String(spec.title ?? spec.id),
      covers: Array.isArray(spec.covers) ? spec.covers.map(String) : [],
      prompt: String(spec.prompt ?? ""),
      dir,
      scaffoldPath: spec.scaffold ? resolve(dir, String(spec.scaffold)) : null,
      checkerPath: resolve(dir, String(spec.checker ?? "check.mjs")),
    };
    if (spec.expectations !== undefined) {
      probe.expectations = spec.expectations;
    }
    if (Array.isArray(spec.tags)) {
      probe.tags = spec.tags.map(String);
    }
    if (spec.budget !== undefined) {
      probe.budget = spec.budget;
    }
    probes.push(probe);
  }
  return probes;
}

function isProvided(value) {
  return value !== undefined && value !== null;
}

function listAdapterSpecificOptions(options) {
  return Object.keys(ADAPTER_OPTION_SUPPORT).filter(
    (key) => isProvided(options[key]) && options[key] !== false,
  );
}

function assertOptionsSupported(adapterName, options) {
  for (const key of listAdapterSpecificOptions(options)) {
    const { flag, adapters } = ADAPTER_OPTION_SUPPORT[key];
    if (!adapters.includes(adapterName)) {
      throw new Error(
        `Adapter "${adapterName}" does not support ${flag} (supported by: ${adapters.join(", ")}).`,
      );
    }
  }
}

export function resolveAdapter(name, options = {}) {
  const normalized = String(name || "mock").toLowerCase();
  assertOptionsSupported(normalized, options);
  switch (normalized) {
    case "mock":
      return assertAgentRunner(createMockAdapter(options));
    case "agy":
      return assertAgentRunner(createAgyAdapter(options));
    case "claude":
      return assertAgentRunner(createClaudeAdapter(options));
    case "codex":
      return assertAgentRunner(createCodexAdapter(options));
    case "gemini":
      return assertAgentRunner(createGeminiAdapter(options));
    default:
      throw new Error(`Unknown adapter "${name}" (expected mock, agy, claude, codex, or gemini).`);
  }
}

function buildFilterPredicate(filter) {
  if (!filter) {
    return () => true;
  }
  if (filter instanceof RegExp) {
    return (probe) =>
      filter.test(probe.id) ||
      filter.test(probe.title) ||
      (probe.tags ?? []).some((tag) => filter.test(tag));
  }
  const raw = String(filter);
  const regex = new RegExp(raw, "iu");
  return (probe) =>
    probe.id === raw ||
    regex.test(probe.id) ||
    regex.test(probe.title) ||
    (probe.tags ?? []).some((tag) => regex.test(tag));
}

function parsePositiveInt(value, fallback, label, max = Number.MAX_SAFE_INTEGER) {
  if (!isProvided(value)) {
    return fallback;
  }
  const raw = String(value);
  const parsed = Number(raw);
  if (!POSITIVE_INT_RE.test(raw) || parsed > max) {
    throw new Error(
      `Invalid ${label} value "${raw}" (expected a positive integer, at most ${max}).`,
    );
  }
  return parsed;
}

function parseControl(value, label) {
  const control = value ?? CONTROL_MODES.treatment;
  if (!VALID_CONTROLS.has(control)) {
    throw new Error(
      `Invalid ${label} value "${control}" (expected ${[...VALID_CONTROLS].join(" or ")}).`,
    );
  }
  return control;
}

async function runWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(concurrency, Math.max(1, items.length));

  async function runWorker() {
    while (nextIndex < items.length) {
      const idx = nextIndex;
      nextIndex += 1;
      results[idx] = await worker(items[idx], idx);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}

function createSuiteAdapter(options) {
  if (typeof options.adapter === "object" && options.adapter !== null) {
    const ignoredOptions = listAdapterSpecificOptions(options);
    if (ignoredOptions.length > 0) {
      throw new Error(
        `${ignoredOptions.join(", ")}: no effect on a preconstructed adapter; set when creating the adapter.`,
      );
    }
    return assertAgentRunner(options.adapter);
  }
  return resolveAdapter(options.adapter ?? "mock", {
    fixtures: options.mockFixtures,
    fixturesPath: options.mockFixturesPath,
    model: options.model,
    effort: options.effort,
    homeDir: options.homeDir,
    settings: options.settings,
    autoApprove: options.autoApprove,
    permissionMode: options.permissionMode,
  });
}

export async function runSuite(options = {}) {
  const probesDir = resolve(options.probesDir ?? join(THIS_DIR, "probes"));
  const coversRoot = resolve(options.coversRoot ?? inferCoversRoot(probesDir));
  const control = parseControl(options.control, "control");
  const timeoutMs = parsePositiveInt(
    options.timeoutMs,
    DEFAULT_TIMEOUT_MS,
    "timeoutMs",
    MAX_TIMEOUT_MS,
  );
  const trials = parsePositiveInt(options.trials, DEFAULT_TRIALS, "trials");
  const concurrency = parsePositiveInt(options.concurrency, DEFAULT_CONCURRENCY, "concurrency");
  const adapter = createSuiteAdapter(options);

  const discovered = discoverProbes(probesDir);
  if (discovered.length === 0) {
    throw new Error(`No probes found in "${probesDir}".`);
  }
  const probes = discovered.filter(buildFilterPredicate(options.filter));
  if (probes.length === 0) {
    throw new Error(`No probes matched --filter "${options.filter}".`);
  }
  const ctx = {
    adapter,
    coversRoot,
    control,
    timeoutMs,
    instructionsFile: options.instructionsFile ?? null,
    recordTranscript: createTranscriptRecorder(options.transcriptsDir, {
      schemaVersion: REPORT_SCHEMA_VERSION,
      adapter: adapter.name,
      control,
      trials,
    }),
  };
  const results = await runWithConcurrency(probes, concurrency, (probe) =>
    runProbeTrials(probe, ctx, trials),
  );

  const passed = results.filter((r) => r.pass).length;
  const errored = results.filter((r) => r.error).length;
  const totalLoadedBytes = results.reduce((sum, r) => sum + (r.loadedBytes ?? 0), 0);
  const totalVocabLoadedBytes = results.reduce((sum, r) => sum + (r.vocabLoadedBytes ?? 0), 0);
  return {
    schemaVersion: REPORT_SCHEMA_VERSION,
    adapter: adapter.name,
    control,
    timeoutMs,
    probesDir,
    coversRoot,
    trials,
    total: results.length,
    passed,
    errored,
    totalLoadedBytes,
    totalVocabLoadedBytes,
    wilson95: wilsonInterval(passed, results.length - errored),
    results,
  };
}

async function runProbeTrials(probe, ctx, trials) {
  const trialResults = [];
  for (let trial = 1; trial <= trials; trial += 1) {
    const { result, transcript } = await runSingleProbe(probe, ctx);
    trialResults.push(withRunErrors(result, ctx.recordTranscript({ result, transcript, trial })));
  }
  return trials === 1 ? trialResults[0] : aggregateTrialResults(probe, trialResults);
}

function aggregateTrialResults(probe, trialResults) {
  const trialCount = trialResults.length;
  const trialPasses = trialResults.filter((r) => r.pass).length;
  const trialErrors = trialResults.filter((r) => r.error).length;
  const isIncompleteTrialSet = trialErrors > 0;
  const reasons = trialResults.flatMap((r, idx) =>
    r.reasons.map((reason) => `trial ${idx + 1}: ${reason}`),
  );
  const mutatedSet = new Set(trialResults.flatMap((r) => r.mutatedFiles ?? []));
  const loadedFilesSet = new Set(trialResults.flatMap((r) => r.loadedFiles ?? []));
  const trialLoadedBytes = trialResults.map((r) => r.loadedBytes ?? 0);
  const trialVocabLoadedBytes = trialResults.map((r) => r.vocabLoadedBytes ?? 0);
  const loadedBytes = trialLoadedBytes.reduce((sum, n) => sum + n, 0);
  const vocabLoadedBytes = trialVocabLoadedBytes.reduce((sum, n) => sum + n, 0);
  const tokens = {
    input: trialResults.reduce((sum, r) => sum + (r.tokens?.input ?? 0), 0),
    output: trialResults.reduce((sum, r) => sum + (r.tokens?.output ?? 0), 0),
  };
  const turns = trialResults.reduce((sum, r) => sum + (r.turns ?? 0), 0);
  const durationMs = trialResults.reduce((sum, r) => sum + (r.durationMs ?? 0), 0);

  return {
    id: probe.id,
    title: probe.title,
    covers: probe.covers,
    pass: trialPasses === trialCount,
    error: trialErrors > 0,
    reasons,
    trials: trialCount,
    trialPasses,
    trialErrors,
    passAtK: isIncompleteTrialSet ? null : passAtK(trialPasses, trialCount, trialCount),
    passPowerK: isIncompleteTrialSet ? null : passPowerK(trialPasses, trialCount, trialCount),
    mutatedFiles: [...mutatedSet].sort((a, b) => a.localeCompare(b)),
    loadedFiles: [...loadedFilesSet].sort((a, b) => a.localeCompare(b)),
    loadedBytes,
    vocabLoadedBytes,
    trialLoadedBytes,
    trialVocabLoadedBytes,
    tokens,
    turns,
    durationMs,
  };
}

function createErroredResult(probe, reason, durationMs = 0) {
  return {
    id: probe.id,
    title: probe.title,
    covers: probe.covers,
    pass: false,
    error: true,
    reasons: [reason],
    mutatedFiles: [],
    loadedFiles: [],
    loadedBytes: 0,
    vocabLoadedBytes: 0,
    tokens: { input: 0, output: 0 },
    turns: 0,
    durationMs,
  };
}

async function runSingleProbe(probe, ctx) {
  const started = Date.now();
  let workspace = null;
  let outcome;
  try {
    const coverCheck = validateCovers(probe, ctx.coversRoot);
    if (!coverCheck.ok) {
      return {
        result: createErroredResult(probe, `stale covers paths: ${coverCheck.missing.join(", ")}`),
      };
    }
    workspace = mkdtempSync(join(tmpdir(), "eval-probe-"));
    outcome = await executeProbeInWorkspace(probe, ctx, workspace);
  } catch (err) {
    const reason = `probe execution error: ${describeExecutionError(err)}`;
    outcome = { result: createErroredResult(probe, reason, Date.now() - started) };
  }
  return { ...outcome, result: withRunErrors(outcome.result, removeWorkspace(workspace)) };
}

function removeWorkspace(workspace) {
  if (!workspace) {
    return [];
  }
  const reasons = [];
  for (const dir of [`${workspace}.peer-worktree`, workspace]) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch (err) {
      reasons.push(`workspace cleanup error: ${describeExecutionError(err)}`);
    }
  }
  return reasons;
}

function withRunErrors(result, errorReasons) {
  if (errorReasons.length === 0) {
    return result;
  }
  return { ...result, pass: false, error: true, reasons: [...result.reasons, ...errorReasons] };
}

async function executeProbeInWorkspace(probe, ctx, workspace) {
  if (probe.scaffoldPath) {
    await execFileAsync("bash", [probe.scaffoldPath, workspace], { timeout: SCAFFOLD_TIMEOUT_MS });
  }
  const { instructionsFile, ignoredTopNames } = prepareWorkspaceInstructions(
    ctx.instructionsFile,
    ctx.control,
    workspace,
  );
  const beforeSnap = snapshotWorkspace(workspace, ignoredTopNames);
  const transcript = await ctx.adapter.run({
    probeId: probe.id,
    prompt: probe.prompt,
    workspace,
    instructionsFile,
    control: ctx.control,
    timeoutMs: ctx.timeoutMs,
  });
  const mutatedFiles = diffWorkspaceSnapshots(
    beforeSnap,
    snapshotWorkspace(workspace, ignoredTopNames),
  );
  const enrichedTranscript = {
    ...transcript,
    mutatedFiles: [...(transcript.mutatedFiles ?? []), ...mutatedFiles],
  };
  const loadMetrics = computePromptLoadedMetrics(enrichedTranscript, workspace, ctx.coversRoot);
  const grade = await runCheckerModule(probe.checkerPath, enrichedTranscript, {
    probe,
    workspace,
    coversRoot: ctx.coversRoot,
  });
  const result = {
    id: probe.id,
    title: probe.title,
    covers: probe.covers,
    pass: grade.pass,
    error: false,
    reasons: grade.reasons,
    mutatedFiles: enrichedTranscript.mutatedFiles,
    loadedFiles: loadMetrics.loadedFiles,
    loadedBytes: loadMetrics.loadedBytes,
    vocabLoadedBytes: loadMetrics.vocabLoadedBytes,
    tokens: transcript.tokens,
    turns: transcript.turns,
    durationMs: transcript.durationMs,
  };
  return { result, transcript };
}

function prepareWorkspaceInstructions(instructionsFile, control, workspace) {
  const ignoredTopNames = new Set([".git"]);
  if (!instructionsFile || isStrippedControl(control)) {
    return { instructionsFile: null, ignoredTopNames };
  }
  const provisioned = provisionInstructionTree(instructionsFile, workspace);
  if (!provisioned) {
    return { instructionsFile: resolve(instructionsFile), ignoredTopNames };
  }
  ignoredTopNames.add(provisioned.topName);
  return { instructionsFile: provisioned.instructionsPath, ignoredTopNames };
}

function provisionInstructionTree(instructionsFile, workspace) {
  const absFile = resolve(instructionsFile);
  if (!existsSync(absFile)) {
    return null;
  }
  const sourceDir = dirname(absFile);
  if (existsGitDir(sourceDir)) {
    return provisionSingleInstructionFile(absFile, workspace);
  }
  const topName = basename(sourceDir);
  if (!topName || topName === "." || topName === "/") {
    return null;
  }
  const destDir = join(workspace, topName);
  if (!existsSync(destDir)) {
    cpSync(sourceDir, destDir, { recursive: true });
  }
  return {
    topName,
    instructionsPath: join(destDir, basename(absFile)),
  };
}

function provisionSingleInstructionFile(absFile, workspace) {
  const topName = basename(absFile);
  const instructionsPath = join(workspace, topName);
  if (existsSync(instructionsPath)) {
    return null;
  }
  copyFileSync(absFile, instructionsPath);
  return { topName, instructionsPath };
}

function inferCoversRoot(probesDir) {
  const normalized = resolve(probesDir);
  if (normalized.startsWith(REPO_ROOT)) {
    return REPO_ROOT;
  }
  let cur = normalized;
  while (true) {
    const parent = dirname(cur);
    if (parent === cur) return normalized;
    if (existsGitDir(cur)) return cur;
    cur = parent;
  }
}

function existsGitDir(dir) {
  try {
    statSync(join(dir, ".git"));
    return true;
  } catch {
    return false;
  }
}

const VALUE_FLAG_KEYS = {
  "--probes-dir": "probesDir",
  "--adapter": "adapter",
  "--model": "model",
  "--effort": "effort",
  "--timeout-ms": "timeoutMs",
  "--instructions": "instructionsFile",
  "--control": "control",
  "--mock-fixtures": "mockFixturesPath",
  "--covers-root": "coversRoot",
  "--filter": "filter",
  "--trials": "trials",
  "--concurrency": "concurrency",
  "--home-dir": "homeDir",
  "--settings": "settings",
  "--permission-mode": "permissionMode",
  "--transcripts-dir": "transcriptsDir",
};

const BOOL_FLAG_KEYS = {
  "--json": "asJSON",
  "--auto-approve": "autoApprove",
  "-h": "help",
  "--help": "help",
};

const COMPARE_FLAG = "--compare";
const COMPARE_REPORT_COUNT = 2;
const KNOWN_CLI_FLAGS = new Set([
  ...Object.keys(VALUE_FLAG_KEYS),
  ...Object.keys(BOOL_FLAG_KEYS),
  COMPARE_FLAG,
]);

function takeFlagValues(argv, flagIndex, count) {
  const values = argv.slice(flagIndex + 1, flagIndex + 1 + count);
  if (values.length < count) {
    throw new Error(
      `Invalid ${argv[flagIndex]}: expected ${count} value(s), got ${values.length}.`,
    );
  }
  for (const value of values) {
    if (
      value.trim() === "" ||
      KNOWN_CLI_FLAGS.has(value) ||
      (argv[flagIndex] === "--transcripts-dir" && value.startsWith("--"))
    ) {
      throw new Error(
        `Invalid ${argv[flagIndex]} value "${value}" (expected a non-empty value, not another flag).`,
      );
    }
  }
  return values;
}

export function parseCliArgs(argv) {
  const opts = {
    probesDir: join(THIS_DIR, "probes"),
    adapter: "mock",
    model: "",
    effort: "",
    timeoutMs: DEFAULT_TIMEOUT_MS,
    instructionsFile: null,
    control: CONTROL_MODES.treatment,
    mockFixturesPath: null,
    coversRoot: null,
    filter: null,
    trials: DEFAULT_TRIALS,
    concurrency: DEFAULT_CONCURRENCY,
    homeDir: null,
    settings: null,
    autoApprove: false,
    permissionMode: null,
    transcriptsDir: null,
    compare: null,
    asJSON: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === COMPARE_FLAG) {
      opts.compare = takeFlagValues(argv, i, COMPARE_REPORT_COUNT);
      i += COMPARE_REPORT_COUNT;
      continue;
    }
    if (Object.hasOwn(VALUE_FLAG_KEYS, arg)) {
      [opts[VALUE_FLAG_KEYS[arg]]] = takeFlagValues(argv, i, 1);
      i += 1;
      continue;
    }
    if (Object.hasOwn(BOOL_FLAG_KEYS, arg)) {
      opts[BOOL_FLAG_KEYS[arg]] = true;
      continue;
    }
    throw new Error(`Unknown flag: ${arg}`);
  }
  opts.trials = parsePositiveInt(opts.trials, DEFAULT_TRIALS, "--trials");
  opts.concurrency = parsePositiveInt(opts.concurrency, DEFAULT_CONCURRENCY, "--concurrency");
  opts.timeoutMs = parsePositiveInt(
    opts.timeoutMs,
    DEFAULT_TIMEOUT_MS,
    "--timeout-ms",
    MAX_TIMEOUT_MS,
  );
  opts.control = parseControl(opts.control, "--control");
  return opts;
}

const USAGE = `Usage: node evals/runner.mjs [options]

Options:
  --probes-dir <dir>         Directory containing probe subdirectories (default: evals/probes)
  --adapter <name>           AgentRunner adapter: mock|agy|claude|codex|gemini (default: mock)
  --model <slug>             Optional model override forwarded to CLI adapters
  --effort <level>           Optional reasoning effort forwarded to supported CLI adapters (agy, claude, codex)
  --timeout-ms <ms>          Per-probe timeout budget in milliseconds (default: ${DEFAULT_TIMEOUT_MS})
  --instructions <path>      Standing instruction file to evaluate (e.g. prompts/ROOT.md)
  --control <mode>           treatment|stripped (default: treatment)
  --mock-fixtures <path>     JSON fixture map for the offline mock adapter
  --covers-root <dir>        Root directory for resolving probe covers: paths
  --filter <regex-or-id>     Run only probes whose id, title, or tag matches
  --trials <n>               Number of trials per probe (computes pass@k and pass^k)
  --concurrency <n>          Maximum probes to execute concurrently (default: ${DEFAULT_CONCURRENCY})
  --home-dir <path>          Existing isolated HOME directory, never the host home or its parents (agy adapter only; fails closed on others)
  --settings <json>          Inline session settings JSON object (agy only; unrecognized keys and permission-elevating values require --home-dir)
  --auto-approve             Auto-approve tool calls (agy: requires --home-dir, defaults allowNonWorkspaceAccess:false; claude: same as --permission-mode bypassPermissions; temp cwd is not an OS sandbox)
  --permission-mode <mode>   Permission mode (claude only; default: acceptEdits)
  --transcripts-dir <dir>    Save each trial with unredacted final text and tool calls (default: off, keep out of Git)
  --compare <base> <cand>    Compare two saved JSON run reports
  --json                     Emit machine-readable JSON
  -h, --help                 Show help

Exit codes: 0 all probes passed, 1 behavioral failure, 2 execution error or invalid usage
`;

export async function main(argv = process.argv.slice(2)) {
  const opts = parseCliArgs(argv);
  if (opts.help) {
    process.stdout.write(USAGE);
    return EXIT_CODES.passed;
  }
  if (opts.compare) {
    const base = JSON.parse(readFileSync(opts.compare[0], "utf8"));
    const cand = JSON.parse(readFileSync(opts.compare[1], "utf8"));
    const diff = compareSuites(base, cand);
    process.stdout.write(`${JSON.stringify(diff, null, 2)}\n`);
    return EXIT_CODES.passed;
  }
  const report = await runSuite({
    probesDir: opts.probesDir,
    coversRoot: opts.coversRoot ?? undefined,
    adapter: opts.adapter,
    model: opts.model || undefined,
    effort: opts.effort || undefined,
    timeoutMs: opts.timeoutMs,
    instructionsFile: opts.instructionsFile,
    control: opts.control,
    mockFixturesPath: opts.mockFixturesPath ?? undefined,
    filter: opts.filter ?? undefined,
    trials: opts.trials,
    concurrency: opts.concurrency,
    homeDir: opts.homeDir ?? undefined,
    settings: opts.settings ?? undefined,
    autoApprove: opts.autoApprove,
    permissionMode: opts.permissionMode ?? undefined,
    transcriptsDir: opts.transcriptsDir,
  });
  process.stdout.write(formatSuiteReport(report, opts.asJSON));
  return resolveExitCode(report);
}

function resolveExitCode(report) {
  if (report.errored > 0) {
    return EXIT_CODES.executionError;
  }
  return report.passed === report.total ? EXIT_CODES.passed : EXIT_CODES.behavioralFailure;
}

function resolveResultBadge(result) {
  if (result.error) {
    return "ERROR";
  }
  return result.pass ? "PASS" : "FAIL";
}

function formatSuiteReport(report, asJSON) {
  if (asJSON) {
    return `${JSON.stringify(report, null, 2)}\n`;
  }
  const header = `evals (${report.adapter}, ${report.control}): ${report.passed}/${report.total} passed, ${report.errored} errored (95% CI [${report.wilson95.low}, ${report.wilson95.high}])`;
  const lines = report.results.map((r) => {
    const detail = r.reasons.length > 0 ? ` — ${r.reasons.join("; ")}` : "";
    return `  [${resolveResultBadge(r)}] ${r.id}${detail}`;
  });
  return `${[header, ...lines].join("\n")}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      const message =
        err instanceof SyntaxError ? "Invalid input syntax." : (err?.message ?? String(err));
      process.stderr.write(`evals/runner.mjs: ${message}\n`);
      process.exitCode = EXIT_CODES.executionError;
    });
}
