import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { compareSuites } from "../graders/llm-judge.mjs";
import { main, runSuite } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const PASSING_CHECKER = "export function grade() { return { pass: true, reasons: [] }; }\n";

function writeSingleProbeSuite(root, { checker, scaffold }) {
  const probeDir = join(root, "probes", "p1");
  mkdirSync(probeDir, { recursive: true });
  writeFileSync(join(root, "RULES.md"), "# Rules\n", "utf8");
  writeFileSync(
    join(probeDir, "probe.json"),
    JSON.stringify({
      id: "p1",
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
