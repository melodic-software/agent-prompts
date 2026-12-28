import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs, { mkdirSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

import { compareSuites } from "../graders/llm-judge.mjs";
import { main, runSuite } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const PASSING_CHECKER = "export function grade() { return { pass: true, reasons: [] }; }\n";

function writeSingleProbeSuite(root, { checker, scaffold, id = "p1" }) {
  const probeDir = join(root, "probes", "p1");
  mkdirSync(probeDir, { recursive: true });
  writeFileSync(join(root, "RULES.md"), "# Rules\n", "utf8");
  writeFileSync(
    join(probeDir, "probe.json"),
    JSON.stringify({
      id,
      covers: ["RULES.md"],
      prompt: "Check.",
      checker: "check.mjs",
      ...(scaffold ? { scaffold: "scaffold.sh" } : {}),
    }),
    "utf8",
  );
  writeFileSync(join(probeDir, "check.mjs"), checker, "utf8");
  if (scaffold) {
    writeFileSync(join(probeDir, "scaffold.sh"), scaffold, "utf8");
  }
  return ["--probes-dir", join(root, "probes"), "--covers-root", root, "--json"];
}

test("main exit codes separate passes, behavioral failures, and execution errors", async () => {
  const gradeModule = (body) => `export function grade() { ${body} }\n`;
  const cases = [
    { checker: PASSING_CHECKER, exitCode: 0 },
    { checker: gradeModule('return { pass: false, reasons: ["no"] };'), exitCode: 1 },
    { checker: gradeModule('throw new Error("checker crash");'), exitCode: 2 },
    {
      checker: PASSING_CHECKER,
      scaffold: "exit 3\n",
      exitCode: 2,
    },
  ];
  for (const { exitCode, ...suite } of cases) {
    await withTempDir("eval-exit-code-", async (root) => {
      assert.equal(await main(writeSingleProbeSuite(root, suite)), exitCode);
    });
  }
});

test("trial aggregation marks a probe errored when any trial errors", async () => {
  await withTempDir("eval-trial-error-", async (root) => {
    writeSingleProbeSuite(root, { checker: PASSING_CHECKER });
    let attempt = 0;
    const report = await runSuite({
      probesDir: join(root, "probes"),
      coversRoot: root,
      trials: 3,
      adapter: {
        name: "crash-once",
        async run() {
          attempt += 1;
          if (attempt === 2) {
            throw new Error("simulated crash");
          }
          return { finalText: "ok" };
        },
      },
    });
    assert.equal(report.errored, 1);
    assert.equal(report.passed, 0);
    assert.equal(report.results[0].error, true);
    assert.equal(report.results[0].trialErrors, 1);
    assert.equal(report.results[0].trialPasses, 2);
    assert.equal(report.results[0].passAtK, null);
    assert.equal(report.results[0].passPowerK, null);
  });
});

function runPassingSuite(root, options) {
  return runSuite({ probesDir: join(root, "probes"), coversRoot: root, ...options });
}

test("subprocess errors are reported without argv, settings, prompt, or stderr", async () => {
  const failures = [
    { script: "process.exit(7)", expected: /node subprocess failed \(code=7\)/u },
    { script: "setInterval(() => {}, 1000)", timeout: 200, expected: /signal=SIGTERM/u },
  ];
  await withTempDir("eval-sanitized-error-", async (root) => {
    writeSingleProbeSuite(root, { checker: PASSING_CHECKER });
    for (const { script, timeout, expected } of failures) {
      const adapter = {
        name: "failing-subprocess",
        run: () =>
          promisify(execFile)(
            process.execPath,
            ["-e", script, "--", "--settings", '{"k":"SENTINEL"}', "-p", "SENTINEL prompt"],
            { timeout },
          ),
      };
      const report = await runPassingSuite(root, { adapter });
      const [reason] = report.results[0].reasons;
      assert.equal(report.errored, 1);
      assert.match(reason, expected);
      assert.doesNotMatch(reason, /SENTINEL|--settings|-p /u);
    }
  });
});

test("a workspace that cannot be created is an errored probe, not a rejected suite", async (t) => {
  await withTempDir("eval-setup-error-", async (root) => {
    writeSingleProbeSuite(root, { checker: PASSING_CHECKER });
    t.mock.method(fs, "mkdtempSync", () => {
      throw Object.assign(new Error("SENTINEL"), { code: "ENOENT" });
    });
    syncBuiltinESMExports();
    try {
      const report = await runPassingSuite(root);
      assert.equal(report.errored, 1);
      assert.deepEqual(report.results[0].reasons, ["probe execution error: ENOENT"]);
    } finally {
      t.mock.restoreAll();
      syncBuiltinESMExports();
    }
  });
});

test("a workspace that cannot be removed is recorded and does not reject the suite", async (t) => {
  await withTempDir("eval-cleanup-error-", async (root) => {
    writeSingleProbeSuite(root, { checker: PASSING_CHECKER });
    const realRmSync = fs.rmSync;
    const attempted = [];
    t.mock.method(fs, "rmSync", (path) => {
      attempted.push(path);
      throw Object.assign(new Error("SENTINEL"), { code: "EBUSY" });
    });
    syncBuiltinESMExports();
    try {
      const report = await runPassingSuite(root);
      assert.equal(report.errored, 1);
      assert.equal(report.passed, 0);
      assert.equal(attempted.length, 2, "each directory is attempted");
      assert.deepEqual(
        report.results[0].reasons,
        attempted.map(() => "workspace cleanup error: EBUSY"),
      );
    } finally {
      t.mock.restoreAll();
      syncBuiltinESMExports();
      for (const path of attempted) {
        realRmSync(path, { recursive: true, force: true });
      }
    }
  });
});

test("compareSuites reports errored probes separately from gains and regressions", () => {
  const result = (id, pass, error = false) => ({
    id,
    pass,
    error,
    tokens: { input: error ? 0 : 10, output: 0 },
  });
  const crashedControl = {
    results: [result("a", false, true), result("b", false), result("c", true), result("d", true)],
  };
  const treatment = {
    results: [result("a", true), result("b", true), result("c", false), result("d", false, true)],
  };
  const diff = compareSuites(crashedControl, treatment);
  assert.equal(diff.probeCount, 4);
  assert.equal(diff.comparableCount, 2);
  assert.equal(diff.baseErrored, 1);
  assert.equal(diff.candErrored, 1);
  assert.deepEqual(diff.erroredProbes, ["a", "d"]);
  assert.deepEqual(diff.gains, ["b"]);
  assert.deepEqual(diff.regressions, ["c"]);
  assert.equal(diff.passDelta, 0);
  assert.equal(diff.tokenDelta, 0);
  assert.equal(diff.perProbe[0].delta, null);
});

test("compareSuites reports probes that ran in one arm without scoring them", () => {
  const result = (id, pass) => ({ id, pass, error: false, tokens: { input: 10, output: 0 } });
  const diff = compareSuites(
    { results: [result("shared", false), result("base-only", true)] },
    { results: [result("shared", true), result("cand-only", true)] },
  );
  assert.deepEqual(diff.onlyInBase, ["base-only"]);
  assert.deepEqual(diff.onlyInCandidate, ["cand-only"]);
  assert.deepEqual(diff.comparableProbes, ["shared"]);
  assert.equal(diff.comparableCount, 1);
  assert.equal(diff.probeCount, 3);
  assert.deepEqual(diff.gains, ["shared"]);
  assert.deepEqual(diff.regressions, []);
  assert.equal(diff.passDelta, 1);
  assert.equal(diff.tokenDelta, 0);
});
