import assert from "node:assert/strict";
import fs from "node:fs";

export const manifest = JSON.parse(
  fs.readFileSync(new URL("../src/generated/manifest.json", import.meta.url), "utf8"),
);

export function findPrompt(slug) {
  const found = manifest.prompts.find((p) => p.slug === slug);
  assert.ok(found, `Expected prompt ${slug} in generated manifest`);
  return found;
}

export function findVocab(slug) {
  const found = manifest.vocabularies.find((v) => v.slug === slug);
  assert.ok(found, `Expected vocabulary ${slug} in generated manifest`);
  return found;
}
