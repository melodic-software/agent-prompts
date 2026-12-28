import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const repoDir = path.resolve(import.meta.dirname, "../..");
const runCli = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [path.join(repoDir, "cli/bin/agent-prompts.mjs"), ...args], {
      encoding: "utf8",
    }),
  );

test("the catalog command prints the items that the page publishes", () => {
  const published = JSON.parse(
    fs.readFileSync(path.join(repoDir, "web/public/catalog.json"), "utf8"),
  );
  assert.deepEqual(runCli("catalog"), published);
});

test("every composable prompt of the list command is in the catalog", () => {
  const paths = new Set(runCli("catalog").items.map((item) => item.path));
  const listed = runCli("list", "prompts", "--json").map((prompt) => prompt.primaryPath);
  assert.deepEqual(
    listed.filter((file) => !paths.has(file)),
    [],
  );
});
