import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

test("the app loads every style sheet", () => {
  const main = fs.readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8");
  const loaded = [...main.matchAll(/"\.\/styles\/([\w-]+\.css)"/g)].map(([, name]) => name);
  assert.deepEqual(
    new Set(loaded),
    new Set(fs.readdirSync(new URL("../src/styles/", import.meta.url))),
  );
});
