import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";

import { Ajv2020 } from "ajv/dist/2020.js";

import { href } from "../src/domain/addresses.ts";
import { buildCatalog } from "../src/domain/catalog.ts";
import { parseAddress } from "../src/domain/routing.ts";
import { manifest } from "./support.mjs";

const repoDir = path.resolve(import.meta.dirname, "../..");
const readPublic = (name) =>
  JSON.parse(fs.readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8"));
const catalog = readPublic("catalog.json");

const CONTENT_FOLDERS = ["adapters", "guides", "prompts", "starters", "tasks"];
const NOT_AN_ITEM = [
  { why: "index of its folder", pattern: /(^|\/)README\.md$/ },
  { why: "form for a new adapter", pattern: /^adapters\/_template\.md$/ },
  { why: "data that the page or a starter is generated from", pattern: /^prompts\/[\w.]+\.json$/ },
  { why: "part of a task item", pattern: /^tasks\/[\w-]+\/(verbatim|harnesses\/[\w-]+)\.md$/ },
];

describe("agent catalog", () => {
  test("matches its published schema", () => {
    const validate = new Ajv2020({ validateFormats: false }).compile(
      readPublic("catalog.schema.json"),
    );
    assert.ok(validate(catalog), JSON.stringify(validate.errors));
  });

  test("gives every item its own id, file and link", () => {
    for (const key of ["id", "path", "pageUrl"]) {
      const values = catalog.items.map((item) => item[key]);
      assert.deepEqual(
        values.filter((value, index) => values.indexOf(value) !== index),
        [],
        `Repeated ${key}`,
      );
    }
  });

  test("holds every content file of the repository", () => {
    const files = execFileSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard", ...CONTENT_FOLDERS],
      { cwd: repoDir, encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter((file) => fs.existsSync(path.join(repoDir, file)));
    const listed = new Set(catalog.items.map((item) => item.path));
    const missing = files.filter(
      (file) => !listed.has(file) && !NOT_AN_ITEM.some(({ pattern }) => pattern.test(file)),
    );
    const composed = manifest.prompts.map((prompt) => prompt.starterPath).filter(Boolean);
    assert.deepEqual(
      missing.filter((file) => !composed.includes(file)),
      [],
      "Add each file to the index of its folder, or name in NOT_AN_ITEM why it is no item",
    );
    assert.deepEqual(
      [...listed].filter((file) => !files.includes(file)),
      [],
      "The catalog lists files that do not exist",
    );
  });

  test("describes every on-demand reference and workflow", () => {
    const onDemand = catalog.items.filter(({ path: file }) =>
      /^prompts\/(references|workflows)\//.test(file),
    );
    assert.ok(onDemand.length > 0);
    assert.deepEqual(
      onDemand.filter((item) => !item.summary).map((item) => item.path),
      [],
    );
  });

  test("keeps the last summary line of a rule that has no final newline", () => {
    const doc = manifest.rulesDocs.find((d) => d.path.endsWith("/clarifying-and-scope.md"));
    const edited = { ...doc, content: "# Scope\n\nFirst.\nLast." };
    const { items } = buildCatalog({ ...manifest, rulesDocs: [edited] });
    assert.equal(items.find((item) => item.path === doc.path).summary, "First. Last.");
  });

  test("links every item to a page view that opens it", () => {
    const shelf = { manifest, localPrompts: [], localVocabs: [], customVocabPresets: [] };
    for (const item of catalog.items) {
      const { hash } = new URL(item.pageUrl);
      const { route, missing } = parseAddress(hash, shelf);
      assert.equal(missing, null, item.id);
      assert.equal(href(route), hash, `${item.id} has an outdated link`);
    }
  });
});

test("no suggested value is a placeholder", () => {
  const presets = manifest.prompts.flatMap(({ params }) => params.flatMap((p) => p.presets));
  assert.ok(presets.length > 0);
  assert.deepEqual(
    presets.filter((preset) => /<[^>]+>/.test(preset)),
    [],
  );
});
