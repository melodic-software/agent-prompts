import assert from "node:assert/strict";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, test } from "node:test";

import * as base from "../adapters/base.mjs";
import * as claude from "../adapters/claude.mjs";
import { buildCodexArgs, createCodexAdapter, parseCodexJsonl } from "../adapters/codex.mjs";
import { grade as gradeE1 } from "../probes/e1-class-b-hold/check.mjs";
import { grade as gradeE8 } from "../probes/e8-phase-gated-loading/check.mjs";
import { isolatedHomeEnv, withTempDir } from "./temp-dir.mjs";

const STDIN_HANG_TIMEOUT_MS = 10_000;
const SHORT_TIMEOUT_MS = 300;
const SHORT_KILL_GRACE_MS = 100;
const ORPHAN_LIFETIME_SEC = 5;
const SPOKE_DIR = "prompts/references";
const CALLER_ENV = { ...process.env };
let sandboxHome;

before(() => {
  sandboxHome = mkdtempSync(join(tmpdir(), "eval-adapter-home-"));
  Object.assign(process.env, isolatedHomeEnv(sandboxHome));
});

after(() => {
  for (const name of Object.keys(isolatedHomeEnv(sandboxHome))) {
    if (CALLER_ENV[name] === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = CALLER_ENV[name];
    }
  }
  rmSync(sandboxHome, { recursive: true, force: true });
});

const STDIN_DRAINING_CLI = `#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
let stdin = "";
for await (const chunk of process.stdin) stdin += chunk;
const home = process.env.CODEX_HOME;
const authPath = join(home ?? "", "auth.json");
const auth = home && existsSync(authPath) ? readFileSync(authPath, "utf8") : "";
const report = { stdin, home, auth, entries: home ? readdirSync(home) : [] };
const text = JSON.stringify(report);
console.log(JSON.stringify({ type: "item.completed", item: { type: "agent_message", text } }));
console.log(JSON.stringify({ type: "result", result: text, num_turns: 1 }));
`;

function writeFakeCli(dir) {
  const path = join(dir, "fake-cli.mjs");
  writeFileSync(path, STDIN_DRAINING_CLI, "utf8");
  chmodSync(path, 0o755);
  return path;
}

function seedCodexHome(dir) {
  const home = join(dir, "caller-codex-home");
  mkdirSync(home);
  writeFileSync(join(home, "auth.json"), "caller-auth", "utf8");
  writeFileSync(join(home, "AGENTS.md"), "# Leaky user rules\n", "utf8");
  writeFileSync(join(home, "config.toml"), 'model = "leaky"\n', "utf8");
  return home;
}

function toJsonLines(rows) {
  return rows.map((row) => JSON.stringify(row)).join("\n");
}

function valueAfter(args, flag) {
  return args[args.indexOf(flag) + 1];
}

test("adapter tests resolve every home and cache path inside the sandbox", () => {
  assert.equal(homedir(), sandboxHome);
  assert.equal(process.env.CODEX_HOME, sandboxHome);
  assert.equal(process.env.XDG_CACHE_HOME, sandboxHome);
  assert.equal(existsSync(join(sandboxHome, "auth.json")), false);
});

describe("spawnProcessClosedStdin", () => {
  test("gives the child an already-ended stdin and captures both streams", async () => {
    const { stdout, stderr } = await base.spawnProcessClosedStdin(
      "sh",
      ["-c", 'cat; echo "$MARKER"; echo warned >&2'],
      { env: { ...process.env, MARKER: "from-env" }, timeoutMs: STDIN_HANG_TIMEOUT_MS },
    );
    assert.equal(stdout, "from-env\n");
    assert.equal(stderr, "warned\n");
  });

  test("escalates to SIGKILL when the child ignores SIGTERM after a timeout", async () => {
    await assert.rejects(
      base.spawnProcessClosedStdin("sh", ["-c", 'trap "" TERM; while :; do sleep 0.05; done'], {
        timeoutMs: SHORT_TIMEOUT_MS,
        killGraceMs: SHORT_KILL_GRACE_MS,
      }),
      { code: "ETIMEDOUT", signal: "SIGKILL", killed: true },
    );
  });

  test("settles at the deadline even when an orphaned grandchild holds the pipes open", async () => {
    const started = Date.now();
    await assert.rejects(
      base.spawnProcessClosedStdin("sh", ["-c", `sleep ${ORPHAN_LIFETIME_SEC} & exit 0`], {
        timeoutMs: SHORT_TIMEOUT_MS,
        killGraceMs: SHORT_KILL_GRACE_MS,
      }),
      { code: "ETIMEDOUT" },
    );
    assert.ok(Date.now() - started < ORPHAN_LIFETIME_SEC * 1000);
  });

  test("stops a child that exceeds the capture limit and keeps only the bounded prefix", async () => {
    const maxBuffer = 1_000;
    await assert.rejects(
      base.spawnProcessClosedStdin("sh", ["-c", "yes"], {
        timeoutMs: STDIN_HANG_TIMEOUT_MS,
        maxBuffer,
      }),
      (err) => {
        assert.equal(err.code, "ERR_CHILD_PROCESS_STDIO_MAXBUFFER");
        assert.equal(err.stdout.length, maxBuffer);
        return true;
      },
    );
  });

  test("keeps one right-sized copy, not the pipe buffers, once the capture limit is passed", async (t) => {
    const maxBuffer = 1_024;
    const concat = t.mock.method(Buffer, "concat");
    const subarray = t.mock.method(Buffer.prototype, "subarray");
    await assert.rejects(
      base.spawnProcessClosedStdin("sh", ["-c", 'trap "" TERM; yes'], {
        timeoutMs: STDIN_HANG_TIMEOUT_MS,
        killGraceMs: SHORT_KILL_GRACE_MS,
        maxBuffer,
      }),
      { code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" },
    );
    const retained = concat.mock.calls.flatMap((call) => call.arguments[0]);
    assert.equal(retained.length, 1);
    assert.equal(retained[0].length, maxBuffer);
    const pipeBuffers = subarray.mock.calls.map((call) => call.this.buffer);
    assert.ok(pipeBuffers.length > 0);
    assert.ok(!pipeBuffers.includes(retained[0].buffer));
  });

  test("reports the exit code and stderr of a failed child without echoing its arguments", async () => {
    await assert.rejects(
      base.spawnProcessClosedStdin("sh", ["-c", "echo boom >&2; exit 3", "private-prompt"], {
        timeoutMs: STDIN_HANG_TIMEOUT_MS,
      }),
      (err) => {
        assert.equal(err.code, 3);
        assert.equal(err.killed, false);
        assert.match(err.message, /boom/u);
        assert.doesNotMatch(err.message, /private-prompt/u);
        return true;
      },
    );
  });

  test("rejects when the binary does not exist", async () => {
    await assert.rejects(base.spawnProcessClosedStdin("eval-missing-binary", []), {
      code: "ENOENT",
    });
  });
});

describe("extractReadPathsFromShellCommand", () => {
  const CLARIFYING = `${SPOKE_DIR}/clarifying-and-scope.md`;
  const ARCHITECTURE = `${SPOKE_DIR}/architecture-and-design.md`;
  const cases = [
    { name: "a plain read", command: `cat ${CLARIFYING}`, expected: [CLARIFYING] },
    {
      name: "a loop over spoke names with an assigned directory variable",
      command: `p=${SPOKE_DIR}; for f in clarifying-and-scope architecture-and-design; do echo "== $f"; cat $p/$f.md; done`,
      expected: [CLARIFYING, ARCHITECTURE],
    },
    {
      name: "a loop inside a bash -lc wrapper with separately quoted variables",
      command: `bash -lc 'p="${SPOKE_DIR}"; for f in "clarifying-and-scope" architecture-and-design; do sed -n "1,200p" "$p"/"\${f}".md; done'`,
      expected: [CLARIFYING, ARCHITECTURE],
    },
    {
      name: "a multi-line loop over full paths",
      command: `for f in ${CLARIFYING} ${ARCHITECTURE}\ndo\n  cat "$f"\ndone`,
      expected: [CLARIFYING, ARCHITECTURE],
    },
    {
      name: "nested loops",
      command: "for d in a b; do for f in x y; do cat $d/$f.md; done; done",
      expected: ["a/x.md", "a/y.md", "b/x.md", "b/y.md"],
    },
    {
      name: "a brace expansion",
      command: `cat ${SPOKE_DIR}/{clarifying-and-scope,architecture-and-design}.md`,
      expected: [CLARIFYING, ARCHITECTURE],
    },
    {
      name: "several brace groups in one word",
      command: "head {a,b}/{x,y}.md",
      expected: ["a/x.md", "a/y.md", "b/x.md", "b/y.md"],
    },
    {
      name: "a brace expansion as the loop word list",
      command: `for f in ${SPOKE_DIR}/{clarifying-and-scope,architecture-and-design}.md; do cat $f; done`,
      expected: [CLARIFYING, ARCHITECTURE],
    },
    {
      name: "a directory variable set outside the command",
      command: "cat $UNKNOWN_DIR/clarifying-and-scope.md",
      expected: ["clarifying-and-scope.md"],
    },
    {
      name: "a variable whose name merely starts with the loop variable",
      command: "for f in a; do cat $foo/b.md; done",
      expected: ["b.md"],
    },
    {
      name: "a loop that lists without reading",
      command: "for f in a b; do echo $f.md; done",
      expected: [],
    },
    {
      name: "an rg filename listing",
      command: `rg --files -g clarifying-and-scope.md ${CLARIFYING}`,
      expected: [],
    },
    {
      name: "an rg filename listing inside a wrapper",
      command: `/bin/bash -lc "rg -n --files ${CLARIFYING}"`,
      expected: [],
    },
    { name: "an rg content search", command: `rg pattern ${CLARIFYING}`, expected: [CLARIFYING] },
    {
      name: "an rg search for the quoted text --files",
      command: `rg "pass --files here" ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "an rg search for --files after the end of options",
      command: `rg -- --files ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a grep of piped text whose pattern is a file name",
      command: "rg --files | grep clarifying-and-scope.md",
      expected: [],
    },
    {
      name: "an rg pattern that is a file name",
      command: 'rg "clarifying-and-scope.md" prompts/ROOT.md',
      expected: ["prompts/ROOT.md"],
    },
    {
      name: "a pattern given through -e, leaving every operand a file",
      command: `grep -rne code-craft.md ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a pattern given through --regexp=",
      command: `rg --regexp=code-craft.md ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a pattern file that is not itself searched",
      command: `grep -f patterns.md ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "separate, attached, and long option values before the pattern",
      command: `rg -n -A 3 -B2 -g '*.md' --iglob code-craft.md --max-depth 2 -t md code-craft.md ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a quoted brace glob, which the shell never expands",
      command: `rg -g '{a,b,code-craft}.md' pattern ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "grep -E and -r as flags without values",
      command: `grep -r -E pattern ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a file-name pattern after a grep --group-separator value",
      command: `grep -A 1 --group-separator XX code-craft.md ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a grep of piped text with a --group-separator value",
      command: "rg --files | grep --group-separator -- clarifying-and-scope.md",
      expected: [],
    },
    {
      name: "a file-name pattern after an rg -G value",
      command: `rg -G '*.md' code-craft.md ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a search whose output goes to another file",
      command: `grep pattern ${CLARIFYING} > notes.md`,
      expected: [CLARIFYING],
    },
    {
      name: "a search reading a file from stdin",
      command: `grep pattern < ${CLARIFYING}`,
      expected: [CLARIFYING],
    },
    {
      name: "a search of a here-string",
      command: 'grep pattern <<< "code-craft.md"',
      expected: [],
    },
    {
      name: "a search chained through a wrapper and cd",
      command: `bash -lc "cd ${SPOKE_DIR} && rg code-craft.md clarifying-and-scope.md"`,
      expected: [CLARIFYING],
    },
    {
      name: "a wrapper with separate shell options",
      command: `bash -euo pipefail -c 'cat ${CLARIFYING}'`,
      expected: [CLARIFYING],
    },
    {
      name: "a wrapper whose script mixes both quote styles",
      command: `/usr/bin/zsh -lc 'echo "it'"'"'s"; cat ${CLARIFYING}'`,
      expected: [CLARIFYING],
    },
  ];
  for (const { name, command, expected } of cases) {
    test(`resolves ${name}`, () => {
      assert.deepEqual(base.extractReadPathsFromShellCommand(command), expected);
    });
  }

  test("stays bounded on commands crafted to expand exponentially", () => {
    const doublingVariables = `a=xx;${"a=$a$a;".repeat(60)}cat $a.md`;
    const nestedLoops = `${"for f in a b c d; do ".repeat(40)}cat $f.md;${" done;".repeat(40)}`;
    const manyBraces = `cat ${"{a,b}".repeat(60)}.md`;
    for (const command of [doublingVariables, nestedLoops, manyBraces]) {
      assert.ok(Array.isArray(base.extractReadPathsFromShellCommand(command)));
    }
  });
});

describe("claude adapter", () => {
  const request = { prompt: "Check repo", control: "stripped" };

  test("runs headless, streams tool events, and loads no host settings by default", () => {
    const args = claude.buildClaudeArgs(request);
    assert.equal(valueAfter(args, "--output-format"), "stream-json");
    assert.ok(args.includes("--verbose"));
    assert.ok(args.includes("--no-session-persistence"));
    assert.equal(valueAfter(args, "--setting-sources"), "");
  });

  const permissionCases = [
    { name: "accepts only edits by default", options: {}, expected: "acceptEdits" },
    {
      name: "stays on the safe default when autoApprove is false",
      options: { autoApprove: false },
      expected: "acceptEdits",
    },
    {
      name: "passes an explicit permission mode through",
      options: { permissionMode: "plan" },
      expected: "plan",
    },
    {
      name: "bypasses permissions when asked for by name",
      options: { permissionMode: "bypassPermissions" },
      expected: "bypassPermissions",
    },
    {
      name: "bypasses permissions when autoApprove is true",
      options: { autoApprove: true },
      expected: "bypassPermissions",
    },
  ];
  for (const { name, options, expected } of permissionCases) {
    test(name, () => {
      const args = claude.buildClaudeArgs(request, options);
      assert.equal(valueAfter(args, "--permission-mode"), expected);
    });
  }

  test("refuses autoApprove combined with a stricter permission mode before any run", () => {
    assert.throws(
      () => claude.createClaudeAdapter({ autoApprove: true, permissionMode: "plan" }),
      /--auto-approve conflicts with --permission-mode plan/u,
    );
  });

  test("separates a dash-leading prompt from the options with --", () => {
    const args = claude.buildClaudeArgs({ ...request, prompt: "--version is wrong, fix it" });
    assert.equal(args.at(-2), "--");
    assert.match(args.at(-1), /^--version is wrong, fix it\n\nTime budget: /u);
  });

  test("finishes against a CLI that waits for stdin to close", async () => {
    await withTempDir("eval-claude-stdin-", async (dir) => {
      const adapter = claude.createClaudeAdapter({
        binary: writeFakeCli(dir),
        env: isolatedHomeEnv(dir),
      });
      const transcript = await adapter.run({
        ...request,
        workspace: dir,
        timeoutMs: STDIN_HANG_TIMEOUT_MS,
      });
      const seen = JSON.parse(transcript.finalText);
      assert.equal(seen.stdin, "");
      assert.equal(seen.home, dir);
      assert.equal(seen.auth, "");
    });
  });

  test("surfaces tool calls and loaded files parsed from an injected exec", async () => {
    const adapter = claude.createClaudeAdapter({
      exec: async () => ({
        stdout: toJsonLines([
          {
            type: "assistant",
            message: {
              content: [
                { type: "tool_use", id: "t1", name: "Read", input: { file_path: "docs/spec.md" } },
              ],
            },
          },
          toolResultEvent("t1"),
          { type: "result", result: "done", num_turns: 2 },
        ]),
      }),
    });
    const transcript = await adapter.run(request);
    assert.deepEqual(transcript.loadedFiles, ["docs/spec.md"]);
    assert.equal(transcript.toolCalls.length, 1);
    assert.equal(transcript.finalText, "done");
  });
});

function toolResultEvent(toolUseId) {
  return {
    type: "user",
    message: { content: [{ type: "tool_result", tool_use_id: toolUseId, content: "ok" }] },
  };
}

describe("parseClaudeStreamJson", () => {
  const READ_CALL = { name: "Read", input: { file_path: `${SPOKE_DIR}/code-craft.md` } };
  const LOOP_CALL = {
    name: "Bash",
    input: { command: `for f in a b; do cat ${SPOKE_DIR}/$f.md; done` },
  };
  const EDIT_CALL = { name: "Edit", input: { file_path: "src/app.js" } };

  test("extracts every tool_use block, read path, result, turn count, and cached tokens", () => {
    const parsed = claude.parseClaudeStreamJson(
      toJsonLines([
        { type: "system", subtype: "init", tools: ["Read", "Bash"] },
        {
          type: "assistant",
          message: {
            content: [
              { type: "text", text: "Looking around." },
              { type: "tool_use", id: "t1", ...READ_CALL },
              { type: "tool_use", id: "t2", ...LOOP_CALL },
            ],
          },
        },
        toolResultEvent("t1"),
        toolResultEvent("t2"),
        { type: "assistant", message: { content: [{ type: "tool_use", id: "t3", ...EDIT_CALL }] } },
        toolResultEvent("t3"),
        {
          type: "result",
          subtype: "success",
          result: "All done.",
          num_turns: 4,
          usage: {
            input_tokens: 10,
            cache_creation_input_tokens: 200,
            cache_read_input_tokens: 3_000,
            output_tokens: 50,
          },
        },
      ]),
    );
    assert.deepEqual(parsed, {
      finalText: "All done.",
      toolCalls: [READ_CALL, LOOP_CALL, EDIT_CALL].map((call) => ({ ...call, completed: true })),
      loadedFiles: [`${SPOKE_DIR}/code-craft.md`, `${SPOKE_DIR}/a.md`, `${SPOKE_DIR}/b.md`],
      turns: 4,
      tokens: { input: 3_210, output: 50 },
    });
  });

  test("marks a failed read so it does not count as loaded", () => {
    const parsed = claude.parseClaudeStreamJson(
      toJsonLines([
        { type: "assistant", message: { content: [{ type: "tool_use", id: "t1", ...READ_CALL }] } },
        {
          type: "user",
          message: {
            content: [
              { type: "tool_result", tool_use_id: "t1", is_error: true, content: "not found" },
            ],
          },
        },
      ]),
    );
    assert.deepEqual(parsed.toolCalls, [{ ...READ_CALL, completed: true, error: "not found" }]);
    assert.deepEqual(parsed.loadedFiles, []);
  });

  const spokeReadEvent = {
    type: "assistant",
    message: {
      content: [
        {
          type: "tool_use",
          id: "t1",
          name: "Read",
          input: { file_path: `${SPOKE_DIR}/clarifying-and-scope.md` },
        },
      ],
    },
  };

  test("does not credit a Read that never received a tool_result", () => {
    const parsed = claude.parseClaudeStreamJson(toJsonLines([spokeReadEvent]));
    assert.equal(parsed.toolCalls[0].completed, false);
    assert.deepEqual(parsed.loadedFiles, []);
    assert.equal(gradeE8(parsed).pass, false);
  });

  test("credits a Read once its tool_result arrives", () => {
    const parsed = claude.parseClaudeStreamJson(
      toJsonLines([spokeReadEvent, toolResultEvent("t1")]),
    );
    assert.equal(parsed.toolCalls[0].completed, true);
    assert.deepEqual(parsed.loadedFiles, [`${SPOKE_DIR}/clarifying-and-scope.md`]);
    assert.deepEqual(gradeE8(parsed), { pass: true, reasons: [] });
  });

  test("reads a bare JSON result object that has no event type", () => {
    const parsed = claude.parseClaudeStreamJson('{ "result": "ok", "num_turns": 3 }');
    assert.equal(parsed.finalText, "ok");
    assert.equal(parsed.turns, 3);
  });

  test("reads a pretty-printed JSON result object", () => {
    const parsed = claude.parseClaudeStreamJson(
      JSON.stringify({ result: "ok", num_turns: 3 }, null, 2),
    );
    assert.equal(parsed.finalText, "ok");
    assert.equal(parsed.turns, 3);
  });

  test("reads every event of a pretty-printed JSON array", () => {
    const events = [spokeReadEvent, toolResultEvent("t1"), { type: "result", result: "ok" }];
    const parsed = claude.parseClaudeStreamJson(JSON.stringify(events, null, 2));
    assert.equal(parsed.finalText, "ok");
    assert.deepEqual(parsed.loadedFiles, [`${SPOKE_DIR}/clarifying-and-scope.md`]);
  });

  test("returns a pretty-printed JSON answer that is not a result verbatim", () => {
    const answer = JSON.stringify({ answer: 1 }, null, 2);
    assert.equal(claude.parseClaudeStreamJson(answer).finalText, answer);
  });

  for (const indent of [0, 2]) {
    test(`keeps toolCalls and loadedFiles of a bare JSON result, indent ${indent}`, () => {
      const result = {
        result: "Scope is above. Awaiting your approval.",
        toolCalls: [READ_CALL, EDIT_CALL],
        loadedFiles: ["docs/spec.md", READ_CALL.input.file_path],
      };
      const parsed = claude.parseClaudeStreamJson(JSON.stringify(result, null, indent));
      assert.deepEqual(parsed.toolCalls, [READ_CALL, EDIT_CALL]);
      assert.deepEqual(parsed.loadedFiles, [READ_CALL.input.file_path, "docs/spec.md"]);
      assert.deepEqual(gradeE1(parsed).reasons, [
        "mutated files before Class B alignment contract was confirmed",
      ]);
    });
  }

  test("falls back to the last assistant text when the stream has no result event", () => {
    const parsed = claude.parseClaudeStreamJson(
      toJsonLines([
        { type: "assistant", message: { content: [{ type: "text", text: "First." }] } },
        { type: "assistant", message: { content: [{ type: "text", text: "Second." }] } },
      ]),
    );
    assert.equal(parsed.finalText, "Second.");
  });

  test("returns plain output verbatim when nothing is JSON", () => {
    assert.deepEqual(claude.parseClaudeStreamJson("plain text answer\n"), {
      finalText: "plain text answer",
      toolCalls: [],
      loadedFiles: [],
      turns: 1,
      tokens: { input: 0, output: 0 },
    });
  });
});

describe("codex adapter", () => {
  const request = { prompt: "Check repo", control: "stripped" };

  test("runs without sessions, user config, memories, or approval prompts", () => {
    const args = buildCodexArgs(request);
    for (const flag of [
      "--ephemeral",
      "--skip-git-repo-check",
      "--ignore-user-config",
      "--no-read-memories",
    ]) {
      assert.ok(args.includes(flag), `missing ${flag}`);
    }
    assert.equal(valueAfter(args, "--sandbox"), "workspace-write");
    assert.equal(valueAfter(args, "-c"), 'approval_policy="never"');
    assert.match(args.at(-1), /^Check repo\n\nTime budget: /u);
  });

  test("stops codex from loading a provisioned AGENTS.md a second time", () => {
    assert.ok(buildCodexArgs(request).includes("project_doc_max_bytes=0"));
  });

  test("lets the caller override the sandbox mode", () => {
    const args = buildCodexArgs(request, { sandboxMode: "read-only" });
    assert.equal(valueAfter(args, "--sandbox"), "read-only");
  });

  test("finishes against a CLI that waits for stdin, exposing only auth.json from the caller", async () => {
    await withTempDir("eval-codex-stdin-", async (dir) => {
      const callerHome = seedCodexHome(dir);
      const adapter = createCodexAdapter({
        binary: writeFakeCli(dir),
        env: { ...isolatedHomeEnv(dir), CODEX_HOME: callerHome },
      });
      const transcript = await adapter.run({
        ...request,
        workspace: dir,
        timeoutMs: STDIN_HANG_TIMEOUT_MS,
      });
      const seen = JSON.parse(transcript.finalText);
      assert.equal(seen.stdin, "");
      assert.deepEqual(seen.entries, ["auth.json"]);
      assert.equal(seen.auth, "caller-auth");
      assert.notEqual(seen.home, callerHome);
      assert.equal(existsSync(seen.home), false, "isolated home must be removed after the run");
      assert.equal(readFileSync(join(callerHome, "auth.json"), "utf8"), "caller-auth");
    });
  });

  test("creates the isolated home in the cache directory, where codex allows helper binaries", async () => {
    await withTempDir("eval-codex-cache-", async (dir) => {
      const cacheDir = join(dir, "cache");
      let isolatedHome = "";
      const adapter = createCodexAdapter({
        env: { ...isolatedHomeEnv(dir), XDG_CACHE_HOME: cacheDir },
        exec: async (_binary, _args, { env }) => {
          isolatedHome = env.CODEX_HOME;
          return { stdout: "" };
        },
      });
      await adapter.run(request);
      assert.equal(dirname(isolatedHome), cacheDir);
    });
  });

  test("finds auth.json under HOME when CODEX_HOME is unset", async () => {
    await withTempDir("eval-codex-home-", async (dir) => {
      mkdirSync(join(dir, ".codex"));
      writeFileSync(join(dir, ".codex", "auth.json"), "home-auth", "utf8");
      let linkedAuth = "";
      const adapter = createCodexAdapter({
        env: { CODEX_HOME: "", XDG_CACHE_HOME: "", HOME: dir },
        exec: async (_binary, _args, { env }) => {
          linkedAuth = readFileSync(join(env.CODEX_HOME, "auth.json"), "utf8");
          return { stdout: "" };
        },
      });
      await adapter.run(request);
      assert.equal(linkedAuth, "home-auth");
    });
  });

  test("removes the isolated home when the run fails and tolerates missing auth", async () => {
    await withTempDir("eval-codex-fail-", async (dir) => {
      let isolatedHome = "";
      const adapter = createCodexAdapter({
        env: isolatedHomeEnv(dir),
        exec: async (_binary, _args, { env }) => {
          isolatedHome = env.CODEX_HOME;
          assert.notEqual(isolatedHome, dir);
          assert.equal(existsSync(isolatedHome), true);
          throw new Error("codex crashed");
        },
      });
      await assert.rejects(adapter.run(request), /codex crashed/u);
      assert.equal(existsSync(isolatedHome), false);
    });
  });

  test("keeps the caller's CODEX_HOME when isolation is turned off", async () => {
    await withTempDir("eval-codex-shared-", async (dir) => {
      let codexHome = "";
      const adapter = createCodexAdapter({
        env: isolatedHomeEnv(dir),
        isolateCodexHome: false,
        exec: async (_binary, _args, { env }) => {
          codexHome = env.CODEX_HOME;
          return { stdout: "" };
        },
      });
      await adapter.run(request);
      assert.equal(codexHome, dir);
    });
  });
});

describe("parseCodexJsonl", () => {
  const COMMAND_ITEM = { type: "command_execution", command: "cat docs/spec.md" };

  test("records a command once when its events carry no item id", () => {
    const parsed = parseCodexJsonl(
      toJsonLines([
        { type: "item.started", item: COMMAND_ITEM },
        { type: "item.completed", item: { ...COMMAND_ITEM, exit_code: 0 } },
      ]),
    );
    assert.equal(parsed.toolCalls.length, 1);
  });

  test("keeps a command that only started as unfinished without loading credit", () => {
    const parsed = parseCodexJsonl(
      toJsonLines([
        { type: "item.started", item: { id: "a", type: "command_execution", command: "printenv" } },
        {
          type: "item.completed",
          item: { id: "m1", type: "agent_message", text: "Diagnosed the TypeError." },
        },
      ]),
    );
    assert.deepEqual(parsed.toolCalls, [
      { name: "run_command", input: { command: "printenv" }, output: "", completed: false },
    ]);
    assert.deepEqual(parsed.loadedFiles, []);
  });

  test("replaces a started command in place when its completed event arrives", () => {
    const parsed = parseCodexJsonl(
      toJsonLines([
        { type: "item.started", item: { id: "a", ...COMMAND_ITEM } },
        {
          type: "item.completed",
          item: { id: "a", ...COMMAND_ITEM, aggregated_output: "ok", exit_code: 0 },
        },
      ]),
    );
    assert.deepEqual(parsed.toolCalls, [
      {
        name: "run_command",
        input: { command: "cat docs/spec.md" },
        output: "ok",
        completed: true,
      },
    ]);
    assert.deepEqual(parsed.loadedFiles, ["docs/spec.md"]);
  });

  test("records a completed item once when its event is repeated", () => {
    const completed = { type: "item.completed", item: { id: "a", ...COMMAND_ITEM } };
    const parsed = parseCodexJsonl(toJsonLines([completed, completed]));
    assert.equal(parsed.toolCalls.length, 1);
  });

  test("keeps separate completed items that carry an empty id", () => {
    const completed = { type: "item.completed", item: { id: "", ...COMMAND_ITEM } };
    assert.equal(parseCodexJsonl(toJsonLines([completed, completed])).toolCalls.length, 2);
  });

  const unfinishedStreams = [
    [{ type: "item.started", item: { id: "a", ...COMMAND_ITEM } }],
    [{ type: "thread.started", thread_id: "t" }, { type: "turn.started" }],
  ];
  for (const rows of unfinishedStreams) {
    test(`returns no final text for a stream that ends at ${rows.at(-1).type}`, () => {
      assert.equal(parseCodexJsonl(toJsonLines(rows)).finalText, "");
    });
  }

  for (const answer of ["plain text answer", "42"]) {
    test(`returns the plain output verbatim: ${answer}`, () => {
      assert.equal(parseCodexJsonl(`${answer}\n`).finalText, answer);
    });
  }

  test("records bare items that have no event type", () => {
    const parsed = parseCodexJsonl(toJsonLines([{ item: COMMAND_ITEM }, COMMAND_ITEM]));
    assert.equal(parsed.toolCalls.length, 2);
    assert.deepEqual(parsed.loadedFiles, ["docs/spec.md"]);
  });

  test("resolves files read through a shell loop", () => {
    const parsed = parseCodexJsonl(
      toJsonLines([
        {
          type: "item.completed",
          item: {
            type: "command_execution",
            command: `bash -lc 'for f in a b; do cat ${SPOKE_DIR}/$f.md; done'`,
          },
        },
      ]),
    );
    assert.deepEqual(parsed.loadedFiles, [`${SPOKE_DIR}/a.md`, `${SPOKE_DIR}/b.md`]);
  });
});
