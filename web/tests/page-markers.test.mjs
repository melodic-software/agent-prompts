import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SOURCE = fileURLToPath(new URL("../src/", import.meta.url));

const namesIn = (files, pattern) =>
  fs.globSync(files, { cwd: SOURCE }).flatMap((file) => {
    const text = fs.readFileSync(`${SOURCE}${file}`, "utf8");
    return [...text.matchAll(pattern)].map(([, name]) => name);
  });

test("every data attribute that the code looks for is on some element", () => {
  const rendered = new Set(namesIn("**/*.tsx", /\s(data-[a-z-]+)=/g));
  const wanted = new Set(namesIn("**/*.{ts,tsx}", /\[(data-[a-z-]*[a-z])\b/g));
  assert.ok(wanted.size > 0);
  assert.deepEqual(
    [...wanted].filter((name) => !rendered.has(name)),
    [],
  );
});
