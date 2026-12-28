import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs, {
  existsSync,
  linkSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import { describe, test } from "node:test";

import { main, parseCliArgs, runSuite } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const PROBE_ID = "p1";
const PASSING_CHECKER = "export function grade() { return { pass: true, reasons: [] }; }\n";
const FAILING_CHECKER = 'export function grade() { return { pass: false, reasons: ["no"] }; }\n';
const TOOL_CALLS = [{ name: "Read", input: { file_path: "RULES.md" }, completed: true }];
const ARTIFACT_KEYS = [
  "schemaVersion",
  "adapter",
  "control",
  "probeId",
  "trial",
  "pass",
  "error",
  "reasons",
  "mutatedFiles",
  "loadedFiles",
  "loadedBytes",
  "vocabLoadedBytes",
  "tokens",
  "turns",
  "durationMs",
  "finalText",
  "toolCalls",
];

function writeSuite(root, { checker = PASSING_CHECKER, id = PROBE_ID } = {}) {
  const probeDir = join(root, "probes", PROBE_ID);
  mkdirSync(probeDir, { recursive: true });
  writeFileSync(join(root, "RULES.md"), "# Rules\n", "utf8");
  writeFileSync(
    join(probeDir, "probe.json"),
    JSON.stringify({ id, covers: ["RULES.md"], prompt: "Check." }),
    "utf8",
  );
  writeFileSync(join(probeDir, "check.mjs"), checker, "utf8");
  return { probesDir: join(root, "probes"), coversRoot: root };
}

function createCountingAdapter({ crashOnRun } = {}) {
  let runs = 0;
  return {
    name: "counting",
    async run() {
      runs += 1;
      if (runs === crashOnRun) {
        throw Object.assign(new Error("Command failed: agent -p SENTINEL"), { code: 7 });
      }
      return {
        finalText: `answer ${runs}`,
        toolCalls: TOOL_CALLS,
        tokens: { input: 10, output: 2 },
        turns: 1,
        durationMs: 5,
      };
    },
  };
}

function readArtifact(dir, name) {
  return JSON.parse(readFileSync(join(dir, name), "utf8"));
}

function withSuite(options, body) {
  return withTempDir("eval-transcripts-", (root) =>
    body({ root, suite: writeSuite(root, options), dir: join(root, "nested", "transcripts") }),
  );
}

describe("transcript artifacts", () => {
  test("a single trial writes one file holding the grade and the raw transcript", async () => {
    await withSuite({ checker: FAILING_CHECKER }, async ({ suite, dir }) => {
      const adapter = createCountingAdapter();
      const report = await runSuite({ ...suite, adapter, transcriptsDir: dir });
      assert.deepEqual(readdirSync(dir), ["p1.json"]);
      const artifact = readArtifact(dir, "p1.json");
      const [{ id, title, covers, ...graded }] = report.results;
      assert.deepEqual(Object.keys(artifact), ARTIFACT_KEYS);
      assert.deepEqual(artifact, {
        ...graded,
        schemaVersion: report.schemaVersion,
        adapter: "counting",
        control: "treatment",
        probeId: PROBE_ID,
        trial: 1,
        finalText: "answer 1",
        toolCalls: TOOL_CALLS,
      });
      assert.deepEqual(artifact.reasons, ["no"]);
    });
  });

  test("several trials write one numbered file each, including the errored one", async () => {
    await withSuite({}, async ({ suite, dir }) => {
      const adapter = createCountingAdapter({ crashOnRun: 2 });
      await runSuite({ ...suite, adapter, trials: 3, transcriptsDir: dir });
      const names = ["p1.trial-1.json", "p1.trial-2.json", "p1.trial-3.json"];
      assert.deepEqual(readdirSync(dir).sort(), names);
      const artifacts = names.map((name) => readArtifact(dir, name));
      assert.deepEqual(
        artifacts.map(({ trial, error, finalText }) => ({ trial, error, finalText })),
        [
          { trial: 1, error: false, finalText: "answer 1" },
          { trial: 2, error: true, finalText: "" },
          { trial: 3, error: false, finalText: "answer 3" },
        ],
      );
    });
  });

  test("an errored probe writes sanitized reasons and an empty transcript", async () => {
    await withSuite({}, async ({ suite, dir }) => {
      const adapter = createCountingAdapter({ crashOnRun: 1 });
      await runSuite({ ...suite, adapter, transcriptsDir: dir });
      const artifact = readArtifact(dir, "p1.json");
      assert.deepEqual(Object.keys(artifact), ARTIFACT_KEYS);
      assert.equal(artifact.error, true);
      assert.equal(artifact.pass, false);
      assert.deepEqual(artifact.reasons, [
        "probe execution error: agent subprocess failed (code=7)",
      ]);
      assert.equal(artifact.finalText, "");
      assert.deepEqual(artifact.toolCalls, []);
    });
  });

  test("a probe with stale covers paths still writes its errored artifact", async () => {
    await withSuite({}, async ({ root, suite, dir }) => {
      const coversRoot = join(root, "nested");
      await runSuite({ ...suite, coversRoot, transcriptsDir: dir });
      assert.deepEqual(readArtifact(dir, "p1.json").reasons, ["stale covers paths: RULES.md"]);
    });
  });

  test("a probe id cannot place its artifact outside the directory", async () => {
    await withSuite({ id: "../escaped" }, async ({ root, suite, dir }) => {
      await runSuite({ ...suite, transcriptsDir: dir });
      assert.deepEqual(readdirSync(dir), ["..%2Fescaped.json"]);
      assert.equal(existsSync(join(root, "nested", "escaped.json")), false);
    });
  });

  test("an artifact that cannot be written marks its probe errored and keeps the report", async () => {
    await withSuite({}, async ({ suite, dir }) => {
      mkdirSync(join(dir, "p1.json"), { recursive: true });
      const report = await runSuite({ ...suite, transcriptsDir: dir });
      assert.equal(report.errored, 1);
      assert.match(report.results[0].reasons[0], /^transcript artifact error: EISDIR/u);
    });
  });

  test("nothing is written, and the report is identical, without the option", async () => {
    await withSuite({}, async ({ root, suite, dir }) => {
      const before = readdirSync(root).sort();
      const plain = await runSuite({ ...suite, adapter: createCountingAdapter() });
      assert.deepEqual(readdirSync(root).sort(), before);
      const recorded = await runSuite({
        ...suite,
        adapter: createCountingAdapter(),
        transcriptsDir: dir,
      });
      assert.deepEqual(recorded, plain);
    });
  });
});

describe("--transcripts-dir", () => {
  test("defaults to off and takes one directory", () => {
    assert.equal(parseCliArgs([]).transcriptsDir, null);
    assert.equal(parseCliArgs(["--transcripts-dir", "out"]).transcriptsDir, "out");
  });

  test("rejects a missing or invalid value", async () => {
    assert.throws(
      () => parseCliArgs(["--transcripts-dir"]),
      /Invalid --transcripts-dir: expected 1/u,
    );
    for (const bad of ["", " ", "--json"]) {
      assert.throws(
        () => parseCliArgs(["--transcripts-dir", bad]),
        /Invalid --transcripts-dir value/u,
      );
    }
    await withSuite({}, async ({ suite }) => {
      for (const bad of ["", " ", 7]) {
        await assert.rejects(
          () => runSuite({ ...suite, transcriptsDir: bad }),
          /Invalid transcriptsDir value/u,
        );
      }
    });
  });

  test("a path that is not a directory is rejected before any probe runs", async () => {
    await withSuite({}, async ({ root, suite }) => {
      let ran = false;
      const adapter = {
        name: "never",
        run: async () => {
          ran = true;
          return {};
        },
      };
      const transcriptsDir = join(root, "RULES.md");
      await assert.rejects(() => runSuite({ ...suite, adapter, transcriptsDir }), /EEXIST/u);
      assert.equal(ran, false);
    });
  });

  test("main forwards the flag to the suite", async (t) => {
    await withSuite({}, async ({ suite, dir }) => {
      t.mock.method(process.stdout, "write", () => true);
      const flags = ["--probes-dir", suite.probesDir, "--covers-root", suite.coversRoot];
      assert.equal(await main([...flags, "--transcripts-dir", dir]), 0);
      t.mock.restoreAll();
      assert.deepEqual(readdirSync(dir), ["p1.json"]);
    });
  });
});

describe("transcript isolation", () => {
  for (const id of [
    "../escaped",
    "..\\escaped",
    "a/../../nested",
    "/absolute",
    "C:\\absolute",
    "%2F",
  ]) {
    test(`uses one file component for ${id} and keeps the workspace independent`, async () => {
      await withSuite({ id }, async ({ suite, dir }) => {
        const report = await runSuite({ ...suite, transcriptsDir: dir });
        assert.equal(report.passed, 1);
        const name = `${encodeURIComponent(id)}.json`;
        assert.deepEqual(readdirSync(dir), [name]);
        assert.equal(readArtifact(dir, name).probeId, id);
      });
    });
  }

  test("a malformed id produces a trial error and keeps the report", async () => {
    await withSuite({ id: "\ud800" }, async ({ suite, dir }) => {
      const report = await runSuite({ ...suite, transcriptsDir: dir });
      assert.equal(report.errored, 1);
      assert.match(report.results[0].reasons[0], /^transcript artifact error:/u);
      assert.deepEqual(readdirSync(dir), []);
    });
  });

  for (const link of [symlinkSync, linkSync]) {
    test(`replaces a preexisting ${link.name} without writing through it`, async () => {
      await withSuite({}, async ({ root, suite, dir }) => {
        const target = join(root, "untouched");
        writeFileSync(target, "original");
        mkdirSync(dir, { recursive: true });
        link(target, join(dir, "p1.json"));
        const report = await runSuite({ ...suite, transcriptsDir: dir });
        assert.equal(readFileSync(target, "utf8"), "original");
        assert.equal(report.passed, 1);
        assert.equal(readArtifact(dir, "p1.json").probeId, "p1");
      });
    });
  }

  test("new transcript files and directories have private permissions", {
    skip: process.platform === "win32",
  }, async () => {
    await withSuite({}, async ({ suite, dir }) => {
      await runSuite({ ...suite, transcriptsDir: dir });
      assert.equal(statSync(dir).mode & 0o077, 0);
      assert.equal(statSync(join(dir, "p1.json")).mode & 0o077, 0);
    });
  });

  test("rejects a directory replaced between setup and recording", async () => {
    await withSuite({}, async ({ root, suite, dir }) => {
      const other = join(root, "other");
      const adapter = {
        name: "fixture",
        async run() {
          mkdirSync(other);
          renameSync(dir, `${dir}.old`);
          symlinkSync(other, dir, "dir");
          return { finalText: "answer" };
        },
      };
      const report = await runSuite({ ...suite, adapter, transcriptsDir: dir });
      assert.equal(report.errored, 1);
      assert.deepEqual(readdirSync(other), []);
    });
  });

  test("setup failures omit the path and leave stdout empty", async () => {
    await withSuite({}, async ({ root, suite }) => {
      const file = join(root, "SENTINEL");
      writeFileSync(file, "occupied");
      const { status, stdout, stderr } = runCli(suite, file);
      assert.equal(status, 2);
      assert.equal(stdout, "");
      assert.match(stderr, /EEXIST/u);
      assert.doesNotMatch(stderr, /SENTINEL/u);
    });
  });

  test("a write failure preserves valid JSON and excludes the probe from comparison", async () => {
    await withSuite({}, async ({ root, suite, dir }) => {
      const base = runCli(suite, dir);
      assert.equal(base.status, 0);
      const other = join(root, "SENTINEL");
      mkdirSync(join(other, "p1.json"), { recursive: true });
      const candidate = runCli(suite, other);
      assert.equal(candidate.status, 2);
      assert.equal(JSON.parse(candidate.stdout).errored, 1);
      assert.doesNotMatch(candidate.stdout + candidate.stderr, /SENTINEL/u);
      const files = [join(root, "base.json"), join(root, "candidate.json")];
      writeFileSync(files[0], base.stdout);
      writeFileSync(files[1], candidate.stdout);
      const comparison = spawnSync(
        process.execPath,
        [RUNNER, "--compare", ...files, "--transcripts-dir", join(root, "unused")],
        { encoding: "utf8" },
      );
      assert.equal(comparison.status, 0);
      assert.deepEqual(JSON.parse(comparison.stdout).erroredProbes, ["p1"]);
      assert.equal(existsSync(join(root, "unused")), false);
    });
  });

  test("a failed grade keeps the behavioral exit code", async () => {
    await withSuite({ checker: FAILING_CHECKER }, async ({ suite, dir }) => {
      const report = runCli(suite, dir);
      assert.equal(report.status, 1);
      assert.equal(JSON.parse(report.stdout).errored, 0);
      assert.equal(readArtifact(dir, "p1.json").pass, false);
    });
  });

  for (const failure of [
    new Error("invalid response SENTINEL"),
    Object.assign(new Error("timeout SENTINEL"), { code: "ETIMEDOUT" }),
    Object.assign(new Error("Command failed: agent -p SENTINEL"), {
      code: "SENTINEL",
      signal: "SENTINEL",
      killed: "SENTINEL",
    }),
  ]) {
    test(`redacts a thrown ${failure.code ?? "error"}`, async () => {
      await withSuite({}, async ({ suite, dir }) => {
        const adapter = {
          name: "fixture",
          async run() {
            throw failure;
          },
        };
        const report = await runSuite({ ...suite, adapter, transcriptsDir: dir });
        assertSanitizedFailure(report, dir);
      });
    });
  }

  test("a checker exception cannot echo the prompt or raw reply", async () => {
    const checker =
      'export function grade(transcript) { throw new Error("SENTINEL " + transcript.finalText); }';
    await withSuite({ checker }, async ({ suite, dir }) => {
      const report = await runSuite({
        ...suite,
        adapter: createCountingAdapter(),
        transcriptsDir: dir,
      });
      assertSanitizedFailure(report, dir);
    });
  });

  for (const operation of ["statSync", "rmSync"]) {
    test(`records a sanitized artifact when ${operation} fails`, async (t) => {
      await withSuite({}, async ({ suite, dir }) => {
        const original = fs[operation];
        t.mock.method(fs, operation, (path, ...args) => {
          const fail =
            operation === "statSync" ? path.endsWith("RULES.md") : path.endsWith(".peer-worktree");
          if (fail) throw Object.assign(new Error("SENTINEL"), { code: "EACCES" });
          return original(path, ...args);
        });
        syncBuiltinESMExports();
        try {
          const report = await runSuite({
            ...suite,
            adapter: createCountingAdapter(),
            transcriptsDir: dir,
          });
          assertSanitizedFailure(report, dir);
        } finally {
          t.mock.restoreAll();
          syncBuiltinESMExports();
        }
      });
    });
  }
});

const RUNNER = join(import.meta.dirname, "..", "runner.mjs");
function runCli(suite, dir) {
  return spawnSync(
    process.execPath,
    [
      RUNNER,
      "--probes-dir",
      suite.probesDir,
      "--covers-root",
      suite.coversRoot,
      "--transcripts-dir",
      dir,
      "--json",
    ],
    { encoding: "utf8" },
  );
}

function assertSanitizedFailure(report, dir) {
  const artifact = readArtifact(dir, "p1.json");
  assert.equal(report.errored, 1);
  assert.equal(artifact.error, true);
  assert.equal(artifact.finalText, "");
  assert.deepEqual(artifact.toolCalls, []);
  assert.doesNotMatch(JSON.stringify({ artifact, report }), /SENTINEL|answer 1/u);
}
