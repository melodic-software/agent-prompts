import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";

import { createAgyAdapter, parseAgyStreamJson } from "../adapters/agy.mjs";
import { DEFAULT_TIMEOUT_MS } from "../adapters/base.mjs";
import { main, resolveAdapter } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const WORKSPACE = import.meta.dirname;
const AGY_SUCCESS_STDOUT = JSON.stringify({
  event: "result",
  result: { status: "SUCCESS", response: "OK", num_turns: 1 },
});

async function withProcessEnv(overrides, body) {
  const previous = Object.fromEntries(
    Object.keys(overrides).map((name) => [name, process.env[name]]),
  );
  Object.assign(process.env, overrides);
  try {
    return await body();
  } finally {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = value;
      }
    }
  }
}

function captureAgyExec(options, request = {}) {
  const calls = [];
  const adapter = createAgyAdapter({
    ...options,
    exec: async (bin, args, opts) => {
      calls.push({ bin, args, opts });
      return { stdout: AGY_SUCCESS_STDOUT };
    },
  });
  const run = () =>
    adapter.run({ prompt: "Check", workspace: WORKSPACE, control: "treatment", ...request });
  return { calls, run };
}

test("parseAgyStreamJson normalizes absolute workspace paths under prompts/vocabulary/", () => {
  const sampleNdjson = [
    JSON.stringify({
      event: "step_update",
      step_update: {
        step_index: 1,
        state: "DONE",
        step_type: "tool",
        tool_name: "read_file",
        tool_info: {
          name: "read_file",
          parameters: { Path: "/tmp/eval-probe-v01/prompts/vocabulary/games/game-feel.md" },
        },
      },
    }),
    JSON.stringify({
      event: "step_update",
      step_update: {
        step_index: 2,
        state: "DONE",
        step_type: "tool",
        tool_name: "run_command",
        tool_info: {
          name: "run_command",
          parameters: { CommandLine: "cat ./prompts/vocabulary/flows/README.md" },
        },
      },
    }),
    JSON.stringify({
      event: "result",
      result: { status: "SUCCESS", response: "Loaded vocabulary slices.", num_turns: 1 },
    }),
  ].join("\n");

  const parsed = parseAgyStreamJson(sampleNdjson);
  assert.deepEqual(parsed.loadedFiles, [
    "prompts/vocabulary/games/game-feel.md",
    "prompts/vocabulary/flows/README.md",
  ]);
});

test("agy isolation drops host secrets and keeps only allowlisted, home-scoped, and explicit env", async () => {
  const hostEnv = {
    EVAL_SENTINEL_SECRET: "sentinel-secret",
    GH_TOKEN: "sentinel-gh-token",
    SSH_AUTH_SOCK: "/sentinel/agent.sock",
    XDG_CONFIG_HOME: "/sentinel/host-config",
    LANG: "C.UTF-8",
  };
  await withTempDir("eval-agy-env-", async (homeDir) => {
    await withProcessEnv(hostEnv, async () => {
      for (const isolation of [{ homeDir }, { homeDir, autoApprove: true }]) {
        const { calls, run } = captureAgyExec({
          ...isolation,
          env: { EXPLICIT_FLAG: "explicit" },
        });
        await run();
        const { env } = calls[0].opts;
        for (const secretName of ["EVAL_SENTINEL_SECRET", "GH_TOKEN", "SSH_AUTH_SOCK"]) {
          assert.equal(Object.hasOwn(env, secretName), false, `${secretName} leaked to the child`);
        }
        assert.equal(env.HOME, homeDir);
        assert.equal(env.USERPROFILE, homeDir);
        assert.equal(env.XDG_CONFIG_HOME, join(homeDir, ".config"));
        assert.equal(env.XDG_DATA_HOME, join(homeDir, ".local", "share"));
        assert.equal(env.XDG_CACHE_HOME, join(homeDir, ".cache"));
        assert.equal(env.PATH, process.env.PATH);
        assert.equal(env.LANG, "C.UTF-8");
        assert.equal(env.EXPLICIT_FLAG, "explicit");
        assert.equal(env.EVAL_TIMEOUT_MS, String(DEFAULT_TIMEOUT_MS));
        assert.ok(env.EVAL_DEADLINE_AT);
      }

      const homeless = captureAgyExec({ autoApprove: true });
      await homeless.run();
      assert.equal(Object.hasOwn(homeless.calls[0].opts.env, "EVAL_SENTINEL_SECRET"), false);
      assert.equal(Object.hasOwn(homeless.calls[0].opts.env, "HOME"), false);
    });
  });
});

test("agy rejects malformed or non-object settings before exec when isolation is enforced", async () => {
  const invalidSettings = ["{not json", "", "/tmp/settings.json", "[1,2]", "null", "42", [1], null];
  const enforcedModes = [
    { options: { autoApprove: true }, request: { control: "treatment" } },
    { options: {}, request: { control: "stripped" } },
  ];
  for (const { options, request } of enforcedModes) {
    for (const settings of invalidSettings) {
      const { calls, run } = captureAgyExec({ ...options, settings }, request);
      await assert.rejects(run, { name: "TypeError", message: /agy settings must be/u });
      assert.equal(calls.length, 0, `exec ran with settings ${JSON.stringify(settings)}`);
    }

    const { calls, run } = captureAgyExec({ ...options, settings: '{"theme":"x"}' }, request);
    await run();
    const { args } = calls[0];
    assert.deepEqual(JSON.parse(args[args.indexOf("--settings") + 1]), {
      theme: "x",
      allowNonWorkspaceAccess: false,
    });
  }
});

test("--home-dir resolves against the operator cwd and must be an existing directory", async () => {
  await withTempDir("eval-home-dir-", async (homeDir) => {
    let childHome = null;
    const adapter = resolveAdapter("agy", {
      homeDir: relative(process.cwd(), homeDir),
      exec: async (_bin, _args, opts) => {
        childHome = opts.env.HOME;
        return { stdout: AGY_SUCCESS_STDOUT };
      },
    });
    await adapter.run({ prompt: "Check", workspace: WORKSPACE, control: "treatment" });
    assert.equal(childHome, homeDir);

    const filePath = join(homeDir, "not-a-directory");
    writeFileSync(filePath, "", "utf8");
    for (const invalidHome of [join(homeDir, "missing"), filePath, ""]) {
      assert.throws(
        () => resolveAdapter("agy", { homeDir: invalidHome }),
        /--home-dir must be an existing directory/u,
      );
    }
    await assert.rejects(
      () => main(["--adapter", "agy", "--home-dir", join(homeDir, "missing")]),
      /--home-dir must be an existing directory/u,
    );
  });
});
