import assert from "node:assert/strict";
import { symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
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

function readSettingsArg(args) {
  return JSON.parse(args[args.indexOf("--settings") + 1]);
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
    });
  });
});

test("options.env cannot inject credentials or move the isolated home", async () => {
  const credentials = {
    GH_TOKEN: "x",
    GITHUB_TOKEN: "x",
    SSH_AUTH_SOCK: "x",
    AWS_ACCESS_KEY_ID: "x",
    AWS_PROFILE: "x",
    OPENAI_API_KEY: "x",
    ANTHROPIC_API_KEY: "x",
    GEMINI_API_KEY: "x",
    npm_token: "x",
  };
  const redirects = {
    HOME: "/host",
    Home: "/host",
    USERPROFILE: "/host",
    XDG_CONFIG_HOME: "/host",
    XDG_DATA_HOME: "/host",
    XDG_CACHE_HOME: "/host",
    EVAL_TIMEOUT_MS: "1",
    EVAL_DEADLINE_AT: "never",
  };
  await withTempDir("eval-agy-env-override-", async (homeDir) => {
    const { calls, run } = captureAgyExec({
      homeDir,
      autoApprove: true,
      env: { ...credentials, ...redirects, KEYBOARD_LAYOUT: "us" },
    });
    await run();
    const { env } = calls[0].opts;
    for (const name of [...Object.keys(credentials), "Home"]) {
      assert.equal(Object.hasOwn(env, name), false, `${name} reached the child`);
    }
    assert.equal(env.HOME, homeDir);
    assert.equal(env.USERPROFILE, homeDir);
    assert.equal(env.XDG_CONFIG_HOME, join(homeDir, ".config"));
    assert.equal(env.XDG_DATA_HOME, join(homeDir, ".local", "share"));
    assert.equal(env.XDG_CACHE_HOME, join(homeDir, ".cache"));
    assert.equal(env.EVAL_TIMEOUT_MS, String(DEFAULT_TIMEOUT_MS));
    assert.notEqual(env.EVAL_DEADLINE_AT, "never");
    assert.equal(env.KEYBOARD_LAYOUT, "us");
  });
});

test("agy rejects malformed or non-object settings when the adapter is created", async () => {
  const invalidSettings = ["{not json", "", "/tmp/settings.json", "[1,2]", "null", "42", [1], null];
  for (const settings of invalidSettings) {
    assert.throws(
      () => createAgyAdapter({ settings }),
      { name: "TypeError", message: /agy settings must be/u },
      `accepted settings ${JSON.stringify(settings)}`,
    );
  }
  await withTempDir("eval-agy-settings-", async (homeDir) => {
    const enforcedModes = [
      { options: { homeDir, autoApprove: true }, request: { control: "treatment" } },
      { options: { homeDir }, request: { control: "stripped" } },
    ];
    for (const { options, request } of enforcedModes) {
      const { calls, run } = captureAgyExec({ ...options, settings: '{"theme":"x"}' }, request);
      await run();
      assert.deepEqual(readSettingsArg(calls[0].args), {
        theme: "x",
        allowNonWorkspaceAccess: false,
      });
    }
  });
});

test("createAgyAdapter fails closed when elevated permissions lack an existing home directory", async () => {
  const elevatedOptions = [
    { autoApprove: true },
    { settings: { toolPermission: "always-proceed" } },
    { settings: '{"toolPermission":"auto"}' },
    { settings: { toolPermission: "some-future-mode" } },
    { settings: { allowNonWorkspaceAccess: true } },
  ];
  await withTempDir("eval-agy-elevated-", async (homeDir) => {
    for (const options of elevatedOptions) {
      assert.throws(() => createAgyAdapter(options), /requires --home-dir/u);
      assert.throws(
        () => createAgyAdapter({ ...options, homeDir: join(homeDir, "missing") }),
        /--home-dir must be an existing directory/u,
      );
      assert.equal(createAgyAdapter({ ...options, homeDir }).name, "agy");
    }
    assert.equal(createAgyAdapter({ settings: { toolPermission: "strict" } }).name, "agy");

    const elevated = captureAgyExec({ homeDir, settings: { toolPermission: "always-proceed" } });
    await elevated.run();
    assert.equal(readSettingsArg(elevated.calls[0].args).allowNonWorkspaceAccess, false);
  });
});

test("settings keys outside the vetted allowlist require an isolated home directory", async () => {
  await withTempDir("eval-agy-unknown-key-", async (homeDir) => {
    for (const settings of [
      { someFutureKey: false },
      { toolPermission: "strict", allowNonWorkspaceAccess: false, someFutureKey: "x" },
    ]) {
      assert.throws(() => createAgyAdapter({ settings }), /requires --home-dir/u);

      const isolated = captureAgyExec({ settings, homeDir });
      await isolated.run();
      assert.deepEqual(readSettingsArg(isolated.calls[0].args), settings);
      assert.equal(isolated.calls[0].opts.env.HOME, homeDir);
    }
  });
  const vetted = { toolPermission: "request-review", allowNonWorkspaceAccess: false };
  assert.equal(createAgyAdapter({ settings: vetted }).name, "agy");
});

test("--home-dir cannot be the host home, one of its ancestors, or a link to it", async () => {
  await withTempDir("eval-agy-host-home-", async (dir) => {
    const hostHomeLink = join(dir, "linked-home");
    symlinkSync(homedir(), hostHomeLink, "dir");
    for (const homeDir of [homedir(), dirname(homedir()), "/", hostHomeLink]) {
      for (const options of [{ homeDir, autoApprove: true }, { homeDir }]) {
        let spawnCount = 0;
        const runWithHostHome = async () => {
          const adapter = createAgyAdapter({
            ...options,
            exec: async () => {
              spawnCount += 1;
              return { stdout: AGY_SUCCESS_STDOUT };
            },
          });
          await adapter.run({ prompt: "Check", workspace: WORKSPACE, control: "treatment" });
        };
        await assert.rejects(runWithHostHome, /--home-dir must be isolated from the host home/u);
        assert.equal(spawnCount, 0);
      }
    }
  });
});

test("an isolated home is accepted when the host home does not exist", async () => {
  await withTempDir("eval-agy-no-host-home-", async (dir) => {
    await withProcessEnv({ HOME: join(dir, "absent", "home") }, async () => {
      assert.throws(
        () => createAgyAdapter({ homeDir: dir, autoApprove: true }),
        /--home-dir must be isolated from the host home/u,
      );
      await withTempDir("eval-agy-isolated-", async (homeDir) => {
        assert.equal(createAgyAdapter({ homeDir, autoApprove: true }).name, "agy");
      });
    });
  });
});

test("allowNonWorkspaceAccess is rejected for auto-approved and stripped runs", async () => {
  await withTempDir("eval-agy-outside-", async (homeDir) => {
    const settings = { allowNonWorkspaceAccess: true };
    for (const unattended of [
      { settings, autoApprove: true },
      { settings: { ...settings, toolPermission: "auto" } },
    ]) {
      assert.throws(
        () => createAgyAdapter({ homeDir, ...unattended }),
        /cannot set allowNonWorkspaceAccess/u,
      );
    }
    const stripped = captureAgyExec({ homeDir, settings }, { control: "stripped" });
    await assert.rejects(stripped.run, /cannot set allowNonWorkspaceAccess/u);
    assert.equal(stripped.calls.length, 0);
  });
});

test("agy streams without a terminal result event are execution errors", async () => {
  const step = JSON.stringify({
    event: "step_update",
    step_update: { step_index: 1, step_type: "agent_response", text_delta: "Partial" },
  });
  for (const stdout of [step, `${step}\n{"event":"res`, '{"event":"ste', ""]) {
    const adapter = createAgyAdapter({ exec: async () => ({ stdout }) });
    await assert.rejects(
      () => adapter.run({ prompt: "Check", workspace: WORKSPACE, control: "treatment" }),
      /agy stream ended without a terminal result event/u,
      `accepted stdout ${JSON.stringify(stdout)}`,
    );
  }
});

test("a read that ends in ERROR is not a loaded file, even after an ACTIVE update", () => {
  const readStep = (stepIndex, state, path, error) =>
    JSON.stringify({
      event: "step_update",
      step_update: {
        step_index: stepIndex,
        state,
        step_type: "tool",
        tool_info: { name: "read_file", parameters: { Path: path }, error },
      },
    });
  const parsed = parseAgyStreamJson(
    [
      readStep(1, "ACTIVE", "prompts/vocabulary/video/compositing.md"),
      readStep(1, "ERROR", "prompts/vocabulary/video/compositing.md"),
      readStep(2, "DONE", "prompts/vocabulary/video/README.md", "ENOENT: no such file"),
      readStep(3, "DONE", "prompts/vocabulary/README.md"),
    ].join("\n"),
  );
  assert.deepEqual(parsed.loadedFiles, ["prompts/vocabulary/README.md"]);
  assert.ok(parsed.toolCalls[0].error);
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
