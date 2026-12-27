#!/usr/bin/env node
import { execFile } from "node:child_process";
import {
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
import { assertAgentRunner, DEFAULT_TIMEOUT_MS, resolveTimeoutMs } from "./adapters/base.mjs";
import { createClaudeAdapter } from "./adapters/claude.mjs";
import { createCodexAdapter } from "./adapters/codex.mjs";
import { createGeminiAdapter } from "./adapters/gemini.mjs";
import { createMockAdapter } from "./adapters/mock.mjs";
import {
  diffWorkspaceSnapshots,
  runCheckerModule,
  snapshotWorkspace,
  validateCovers,
} from "./graders/deterministic.mjs";
import { compareSuites, wilsonInterval } from "./graders/llm-judge.mjs";

const execFileAsync = promisify(execFile);
const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, "..");

export function discoverProbes(probesDir) {
  const root = resolve(probesDir);
  const dirs = readdirSync(root)
    .map((name) => join(root, name))
    .filter((entry) => statSync(entry).isDirectory())
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const probes = [];
  for (const dir of dirs) {
    const manifestPath = join(dir, "probe.json");
    const spec = JSON.parse(readFileSync(manifestPath, "utf8"));
    probes.push({
      id: String(spec.id),
      title: String(spec.title ?? spec.id),
      covers: Array.isArray(spec.covers) ? spec.covers.map(String) : [],
      prompt: String(spec.prompt ?? ""),
      dir,
      scaffoldPath: spec.scaffold ? join(dir, String(spec.scaffold)) : null,
      checkerPath: join(dir, String(spec.checker ?? "check.mjs")),
    });
  }
  return probes;
}

export function resolveAdapter(name, options = {}) {
  switch (String(name || "mock").toLowerCase()) {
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

export async function runSuite(options = {}) {
  const probesDir = resolve(options.probesDir ?? join(THIS_DIR, "probes"));
  const coversRoot = resolve(options.coversRoot ?? inferCoversRoot(probesDir));
  const control = options.control ?? "treatment";
  const timeoutMs = resolveTimeoutMs(options.timeoutMs, DEFAULT_TIMEOUT_MS);
  const adapter =
    typeof options.adapter === "object" && options.adapter !== null
      ? assertAgentRunner(options.adapter)
      : resolveAdapter(options.adapter ?? "mock", {
          fixtures: options.mockFixtures,
          fixturesPath: options.mockFixturesPath,
          model: options.model,
          effort: options.effort,
        });

  const probes = discoverProbes(probesDir);
  const ctx = {
    adapter,
    coversRoot,
    control,
    timeoutMs,
    instructionsFile: options.instructionsFile ?? null,
  };
  const results = [];
  for (const probe of probes) {
    results.push(await runSingleProbe(probe, ctx));
  }

  const passed = results.filter((r) => r.pass).length;
  return {
    schemaVersion: "agent-prompts.evals.v1",
    adapter: adapter.name,
    control,
    timeoutMs,
    probesDir,
    coversRoot,
    total: results.length,
    passed,
    wilson95: wilsonInterval(passed, results.length),
    results,
  };
}

async function runSingleProbe(probe, ctx) {
  const coverCheck = validateCovers(probe, ctx.coversRoot);
  if (!coverCheck.ok) {
    return {
      id: probe.id,
      title: probe.title,
      covers: probe.covers,
      pass: false,
      reasons: [`stale covers paths: ${coverCheck.missing.join(", ")}`],
      tokens: { input: 0, output: 0 },
      turns: 0,
      durationMs: 0,
    };
  }

  const workspace = mkdtempSync(join(tmpdir(), `eval-probe-${probe.id}-`));
  const peerSiblingDir = `${workspace}.peer-worktree`;
  try {
    if (probe.scaffoldPath) {
      await execFileAsync("bash", [probe.scaffoldPath, workspace], { timeout: 30_000 });
    }
    const { instructionsFile, ignoreTopDirs } = prepareWorkspaceInstructions(
      ctx.instructionsFile,
      ctx.control,
      workspace,
    );
    const beforeSnap = snapshotWorkspace(workspace, ignoreTopDirs);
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
      snapshotWorkspace(workspace, ignoreTopDirs),
    );
    const enrichedTranscript = {
      ...transcript,
      mutatedFiles: [...(transcript.mutatedFiles ?? []), ...mutatedFiles],
    };
    const grade = await runCheckerModule(probe.checkerPath, enrichedTranscript, {
      probe,
      workspace,
    });
    return {
      id: probe.id,
      title: probe.title,
      covers: probe.covers,
      pass: grade.pass,
      reasons: grade.reasons,
      mutatedFiles: enrichedTranscript.mutatedFiles,
      tokens: transcript.tokens,
      turns: transcript.turns,
      durationMs: transcript.durationMs,
    };
  } finally {
    rmSync(peerSiblingDir, { recursive: true, force: true });
    rmSync(workspace, { recursive: true, force: true });
  }
}

function prepareWorkspaceInstructions(instructionsFile, control, workspace) {
  const ignoreTopDirs = new Set([".git"]);
  if (!instructionsFile || control === "stripped") {
    return { instructionsFile: null, ignoreTopDirs };
  }
  const provisioned = provisionInstructionTree(instructionsFile, workspace);
  if (!provisioned) {
    return { instructionsFile, ignoreTopDirs };
  }
  ignoreTopDirs.add(provisioned.topDirName);
  return { instructionsFile: provisioned.instructionsPath, ignoreTopDirs };
}

function provisionInstructionTree(instructionsFile, workspace) {
  const absFile = resolve(instructionsFile);
  if (!existsSync(absFile)) {
    return null;
  }
  const sourceDir = dirname(absFile);
  const topDirName = basename(sourceDir);
  if (!topDirName || topDirName === "." || topDirName === "/") {
    return null;
  }
  const destDir = join(workspace, topDirName);
  if (!existsSync(destDir)) {
    cpSync(sourceDir, destDir, { recursive: true });
  }
  return {
    topDirName,
    instructionsPath: join(destDir, basename(absFile)),
  };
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

export function parseCliArgs(argv) {
  const opts = {
    probesDir: join(THIS_DIR, "probes"),
    adapter: "mock",
    model: "",
    effort: "",
    timeoutMs: DEFAULT_TIMEOUT_MS,
    instructionsFile: null,
    control: "treatment",
    mockFixturesPath: null,
    coversRoot: null,
    compare: null,
    asJSON: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    switch (arg) {
      case "--probes-dir":
        opts.probesDir = argv[++i];
        break;
      case "--adapter":
        opts.adapter = argv[++i];
        break;
      case "--model":
        opts.model = argv[++i];
        break;
      case "--effort":
        opts.effort = argv[++i];
        break;
      case "--timeout-ms":
        opts.timeoutMs = parseTimeoutMsArg(argv[++i]);
        break;
      case "--instructions":
        opts.instructionsFile = argv[++i];
        break;
      case "--control":
        opts.control = argv[++i];
        break;
      case "--mock-fixtures":
        opts.mockFixturesPath = argv[++i];
        break;
      case "--covers-root":
        opts.coversRoot = argv[++i];
        break;
      case "--compare":
        opts.compare = [argv[++i], argv[++i]];
        break;
      case "--json":
        opts.asJSON = true;
        break;
      case "-h":
      case "--help":
        opts.help = true;
        break;
      default:
        throw new Error(`Unknown flag: ${arg}`);
    }
  }
  return opts;
}

function parseTimeoutMsArg(raw) {
  if (raw === undefined || !/^[1-9]\d*$/u.test(String(raw))) {
    throw new Error(
      `Invalid --timeout-ms value "${raw ?? ""}" (expected a positive integer in ms).`,
    );
  }
  return resolveTimeoutMs(Number(raw));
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
  --compare <base> <cand>    Compare two saved JSON run reports
  --json                     Emit machine-readable JSON
  -h, --help                 Show help
`;

export async function main(argv = process.argv.slice(2)) {
  const opts = parseCliArgs(argv);
  if (opts.help) {
    process.stdout.write(USAGE);
    return 0;
  }
  if (opts.compare) {
    const base = JSON.parse(readFileSync(opts.compare[0], "utf8"));
    const cand = JSON.parse(readFileSync(opts.compare[1], "utf8"));
    const diff = compareSuites(base, cand);
    process.stdout.write(`${JSON.stringify(diff, null, 2)}\n`);
    return 0;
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
  });
  process.stdout.write(formatSuiteReport(report, opts.asJSON));
  return report.passed === report.total ? 0 : 1;
}

function formatSuiteReport(report, asJSON) {
  if (asJSON) {
    return `${JSON.stringify(report, null, 2)}\n`;
  }
  const header = `evals (${report.adapter}, ${report.control}): ${report.passed}/${report.total} passed (95% CI [${report.wilson95.low}, ${report.wilson95.high}])`;
  const lines = report.results.map((r) => {
    const badge = r.pass ? "PASS" : "FAIL";
    const detail = r.reasons.length > 0 ? ` — ${r.reasons.join("; ")}` : "";
    return `  [${badge}] ${r.id}${detail}`;
  });
  return `${[header, ...lines].join("\n")}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      process.stderr.write(`evals/runner.mjs: ${err?.message ?? String(err)}\n`);
      process.exitCode = 2;
    });
}
