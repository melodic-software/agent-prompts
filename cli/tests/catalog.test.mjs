import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";

import { loadManifestFromRepo } from "../../web/scripts/build-manifest.mjs";
import { buildCatalog } from "../../web/src/domain/catalog.ts";

const repoDir = path.resolve(import.meta.dirname, "../..");
const runCli = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [path.join(repoDir, "cli/bin/agent-prompts.mjs"), ...args], {
      encoding: "utf8",
    }),
  );

test("the catalog command prints the items that the page publishes", () => {
  assert.deepEqual(runCli("catalog"), buildCatalog(loadManifestFromRepo(repoDir)));
});

test("every composable prompt of the list command is in the catalog", () => {
  const paths = new Set(runCli("catalog").items.map((item) => item.path));
  const listed = runCli("list", "prompts", "--json").map((prompt) => prompt.primaryPath);
  assert.deepEqual(
    listed.filter((file) => !paths.has(file)),
    [],
  );
});
