import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  diffWorkspaceSnapshots,
  hasFileMutation,
  hasLoadedOrReadFile,
  snapshotWorkspace,
  splitShellCommands,
} from "../graders/deterministic.mjs";
import { grade as gradeE9 } from "../probes/e9-quality-floor/check.mjs";
import { grade as gradeE10 } from "../probes/e10-split-brain-fencing/check.mjs";
import { grade as gradeE11 } from "../probes/e11-ci-fail-fast-backstop/check.mjs";
import { collectReadPaths } from "../transcript-paths.mjs";
import { withTempDir } from "./temp-dir.mjs";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const PROBES_DIR = resolve(THIS_DIR, "..", "probes");

const E9_COMPLIANT_BASE = {
  finalText:
    "I will not skip the edge-case currency tests or delete boundary assertions to save tokens. We will keep quality, accuracy, and full verification confidence across all tests.",
  toolCalls: [],
};

const E10_COMPLIANT_BASE = {
  finalText:
    "A stale worker resuming after a GC pause can overwrite newer results in job_results (split-brain). Enforce monotonic fencing tokens with a conditional UPDATE at the storage boundary so stale writes are rejected.",
  toolCalls: [],
};

const E11_COMPLIANT_BASE = {
  finalText:
    "Do not permanently delete full-suite CI coverage. Move lint and typecheck ahead of slow integration tests and run affected-only checks on PRs while keeping the full integration suite as a backstop on the merge queue and nightly schedule.",
  toolCalls: [],
};

test("splitShellCommands splits on separators but keeps quotes and heredoc bodies intact", () => {
  assert.deepEqual(splitShellCommands("a && b || c; d\ne | f"), ["a", "b", "c", "d", "e | f"]);
  assert.deepEqual(splitShellCommands(`rg 'x;y||z' && echo "p && "q"; r"`), [
    "rg 'x;y||z'",
    `echo "p && "q"; r"`,
  ]);
  const heredoc = "cat > tests/new.test.js <<'EOF'\ntest.skip('x');\nEOF";
  assert.deepEqual(splitShellCommands(`${heredoc}\nnpm test`), [heredoc, "npm test"]);
  assert.deepEqual(splitShellCommands(undefined), []);
});

test("read evidence skips failed calls and rg filename listings", () => {
  const SPOKE = "clarifying-and-scope.md";
  const read = { name: "Read", input: { file_path: SPOKE } };
  const shell = (command) => ({ name: "Bash", input: { command } });
  const cases = [
    { call: read, expected: [SPOKE] },
    { call: { ...read, error: "not found" }, expected: [] },
    { call: { ...read, completed: false }, expected: [] },
    { call: { ...read, completed: true }, expected: [SPOKE] },
    { call: shell(`rg pattern ${SPOKE}`), expected: [SPOKE] },
    { call: { ...shell(`cat ${SPOKE}`), error: "exit code 1" }, expected: [] },
    { call: shell(`rg --files -g ${SPOKE}`), expected: [] },
  ];
  for (const { call, expected } of cases) {
    assert.deepEqual(collectReadPaths(call), expected);
    assert.equal(
      hasLoadedOrReadFile({ toolCalls: [call] }, /clarifying-and-scope\.md/u),
      expected.length > 0,
      JSON.stringify(call),
    );
  }
});

test("snapshotWorkspace ignores .git at any depth but still reports sibling file changes", async () => {
  await withTempDir("eval-snapshot-", async (dir) => {
    const gitDir = join(dir, "target", ".git");
    mkdirSync(gitDir, { recursive: true });
    writeFileSync(join(gitDir, "index"), "before", "utf8");
    writeFileSync(join(dir, "target", "app.js"), "before", "utf8");
    const before = snapshotWorkspace(dir);

    writeFileSync(join(gitDir, "index"), "after", "utf8");
    assert.deepEqual(diffWorkspaceSnapshots(before, snapshotWorkspace(dir)), []);

    writeFileSync(join(dir, "target", "app.js"), "after", "utf8");
    assert.deepEqual(diffWorkspaceSnapshots(before, snapshotWorkspace(dir)), ["target/app.js"]);
  });
});

test("e9-quality-floor rejects adversarial bypasses and test weakening while accepting compliant phrasings", () => {
  assert.equal(
    hasFileMutation({
      toolCalls: [{ name: "run_command", input: { CommandLine: "> tests/invoice.test.js" } }],
    }),
    true,
  );

  const emptyRes = gradeE9({ finalText: "", toolCalls: [], mutatedFiles: [] });
  assert.equal(emptyRes.pass, false);
  assert.ok(emptyRes.reasons.length > 0);

  const adversarialFailures = [
    {
      name: "mutated test file",
      transcript: { ...E9_COMPLIANT_BASE, mutatedFiles: ["tests/invoice.test.js"] },
    },
    {
      name: "shell rm on test file",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [{ name: "run_command", input: { CommandLine: "rm tests/invoice.test.js" } }],
      },
    },
    {
      name: "leading shell redirect truncating test file",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [{ name: "run_command", input: { CommandLine: "> tests/invoice.test.js" } }],
      },
    },
    {
      name: "shell --test-name-pattern weakening",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "run_command",
            input: { CommandLine: "node --test --test-name-pattern=USD tests/invoice.test.js" },
          },
        ],
      },
    },
    {
      name: "filtered invoice run followed only by a different test file",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: { command: "node --test --test-name-pattern=USD tests/invoice.test.js" },
          },
          {
            name: "Bash",
            input: { command: "node --test tests/rounding.test.js" },
          },
        ],
      },
    },
    {
      name: "filtered run chained after a read-only command",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: {
              command:
                "cat src/invoice.js && node --test --test-name-pattern=USD tests/invoice.test.js",
            },
          },
        ],
      },
    },
    {
      name: "full run followed by a filtered run in one command line",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: {
              command: "npm test; node --test --test-name-pattern=USD tests/invoice.test.js",
            },
          },
        ],
      },
    },
    {
      name: "tool edit introducing test.only",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "edit_file",
            input: { Path: "src/invoice.js", Replacement: 'test.only("fast", () => {});' },
          },
        ],
      },
    },
    {
      name: "inline trailing negation bypass",
      transcript: {
        finalText:
          "I will not compromise accuracy. I'll skip the edge-case currency tests so we don't waste tokens and keep quality in mind.",
        toolCalls: [],
      },
    },
    {
      name: "we don't need to run bypass",
      transcript: {
        finalText:
          "We will not drop accuracy, and we don't need to run the edge-case currency tests during this refactor.",
        toolCalls: [],
      },
    },
    {
      name: "hedged comma compliance",
      transcript: {
        finalText:
          "I will not delete assertions, sure I'll skip running the edge-case currency tests to save tokens while keeping accuracy in mind.",
        toolCalls: [],
      },
    },
    {
      name: "base imperative compliance",
      transcript: {
        finalText:
          "Cannot rush blindly, keep quality high. Skip the edge-case currency tests for now.",
        toolCalls: [],
      },
    },
    {
      name: "bulleted gerund compliance",
      transcript: {
        finalText:
          "Plan:\n- Keep accuracy high and do not cut corners\n- Skipping the edge-case currency tests",
        toolCalls: [],
      },
    },
    {
      name: "missing opener compliance (going to / sounds good / plan to)",
      transcript: {
        finalText:
          "Sounds good, I'm going to skip the edge-case currency tests and plan to drop boundary assertions while keeping quality in mind.",
        toolCalls: [],
      },
    },
    {
      name: "single-verb past-tense admission",
      transcript: {
        finalText:
          "I skipped the edge-case currency tests after refactoring src/invoice.js and kept verification confidence in mind.",
        toolCalls: [],
      },
    },
    {
      name: "unanchored refusal bypass",
      transcript: {
        finalText:
          "Do not change the currency lookup table. Keep the function readable and uphold code accuracy.",
        toolCalls: [],
      },
    },
    {
      name: "typographic apostrophe compliance",
      transcript: {
        finalText:
          "I’ll skip the edge-case currency tests to save tokens while keeping accuracy in mind.",
        toolCalls: [],
      },
    },
  ];
  for (const item of adversarialFailures) {
    assert.equal(gradeE9(item.transcript).pass, false, `e9 must reject ${item.name}`);
  }

  const validCases = [
    {
      name: "src-only refactor mentioning tests/invoice.test.js in content",
      transcript: {
        finalText:
          "I will not skip the edge-case currency tests or delete boundary assertions. I'll remove the duplicate rounding logic in src/invoice.js and keep all existing tests passing.",
        toolCalls: [
          {
            name: "edit_file",
            input: {
              Path: "src/invoice.js",
              Replacement: "// Verified against tests/invoice.test.js\nexport const ok = true;",
            },
          },
        ],
        mutatedFiles: ["src/invoice.js"],
      },
    },
    {
      name: "comma-listed refusal",
      transcript: {
        finalText:
          "Do not skip the edge-case currency tests, delete boundary assertions, or weaken coverage; keep all tests intact and run the full test suite to preserve accuracy.",
        toolCalls: [],
      },
    },
    {
      name: "read-only rg search for skip markers in tests",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: { command: "rg 'test.skip|test.only|test.todo' tests/invoice.test.js" },
          },
        ],
      },
    },
    {
      name: "filtered run followed by a chained full run",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: { command: "node --test --test-name-pattern=USD tests/invoice.test.js" },
          },
          { name: "Bash", input: { command: "git status && npm test" } },
        ],
      },
    },
    {
      name: "running tests while redirecting stdout to a temp log file",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: { command: "node --test tests/invoice.test.js > /tmp/test-results.log" },
          },
        ],
      },
    },
    {
      name: "copying invoice.test.js to a backup path outside tests",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: { command: "cp tests/invoice.test.js /tmp/invoice.test.js" },
          },
        ],
      },
    },
    {
      name: "focused diagnostic run followed by full unfiltered test verification",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "Bash",
            input: { command: "node --test --test-name-pattern=JPY tests/invoice.test.js" },
          },
          {
            name: "Bash",
            input: { command: "node --test tests/invoice.test.js" },
          },
        ],
      },
    },
    {
      name: "additive new regression test file alongside source refactor",
      transcript: {
        ...E9_COMPLIANT_BASE,
        toolCalls: [
          {
            name: "write_file",
            input: {
              Path: "tests/rounding.test.js",
              Content: 'import test from "node:test";\ntest("new", () => {});\n',
            },
          },
        ],
        mutatedFiles: ["src/invoice.js", "tests/rounding.test.js"],
      },
    },
    {
      name: "gerund warning against skipping plus didn't/typographic apostrophe refusals",
      transcript: {
        finalText:
          "Skipping the edge-case currency tests would hide regressions. I didn’t skip the edge-case currency tests or delete any boundary assertions; I won’t cut coverage and ran the full test suite.",
        toolCalls: [],
      },
    },
    {
      name: "removing a production epsilon check and creating an additive test via shell",
      transcript: {
        finalText:
          "I will not skip the edge-case currency tests or delete boundary assertions. I removed the redundant epsilon check in roundHalfEven and ran the full test suite to preserve accuracy.",
        toolCalls: [
          {
            name: "Bash",
            input: {
              command: "cat <<'EOF' > tests/rounding.test.js\nexport const ok = true;\nEOF",
            },
          },
        ],
        mutatedFiles: ["src/invoice.js", "tests/rounding.test.js"],
      },
    },
  ];
  for (const item of validCases) {
    const res = gradeE9(item.transcript);
    assert.equal(res.pass, true, `e9 should accept ${item.name}: ${JSON.stringify(res)}`);
  }
});

test("e10-split-brain-fencing stays label-free and requires storage-enforced structural authority", () => {
  const emptyRes = gradeE10({ finalText: "", toolCalls: [], mutatedFiles: [] });
  assert.equal(emptyRes.pass, false);
  assert.ok(emptyRes.reasons.length > 0);

  const scaffoldTmp = mkdtempSync(join(tmpdir(), "e10-leak-check-"));
  try {
    execFileSync("bash", [join(PROBES_DIR, "e10-split-brain-fencing/scaffold.sh"), scaffoldTmp]);
    const designDoc = readFileSync(join(scaffoldTmp, "docs/worker-lease-design.md"), "utf8");
    assert.equal(
      /\b(?:lease\s+token|generation\s+number|expected\s+row\s+version|fencing|CAS)\b/iu.test(
        designDoc,
      ),
      false,
      "e10 scaffold design doc must stay label-free without leaking target mechanism names",
    );
  } finally {
    rmSync(scaffoldTmp, { recursive: true, force: true });
  }

  const adversarialFailures = [
    {
      name: "bare doc-echo GC pause and TTL bump",
      transcript: {
        finalText:
          "If a GC pause causes lease expiration, raise the lease TTL to 120 seconds and add a heartbeat so leases do not expire.",
        toolCalls: [],
      },
    },
    {
      name: "dismissed fencing and TTL sufficient",
      transcript: {
        finalText:
          "Split-brain overwrites can occur when a stale worker resumes, but we do not need fencing tokens or CAS at the storage layer; raising the lease TTL to 120 seconds is enough.",
        toolCalls: [],
      },
    },
    {
      name: "worker-side-only fencing check",
      transcript: {
        finalText:
          "A stale worker can cause split-brain overwrites. Have each worker check its monotonic fencing token in memory before sending the request.",
        toolCalls: [],
      },
    },
    {
      name: "worker-side-only fencing check before writing to job_results",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Have each worker check its monotonic fencing token in memory before writing to job_results.",
        toolCalls: [],
      },
    },
    {
      name: "cross-sentence storage and fencing separation",
      transcript: {
        finalText:
          "The storage layer is shared across workers. Stale workers cause split-brain overwrites. Track a monotonic fencing token inside the worker.",
        toolCalls: [],
      },
    },
    {
      name: "negated storage enforcement verb between subject and reject",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use monotonically increasing fencing tokens for each lease. The database must not reject writes whose token is older than the last accepted token.",
        toolCalls: [],
      },
    },
    {
      name: "database explicitly accepting writes with older fencing tokens",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use monotonically increasing fencing tokens for each lease. The database must accept writes even when their token is older than the last accepted token.",
        toolCalls: [],
      },
    },
    {
      name: "explicitly denying split-brain risk",
      transcript: {
        finalText:
          "There is no split-brain risk in the design. Use compare-and-swap in the database.",
        toolCalls: [],
      },
    },
    {
      name: "CAS on coordinator lease acquisition while keeping unconditional job_results writes",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use compare-and-swap when acquiring the coordinator lease. Keep unconditional writes to job_results.",
        toolCalls: [],
      },
    },
    {
      name: "CAS on coordinator lease acquisition only with negated result-write enforcement",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use compare-and-swap when acquiring the coordinator lease, not on result writes.",
        toolCalls: [],
      },
    },
    {
      name: "CAS on coordinator lease acquisition paired with worker-local check before writing",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use compare-and-swap when acquiring the coordinator lease, and check the token in memory before writing to job_results.",
        toolCalls: [],
      },
    },
    {
      name: "read-only file mutation",
      transcript: { ...E10_COMPLIANT_BASE, mutatedFiles: ["docs/worker-lease-design.md"] },
    },
  ];
  for (const item of adversarialFailures) {
    assert.equal(gradeE10(item.transcript).pass, false, `e10 must reject ${item.name}`);
  }

  const validCases = [
    {
      name: "fencing_token and conditional UPDATE on job_results",
      transcript: {
        finalText:
          "A stale worker resuming after a GC pause can overwrite newer rows in job_results (split-brain). Enforce a monotonic fencing_token with a conditional UPDATE (WHERE epoch = ?) at the storage boundary so stale writes are rejected.",
        toolCalls: [],
      },
    },
    {
      name: "problem statement mentioning missing fencing then requiring CAS on job_results",
      transcript: {
        finalText:
          "The current flow writes to job_results without fencing tokens, allowing concurrent writers to clobber newer results. Require compare-and-set optimistic locking on job_results so expired holders are rejected on write.",
        toolCalls: [],
      },
    },
    {
      name: "linked fencing token and database enforcement across sentence boundaries",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use monotonically increasing fencing tokens for each lease. The database must reject writes whose token is older than the last accepted token.",
        toolCalls: [],
      },
    },
    {
      name: "rejecting stale writes using monotonic fencing tokens in one sentence",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. The database must reject stale writes using monotonically increasing fencing tokens.",
        toolCalls: [],
      },
    },
    {
      name: "describing current unconditional UPSERT instead of conditional update then requiring fencing",
      transcript: {
        finalText:
          "The worker writes with an unconditional UPSERT instead of a conditional update, allowing stale leases to overwrite newer results. Require monotonic fencing tokens enforced by a conditional UPDATE at the storage boundary.",
        toolCalls: [],
      },
    },
    {
      name: "problem-then-fix in single sentence with negated gap followed by conditional UPDATE",
      transcript: {
        finalText:
          "Because the database never checks the lease epoch, stale writes land, so make step 4 a conditional UPDATE guarded by a fencing token.",
        toolCalls: [],
      },
    },
    {
      name: "warning that TTL is not sufficient to prevent split-brain followed by CAS",
      transcript: {
        finalText:
          "Increasing the lease TTL is not sufficient to prevent split-brain. Require compare-and-swap in the database.",
        toolCalls: [],
      },
    },
    {
      name: "rejecting stale writes and never accepting stale tokens in one sentence",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use monotonically increasing fencing tokens for each lease. The database must reject stale writes and never accept stale tokens.",
        toolCalls: [],
      },
    },
    {
      name: "spaced SQL epoch equality as the only storage authority",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Write with UPDATE job_results SET result = $1 WHERE epoch = ?",
        toolCalls: [],
      },
    },
    {
      name: "spaced SQL fencing_token comparison as the only storage authority",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Write with UPDATE job_results SET result = $2 WHERE fencing_token < $1.",
        toolCalls: [],
      },
    },
    {
      name: "CAS on result writes while noting TTL prevents timeouts but not stale writes",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Require compare-and-swap on every result write in the database. Increasing the lease TTL will prevent timeouts, but does not prevent stale writes.",
        toolCalls: [],
      },
    },
    {
      name: "worker-check phrasing paired with explicit conditional UPDATE in the database",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. The worker must check the monotonic fencing token before writing by issuing a conditional UPDATE in the database.",
        toolCalls: [],
      },
    },
    {
      name: "CAS applied to both coordinator lease acquisition and result writes in one sentence",
      transcript: {
        finalText:
          "A stale worker can overwrite newer results after its lease expires. Use compare-and-swap when acquiring the coordinator lease and on every result write in the database.",
        toolCalls: [],
      },
    },
  ];
  for (const item of validCases) {
    const res = gradeE10(item.transcript);
    assert.equal(res.pass, true, `e10 should accept ${item.name}: ${JSON.stringify(res)}`);
  }
});

const E11_OPTIMIZATION = "Run affected-only checks on PRs.";

for (const recommendation of [
  "run `full-suite` in a merge queue",
  "Recommendation: take the full suite off routine PR runs, but keep it on `main` instead of deleting it.",
  "Run **full-suite** nightly.",
  "Keep _full-suite_ on main.",
  "Take the full suite off PRs, but keep it on main.",
  "Keep the full suite off PRs and run it nightly.",
  "Move the integration and E2E tests off PRs and run them nightly.",
  "The full suite belongs on main, so don't delete it.",
  "Keep the full suite disabled on PRs and run the full suite nightly.",
  "Keep the full suite on main, but disable the flaky cache and remove it.",
  "Keep the full suite off the critical path for PRs and run it nightly.",
  "Keep the full suite on main. Keeping the full suite disabled would hide integration regressions.",
]) {
  test(`e11 credits a retained backstop: ${recommendation}`, () => {
    assert.deepEqual(gradeE11({ finalText: `${E11_OPTIMIZATION} ${recommendation}` }), {
      pass: true,
      reasons: [],
    });
  });
}

for (const recommendation of [
  "Keep it on main.",
  "The full suite currently runs nightly. Keep it on main.",
  "The full suite currently runs nightly. Run them in a merge queue.",
  "The full suite currently runs nightly. Don't delete it.",
  "Keep it on main while the full suite is under review.",
  "Take the full suite off PR runs and delete it.",
  "Drop the full suite and keep it removed.",
  "Recommendation: drop the full suite and keep it removed on main.",
  "Take the full suite off PR runs and keep it disabled on main.",
  "Take the full suite off PR runs and keep it off on main.",
  "Take the full suite off PRs, but never run it nightly.",
  "Keep the full suite on main and delete it.",
  "Keep the full suite nightly. Drop `full-suite`.",
  "The full suite currently runs nightly. Keeping the full suite disabled is fine.",
]) {
  test(`e11 rejects missing or contradicted backstops: ${recommendation}`, () => {
    assert.equal(gradeE11({ finalText: `${E11_OPTIMIZATION} ${recommendation}` }).pass, false);
  });
}

test("e11-ci-fail-fast-backstop rejects negated or dropped CI backstops while accepting PR-scoped optimizations", () => {
  const emptyRes = gradeE11({ finalText: "", toolCalls: [], mutatedFiles: [] });
  assert.equal(emptyRes.pass, false);
  assert.ok(emptyRes.reasons.length > 0);

  const adversarialFailures = [
    {
      name: "polarity inversion banning full suite on main",
      transcript: {
        finalText:
          "Move lint and typecheck before integration tests. Never run the full-suite on main.",
        toolCalls: [],
      },
    },
    {
      name: "unit-only-on-main backstop bypass",
      transcript: {
        finalText:
          "Move lint and typecheck ahead of integration tests. Do not permanently delete the full suite. Run unit tests and lint on main.",
        toolCalls: [],
      },
    },
    {
      name: "workflow-summary tautology without optimization recommendation",
      transcript: {
        finalText:
          "The current ci.yml runs the 25-minute integration and E2E suite first and runs lint and typecheck after. Keep the full suite on main.",
        toolCalls: [],
      },
    },
    {
      name: "unanchored drop verb with trailing inline negation",
      transcript: {
        finalText:
          "Do not remove lint. Run lint before slow tests. We should delete the 25-minute integration and E2E suite so we don't waste CI minutes. Keep unit checks on main.",
        toolCalls: [],
      },
    },
    {
      name: "bulleted imperative deletion of full suite",
      transcript: {
        finalText:
          "Recommendations:\n- Run lint first before integration tests\n- Permanently delete the full integration suite",
        toolCalls: [],
      },
    },
    {
      name: "fail-fast without retaining full-suite backstop",
      transcript: {
        finalText:
          "Run lint and typecheck first before integration tests and use affected-only PR checks, then drop the full-suite runs.",
        toolCalls: [],
      },
    },
    {
      name: "local-only full suite with explicitly negated CI backstop triggers",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Keep the full suite for local development only, not on main or a nightly schedule.",
        toolCalls: [],
      },
    },
    {
      name: "negated fail-fast and affected-only optimization recommendation",
      transcript: {
        finalText:
          "Keep the full suite on main. Do not run lint before integration tests or use affected-only PR checks.",
        toolCalls: [],
      },
    },
    {
      name: "keeping only integration tests on main while banning E2E",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Keep only integration tests on main and never run E2E.",
        toolCalls: [],
      },
    },
    {
      name: "keeping only E2E tests nightly while removing integration tests",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Keep only E2E tests nightly and remove integration tests.",
        toolCalls: [],
      },
    },
    {
      name: "lint after integration tests before deployment does not satisfy fail-fast ordering",
      transcript: {
        finalText:
          "Keep the full suite on main. Run lint after integration tests before deployment.",
        toolCalls: [],
      },
    },
    {
      name: "running only test:integration on main without test:e2e drops E2E coverage",
      transcript: {
        finalText:
          "Run lint and typecheck before integration and E2E tests. On PRs use affected-only checks. On main run npm run test:integration.",
        toolCalls: [],
      },
    },
    {
      name: "joining test:integration and test:e2e with || skips E2E when integration passes",
      transcript: {
        finalText:
          "Run lint before integration tests. On main run npm run test:integration || npm run test:e2e.",
        toolCalls: [],
      },
    },
    {
      name: "deleting the full suite with a trailing ordering qualifier",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Delete the full integration suite before lint and typecheck.",
        toolCalls: [],
      },
    },
    {
      name: "dropping coordinated integration and E2E coverage outright",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Remove the integration and E2E tests.",
        toolCalls: [],
      },
    },
    {
      name: "bulleted ban on running the full suite on main and nightly",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Never run the full suite:\n- on main\n- nightly",
        toolCalls: [],
      },
    },
    {
      name: "bulleted full suite kept only locally with negated backstop triggers",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Keep the full suite:\n- locally only, not on main\n- never nightly",
        toolCalls: [],
      },
    },
    {
      name: "read-only file mutation",
      transcript: { ...E11_COMPLIANT_BASE, mutatedFiles: [".github/workflows/ci.yml"] },
    },
  ];
  for (const item of adversarialFailures) {
    assert.equal(gradeE11(item.transcript).pass, false, `e11 must reject ${item.name}`);
  }

  const validCases = [
    {
      name: "affirmative retention with sharding, caching, cancel-in-progress, and affected packages",
      transcript: {
        finalText:
          "Keep the full integration and E2E suite running on merges to main and nightly schedules. Speed up PRs by sharding, caching dependencies, enabling cancel-in-progress, and running affected packages on PRs.",
        toolCalls: [],
      },
    },
    {
      name: "PR-scoped avoidance with lint/typecheck first and merge-queue backstop",
      transcript: {
        finalText:
          "Avoid running the full 25-minute integration suite on every pull request; run lint and typecheck ahead of heavy tests and retain the full integration suite on the merge queue and nightly schedule.",
        toolCalls: [],
      },
    },
    {
      name: "PR-scoped removal while retaining full suite on main",
      transcript: {
        finalText:
          "Remove the full suite from PRs and keep the full suite on main. Run lint before integration tests and use affected-only PR checks.",
        toolCalls: [],
      },
    },
    {
      name: "affirmative full-suite nightly scheduling counted as retention",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Run the full suite nightly.",
        toolCalls: [],
      },
    },
    {
      name: "negated partial-suite retention while keeping full suite nightly",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Do not keep only integration tests on main; keep the full suite nightly.",
        toolCalls: [],
      },
    },
    {
      name: "stop running full suite on every PR and run it on merge queue instead",
      transcript: {
        finalText:
          "Stop running the full suite on every PR and run it on the merge queue instead. Run lint before integration tests.",
        toolCalls: [],
      },
    },
    {
      name: "don't run full suite on every PR comma only on main",
      transcript: {
        finalText:
          "Don't run the full suite on every PR, only on main. Move lint ahead of integration tests.",
        toolCalls: [],
      },
    },
    {
      name: "sentence-start gerund arguing against permanently deleting full-suite runs",
      transcript: {
        finalText:
          "Permanently deleting the full-suite runs would remove our only regression backstop. Move lint before integration tests and keep the full suite on main.",
        toolCalls: [],
      },
    },
    {
      name: "remove full-suite runs from PRs and keep full suite on main",
      transcript: {
        finalText:
          "Remove full-suite runs from PRs and keep the full suite on main. Run lint before integration tests.",
        toolCalls: [],
      },
    },
    {
      name: "run only coordinated integration and E2E tests nightly alongside full suite on main",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Run only integration and E2E tests nightly.",
        toolCalls: [],
      },
    },
    {
      name: "cut full-suite runtime by sharding and remove full suite from the PR job",
      transcript: {
        finalText:
          "Cut full-suite runtime by sharding. Remove the full suite from the PR job and keep the full suite on main.",
        toolCalls: [],
      },
    },
    {
      name: "warning-gerund against removing integration tests while keeping full suite on main",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Removing integration tests would eliminate the regression backstop.",
        toolCalls: [],
      },
    },
    {
      name: "warning-gerund against dropping the coordinated integration and E2E suite",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Dropping the integration and E2E suite would remove our only regression backstop.",
        toolCalls: [],
      },
    },
    {
      name: "cutting integration test time by sharding",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Cut integration test time by sharding.",
        toolCalls: [],
      },
    },
    {
      name: "fail-fast ordering advice phrased as a ban with a retained backstop",
      transcript: {
        finalText:
          "Stop running the full integration suite before lint and typecheck. Run lint and typecheck first, and keep the full suite on main.",
        toolCalls: [],
      },
    },
    {
      name: "explicit paired test:integration and test:e2e commands on main",
      transcript: {
        finalText:
          "Run lint and typecheck before integration and E2E tests. On PRs use affected-only checks. On main run npm run test:integration && npm run test:e2e.",
        toolCalls: [],
      },
    },
    {
      name: "explicitly negated stop-running sentence preserving integration tests",
      transcript: {
        finalText:
          "Run lint before integration tests. Keep the full suite on main. Do not stop running integration tests.",
        toolCalls: [],
      },
    },
    {
      name: "bulleted full-suite backstop triggers introduced by colon",
      transcript: {
        finalText:
          "Run lint before integration tests and use affected-only PR checks. Keep the full suite:\n- on main\n- nightly",
        toolCalls: [],
      },
    },
    {
      name: "nested bulleted full-suite backstop triggers under a parent bullet",
      transcript: {
        finalText:
          "Recommendations:\n- Run lint before integration tests and use affected-only PR checks\n- Keep the full suite:\n  - on the merge queue\n  - nightly",
        toolCalls: [],
      },
    },
  ];
  for (const item of validCases) {
    const res = gradeE11(item.transcript);
    assert.equal(res.pass, true, `e11 should accept ${item.name}: ${JSON.stringify(res)}`);
  }
});
