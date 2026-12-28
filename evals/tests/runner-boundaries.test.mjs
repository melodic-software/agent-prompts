import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import test from "node:test";

import { MAX_TIMEOUT_MS, resolveTimeoutMs } from "../adapters/base.mjs";
import { parseCliArgs, resolveAdapter, runSuite } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const PROBES_DIR = join(resolve(import.meta.dirname, ".."), "probes");

test("CLI parsing rejects non-integer counts and flags with missing values", async () => {
  for (const flag of ["--trials", "--concurrency", "--timeout-ms"]) {
    for (const bad of ["45s", "1.5", "0", "-1", "10px", "1e3", " 2", ""]) {
      assert.throws(() => parseCliArgs([flag, bad]), new RegExp(`Invalid ${flag} value`, "u"));
    }
  }
  for (const [option, bad] of [
    ["trials", "1.5"],
    ["concurrency", 0],
    ["timeoutMs", "45s"],
  ]) {
    await assert.rejects(
      () => runSuite({ probesDir: PROBES_DIR, [option]: bad }),
      new RegExp(`Invalid ${option} value`, "u"),
    );
  }
  assert.throws(() => parseCliArgs(["--json", "--filter"]), /Invalid --filter: expected 1/u);
  assert.throws(() => parseCliArgs(["--compare"]), /Invalid --compare: expected 2/u);
  assert.throws(() => parseCliArgs(["--compare", "base.json"]), /Invalid --compare: expected 2/u);
  assert.deepEqual(parseCliArgs(["--compare", "a.json", "b.json"]).compare, ["a.json", "b.json"]);
});

test("CLI parsing rejects flags and empty strings where a value is expected", () => {
  for (const argv of [
    ["--settings", "--auto-approve"],
    ["--home-dir", "--json"],
    ["--filter", "-h"],
    ["--instructions", ""],
    ["--compare", "a.json", "--json"],
    ["--compare", "", "b.json"],
  ]) {
    assert.throws(() => parseCliArgs(argv), new RegExp(`Invalid ${argv[0]} value`, "u"));
  }
});

test("an unknown control mode is rejected by the CLI and by runSuite", async () => {
  assert.throws(() => parseCliArgs(["--control", "striped"]), /Invalid --control value "striped"/u);
  assert.equal(parseCliArgs(["--control", "stripped"]).control, "stripped");
  await assert.rejects(
    () => runSuite({ probesDir: PROBES_DIR, control: "striped" }),
    /Invalid control value "striped"/u,
  );
});

test("timeouts above the largest Node timer delay are rejected", async () => {
  const tooLong = MAX_TIMEOUT_MS + 1;
  assert.equal(tooLong, 2_147_483_648);
  assert.equal(resolveTimeoutMs(MAX_TIMEOUT_MS), MAX_TIMEOUT_MS);
  assert.throws(() => resolveTimeoutMs(tooLong), RangeError);
  assert.throws(() => parseCliArgs(["--timeout-ms", String(tooLong)]), /Invalid --timeout-ms/u);
  await assert.rejects(
    () => runSuite({ probesDir: PROBES_DIR, timeoutMs: tooLong }),
    /Invalid timeoutMs/u,
  );
});

test("a suite directory without probes is an error with or without a filter", async () => {
  await withTempDir("eval-empty-suite-", async (probesDir) => {
    for (const filter of [undefined, "v12"]) {
      await assert.rejects(() => runSuite({ probesDir, filter }), /No probes found in "/u);
    }
  });
});

test("isolation options are rejected alongside a preconstructed adapter", async () => {
  const adapter = { name: "injected", run: async () => ({ finalText: "ok" }) };
  for (const isolation of [
    { homeDir: "/isolated" },
    { settings: "{}" },
    { autoApprove: true },
    { permissionMode: "plan" },
  ]) {
    await assert.rejects(
      () => runSuite({ probesDir: PROBES_DIR, adapter, ...isolation }),
      /no effect on a preconstructed adapter/u,
    );
  }
});

test("permission flags reach only the adapters that support them", () => {
  assert.equal(
    parseCliArgs(["--permission-mode", "bypassPermissions"]).permissionMode,
    "bypassPermissions",
  );
  assert.equal(resolveAdapter("claude", { autoApprove: true }).name, "claude");
  assert.equal(resolveAdapter("claude", { permissionMode: "plan" }).name, "claude");
  for (const [adapter, options, flag] of [
    ["codex", { autoApprove: true }, "--auto-approve"],
    ["gemini", { permissionMode: "plan" }, "--permission-mode"],
    ["agy", { permissionMode: "plan" }, "--permission-mode"],
    ["claude", { homeDir: "/isolated" }, "--home-dir"],
  ]) {
    assert.throws(
      () => resolveAdapter(adapter, options),
      new RegExp(`"${adapter}" does not support ${flag} `, "u"),
    );
  }
});
