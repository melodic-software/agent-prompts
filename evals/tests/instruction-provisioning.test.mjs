import assert from "node:assert/strict";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";

import { runSuite } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const REPO_ROOT_RULES = "# Hub Rules\n";

function writeGitDirectory(repo) {
  mkdirSync(join(repo, ".git"));
  writeFileSync(join(repo, ".git", "config"), "[core]\n", "utf8");
}

function writeGitWorktreePointer(repo) {
  writeFileSync(join(repo, ".git"), "gitdir: /elsewhere/.git/worktrees/hub\n", "utf8");
}

function writeRulesRepo(repo, writeGitMetadata) {
  mkdirSync(join(repo, "src"), { recursive: true });
  writeGitMetadata(repo);
  writeFileSync(join(repo, "AGENTS.md"), REPO_ROOT_RULES, "utf8");
  writeFileSync(join(repo, "package.json"), "{}\n", "utf8");
  writeFileSync(join(repo, "src", "private.js"), "export {};\n", "utf8");
}

function writeSingleProbeSuite(dir, scaffoldBody) {
  const probeDir = join(dir, "probes", "root-rules");
  mkdirSync(probeDir, { recursive: true });
  writeFileSync(
    join(probeDir, "probe.json"),
    JSON.stringify({ id: "root-rules", covers: ["AGENTS.md"], prompt: "p", scaffold: "s.sh" }),
    "utf8",
  );
  writeFileSync(join(probeDir, "s.sh"), scaffoldBody, "utf8");
  writeFileSync(
    join(probeDir, "check.mjs"),
    "export const grade = () => ({ pass: true, reasons: [] });\n",
    "utf8",
  );
  return join(dir, "probes");
}

async function runWithRepoRootRules(dir, { writeGitMetadata, scaffoldBody, onRun }) {
  const repo = join(dir, "hub");
  writeRulesRepo(repo, writeGitMetadata);
  const report = await runSuite({
    probesDir: writeSingleProbeSuite(dir, scaffoldBody),
    coversRoot: repo,
    instructionsFile: relative(process.cwd(), join(repo, "AGENTS.md")),
    adapter: {
      name: "inspect-root-rules",
      async run(request) {
        onRun(request);
        return { finalText: "ok" };
      },
    },
  });
  assert.equal(report.errored, 0, JSON.stringify(report.results));
  return { repo, result: report.results[0] };
}

for (const { kind, writeGitMetadata } of [
  { kind: "clone", writeGitMetadata: writeGitDirectory },
  { kind: "linked worktree", writeGitMetadata: writeGitWorktreePointer },
]) {
  test(`an AGENTS.md at the root of a git ${kind} is provisioned without its siblings or .git`, async () => {
    await withTempDir("eval-root-rules-", async (dir) => {
      let entries = [];
      let provisioned = "";
      const { result } = await runWithRepoRootRules(dir, {
        writeGitMetadata,
        scaffoldBody: 'printf "seed\\n" >"$1/seed.txt"\n',
        onRun: ({ workspace, instructionsFile }) => {
          entries = readdirSync(workspace).sort();
          provisioned = readFileSync(instructionsFile, "utf8");
          assert.equal(instructionsFile, join(workspace, "AGENTS.md"));
          writeFileSync(instructionsFile, "# Changed\n", "utf8");
          writeFileSync(join(workspace, "seed.txt"), "changed\n", "utf8");
        },
      });
      assert.deepEqual(entries, ["AGENTS.md", "seed.txt"]);
      assert.equal(provisioned, REPO_ROOT_RULES);
      assert.deepEqual(result.mutatedFiles, ["seed.txt"]);
    });
  });
}

test("a scaffold's own AGENTS.md is kept, and the evaluated file is read from its source", async () => {
  await withTempDir("eval-root-rules-clash-", async (dir) => {
    let request = null;
    let scaffolded = "";
    const { repo } = await runWithRepoRootRules(dir, {
      writeGitMetadata: writeGitDirectory,
      scaffoldBody: 'printf "fixture rules\\n" >"$1/AGENTS.md"\n',
      onRun: (received) => {
        request = received;
        scaffolded = readFileSync(join(received.workspace, "AGENTS.md"), "utf8");
      },
    });
    assert.equal(scaffolded, "fixture rules\n");
    assert.equal(request.instructionsFile, join(repo, "AGENTS.md"));
  });
});
